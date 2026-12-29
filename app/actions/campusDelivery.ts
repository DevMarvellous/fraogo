'use server'

import crypto from 'node:crypto'
import { z } from 'zod'
import { prisma } from '@/lib/db'
import { revalidatePath } from 'next/cache'
import { requireAdminSession } from '@/lib/auth'
import { generateTrackingNumber } from '@/lib/trackingCode'
import {
  computeCampusLedger,
  generateCollectionPin,
  getActivePaymentProvider,
  initializeGatewaySession,
  settlePaymentTransaction,
} from '@/lib/payments'
import { sendCampusDeliveryConfirmation } from '@/lib/email'
import {
  CAMPUS_UNIVERSITIES,
  DEFAULT_CAMPUS_PRICING,
  PACKAGE_CATEGORIES,
  PICKUP_SOURCE_OPTIONS,
  calculateCampusEstimate,
  resolveUniversityRates,
  type CampusPricingConfig,
} from '@/content/campus'

const pickupValues = PICKUP_SOURCE_OPTIONS.map((p) => p.value) as [string, ...string[]]
const categoryValues = PACKAGE_CATEGORIES.map((c) => c.value) as [string, ...string[]]

const campusBookingSchema = z.object({
  studentName: z.string().trim().min(2, 'Enter the receiving student’s full name'),
  studentEmail: z.string().trim().email('Enter a valid student email address'),
  studentPhone: z.string().trim().min(7, 'Enter an active phone or WhatsApp number'),
  universityId: z.string().min(1, 'Select a destination university'),
  hostelOrHall: z.string().trim().max(120).optional().or(z.literal('')),
  pickupSourceType: z.enum(pickupValues),
  pickupOrigin: z.string().trim().min(5, 'Enter the pickup address, motor park, or vendor location'),
  senderName: z.string().trim().min(2, 'Enter the sender or vendor name'),
  senderPhone: z.string().trim().min(7, 'Enter the sender or vendor phone number'),
  packageCategory: z.enum(categoryValues),
  packageDescription: z.string().trim().min(5, 'Briefly list what is inside the package'),
  isFragile: z.boolean().default(false),
  weightKg: z
    .number({ message: 'Enter an estimated weight in kg' })
    .min(0.5, 'Minimum billable weight is 0.5 kg')
    .max(50, 'For packages over 50 kg, use Cargo & Relocation instead'),
  paymentMethod: z.enum(['pay_online', 'pay_on_delivery']).default('pay_on_delivery'),
  originUrl: z.string().url().optional(),
  consentGiven: z.literal(true, {
    message: 'Confirm that the package contains no prohibited items and may be inspected',
  }),
})

export type CampusBookingInput = z.infer<typeof campusBookingSchema>

export async function getCampusPricingConfig(): Promise<CampusPricingConfig> {
  if (!process.env.DATABASE_URL) {
    return DEFAULT_CAMPUS_PRICING
  }
  try {
    const row = await prisma.campusPricingSetting.findUnique({
      where: { id: 'default' },
    })
    if (!row) return DEFAULT_CAMPUS_PRICING

    return {
      useUniformRates: row.useUniformRates,
      defaultBaseFee: row.defaultBaseFee,
      defaultRatePerKg: row.defaultRatePerKg,
      minWeightKg: row.minWeightKg,
      maxWeightKg: row.maxWeightKg,
      universityOverrides:
        (row.universityOverrides as CampusPricingConfig['universityOverrides']) ?? undefined,
    }
  } catch {
    return DEFAULT_CAMPUS_PRICING
  }
}

export async function submitCampusDelivery(data: CampusBookingInput) {
  const parsed = campusBookingSchema.safeParse(data)
  if (!parsed.success) {
    return {
      success: false as const,
      error: parsed.error.flatten().fieldErrors,
    }
  }

  const d = parsed.data
  const university = CAMPUS_UNIVERSITIES.find((u) => u.id === d.universityId)
  if (!university) {
    return {
      success: false as const,
      error: 'Selected university is not currently available.',
    }
  }

  const pricing = await getCampusPricingConfig()
  const rates = resolveUniversityRates(university, pricing)
  if (!rates.active) {
    return {
      success: false as const,
      error: `${university.name} deliveries are temporarily paused. Please contact our desk.`,
    }
  }

  const estimate = calculateCampusEstimate(d.weightKg, rates.baseFee, rates.ratePerKg)
  const categoryLabel =
    PACKAGE_CATEGORIES.find((c) => c.value === d.packageCategory)?.label ?? d.packageCategory
  const collectionPin = generateCollectionPin()
  const initialPaymentStatus =
    d.paymentMethod === 'pay_online' ? 'awaiting_online' : 'unpaid_cod'

  let trackingNumber = generateTrackingNumber()
  for (let attempt = 0; attempt < 4; attempt++) {
    const clash = await prisma.trackingRecord
      .findUnique({ where: { trackingNumber }, select: { id: true } })
      .catch(() => null)
    if (!clash) break
    trackingNumber = generateTrackingNumber()
  }

  try {
    const [createdRequest] = await prisma.$transaction([
      prisma.campusDeliveryRequest.create({
        data: {
          trackingNumber,
          collectionPin,
          studentName: d.studentName,
          studentEmail: d.studentEmail,
          studentPhone: d.studentPhone,
          universityId: university.id,
          universityName: university.name,
          universityState: university.state,
          campusDropoffPoint: university.dropoffPoint,
          hostelOrHall: d.hostelOrHall || null,
          pickupSourceType: d.pickupSourceType,
          pickupOrigin: d.pickupOrigin,
          senderName: d.senderName,
          senderPhone: d.senderPhone,
          packageCategory: d.packageCategory,
          packageDescription: d.packageDescription,
          isFragile: d.isFragile,
          weightKg: estimate.billableWeightKg,
          baseFee: rates.baseFee,
          ratePerKg: rates.ratePerKg,
          estimatedPrice: estimate.total,
          paymentMethod: d.paymentMethod,
          amountPaid: 0,
          paymentStatus: initialPaymentStatus,
          status: 'pending',
          consentGiven: d.consentGiven,
        },
      }),
      prisma.trackingRecord.create({
        data: {
          trackingNumber,
          serviceType: 'campus-delivery',
          customerName: d.studentName,
          customerEmail: d.studentEmail,
          description: `${university.shortName} Campus Waybill · ${categoryLabel} (${estimate.billableWeightKg} kg${d.isFragile ? ' · Fragile' : ''})`,
          currentStatus:
            d.paymentMethod === 'pay_online' ? 'Awaiting Online Payment' : 'Pay on Delivery — Logged',
          updates: {
            create: {
              status:
                d.paymentMethod === 'pay_online'
                  ? 'Awaiting Online Payment'
                  : 'Pay on Delivery — Logged',
              location: university.dropoffPoint,
              note:
                d.paymentMethod === 'pay_online'
                  ? `Waybill created for ${university.name}. Estimated fee ₦${estimate.total.toLocaleString('en-NG')} pending online checkout.`
                  : `Waybill created for ${university.name} (Pay on Delivery). Estimated fee ₦${estimate.total.toLocaleString('en-NG')} subject to scale check at intake.`,
            },
          },
        },
      }),
    ])

    let checkoutUrl: string | null = null
    let paymentProvider: string = getActivePaymentProvider()
    let paymentInitError: string | null = null

    if (d.paymentMethod === 'pay_online') {
      const session = await initializeGatewaySession({
        campusDeliveryId: createdRequest.id,
        trackingNumber,
        amountNaira: estimate.total,
        email: d.studentEmail,
        customerName: d.studentName,
        phone: d.studentPhone,
        originUrl: d.originUrl,
      })
      paymentProvider = session.provider
      if (session.success) {
        checkoutUrl = session.checkoutUrl
      } else {
        paymentInitError = session.error ?? null
      }
    }

    sendCampusDeliveryConfirmation({
      trackingNumber,
      collectionPin,
      studentName: d.studentName,
      studentEmail: d.studentEmail,
      studentPhone: d.studentPhone,
      universityName: university.name,
      matricOrHostel: d.hostelOrHall || university.dropoffPoint,
      pickupOrigin: d.pickupOrigin,
      senderName: d.senderName,
      senderPhone: d.senderPhone,
      packageCategory: categoryLabel,
      packageDescription: d.packageDescription,
      isFragile: d.isFragile,
      weightKg: estimate.billableWeightKg,
      estimatedPrice: estimate.total,
      paymentMethod: d.paymentMethod,
    }).catch(console.error)

    revalidatePath('/admin')
    revalidatePath('/admin/campus-deliveries')
    revalidatePath('/admin/tracking')

    return {
      success: true as const,
      trackingNumber,
      collectionPin,
      estimatedPrice: estimate.total,
      billableWeightKg: estimate.billableWeightKg,
      universityName: university.name,
      dropoffPoint: university.dropoffPoint,
      dispatchDays: university.dispatchDays,
      paymentMethod: d.paymentMethod,
      paymentProvider,
      checkoutUrl,
      paymentInitError,
    }
  } catch (error) {
    console.error('[CampusDelivery] Submit error:', error)
    return {
      success: false as const,
      error: 'Unable to save your booking right now. Please check your connection or try again.',
    }
  }
}

/**
 * Allows a student or parent on /track?ref=FRG-... (or receipt) to pay any remaining balance online.
 */
export async function startCampusBalanceCheckout(trackingNumber: string, originUrl?: string) {
  const normalized = trackingNumber.trim().toUpperCase()
  const delivery = await prisma.campusDeliveryRequest.findUnique({
    where: { trackingNumber: normalized },
  })
  if (!delivery) {
    return { success: false as const, error: 'Waybill not found.' }
  }
  if (delivery.status === 'cancelled') {
    return { success: false as const, error: 'This waybill was cancelled.' }
  }

  const ledger = computeCampusLedger({
    estimatedPrice: delivery.estimatedPrice,
    finalPrice: delivery.finalPrice,
    amountPaid: delivery.amountPaid,
    paymentMethod: delivery.paymentMethod,
  })

  if (ledger.balanceDue <= 0) {
    return { success: false as const, error: 'This waybill is already paid in full.' }
  }

  const session = await initializeGatewaySession({
    campusDeliveryId: delivery.id,
    trackingNumber: delivery.trackingNumber,
    amountNaira: ledger.balanceDue,
    email: delivery.studentEmail,
    customerName: delivery.studentName,
    phone: delivery.studentPhone,
    originUrl,
  })

  if (!session.success) {
    return {
      success: false as const,
      error: session.error || 'Unable to start online checkout right now.',
    }
  }

  return {
    success: true as const,
    checkoutUrl: session.checkoutUrl,
    provider: session.provider,
    amountDue: ledger.balanceDue,
  }
}

/**
 * Completes or cancels a Sandbox payment session from /checkout/[reference] when live keys aren't set yet.
 */
export async function completeSandboxPaymentAction(params: {
  reference: string
  outcome: 'success' | 'failed'
  channel?: 'bank_transfer' | 'card'
}) {
  const txRecord = await prisma.paymentTransaction.findUnique({
    where: { reference: params.reference },
    include: { campusDelivery: true },
  })
  if (!txRecord || txRecord.provider !== 'sandbox') {
    return { success: false as const, error: 'Invalid sandbox payment session.' }
  }

  if (params.outcome === 'failed') {
    if (txRecord.status === 'pending') {
      await prisma.paymentTransaction.update({
        where: { reference: params.reference },
        data: { status: 'failed' },
      })
    }
    return {
      success: true as const,
      paid: false,
      trackingNumber: txRecord.campusDelivery.trackingNumber,
    }
  }

  const settled = await settlePaymentTransaction({
    reference: params.reference,
    verifiedAmountNaira: txRecord.amount,
    channel: params.channel ?? 'bank_transfer',
  })

  return {
    success: settled.settled,
    paid: settled.settled,
    trackingNumber: txRecord.campusDelivery.trackingNumber,
  }
}

/**
 * Safe public summary for /track?ref=... (never exposes collectionPin, emails, or phone numbers).
 */
export async function lookupCampusWaybillLedger(trackingNumber: string) {
  const normalized = trackingNumber.trim().toUpperCase()
  try {
    const row = await prisma.campusDeliveryRequest.findUnique({
      where: { trackingNumber: normalized },
      select: {
        trackingNumber: true,
        universityName: true,
        campusDropoffPoint: true,
        hostelOrHall: true,
        weightKg: true,
        verifiedWeightKg: true,
        isFragile: true,
        baseFee: true,
        ratePerKg: true,
        estimatedPrice: true,
        finalPrice: true,
        paymentMethod: true,
        paymentProvider: true,
        amountPaid: true,
        paymentStatus: true,
        status: true,
      },
    })
    if (!row) return null

    const ledger = computeCampusLedger({
      estimatedPrice: row.estimatedPrice,
      finalPrice: row.finalPrice,
      amountPaid: row.amountPaid,
      paymentMethod: row.paymentMethod,
    })

    return {
      ...row,
      effectiveTotal: ledger.effectiveTotal,
      balanceDue: ledger.balanceDue,
      computedPaymentStatus: ledger.paymentStatus,
      activeGateway: getActivePaymentProvider(),
    }
  } catch {
    return null
  }
}

export async function getCampusDeliveries(filters?: { status?: string; universityId?: string }) {
  await requireAdminSession()
  try {
    return await prisma.campusDeliveryRequest.findMany({
      where: {
        ...(filters?.status && filters.status !== 'all' ? { status: filters.status } : {}),
        ...(filters?.universityId && filters.universityId !== 'all'
          ? { universityId: filters.universityId }
          : {}),
      },
      include: {
        payments: {
          orderBy: { createdAt: 'desc' },
        },
      },
      orderBy: { createdAt: 'desc' },
    })
  } catch (err) {
    console.error('[CampusDelivery] Fetch error (ensure prisma db push has been run):', err)
    return []
  }
}

const adminUpdateSchema = z.object({
  id: z.string().min(1),
  status: z.enum(['pending', 'confirmed', 'in_transit', 'at_campus_gate', 'delivered', 'cancelled']),
  verifiedWeightKg: z.number().min(0.1).max(200).nullable().optional(),
  finalPrice: z.number().min(0).nullable().optional(),
  recalculateFromWeight: z.boolean().optional(),
  adminNote: z.string().trim().max(400).optional().or(z.literal('')),
})

const STATUS_TO_TRACKING_LABEL: Record<string, string> = {
  pending: 'Pending Confirmation',
  confirmed: 'Order Confirmed',
  in_transit: 'In Transit',
  at_campus_gate: 'At Campus Gate — Ready for Collection',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
}

export async function updateCampusDeliveryAdmin(input: z.infer<typeof adminUpdateSchema>) {
  await requireAdminSession()
  const parsed = adminUpdateSchema.safeParse(input)
  if (!parsed.success) {
    return { success: false as const, error: 'Invalid update fields' }
  }

  const d = parsed.data

  try {
    const existing = await prisma.campusDeliveryRequest.findUnique({ where: { id: d.id } })
    if (!existing) return { success: false as const, error: 'Waybill not found' }

    const nextVerifiedWeight =
      d.verifiedWeightKg !== undefined ? d.verifiedWeightKg : existing.verifiedWeightKg

    let nextFinalPrice = d.finalPrice !== undefined ? d.finalPrice : existing.finalPrice
    if (d.recalculateFromWeight && nextVerifiedWeight && nextVerifiedWeight > 0) {
      const recalc = calculateCampusEstimate(
        nextVerifiedWeight,
        existing.baseFee,
        existing.ratePerKg
      )
      nextFinalPrice = recalc.total
    }

    const ledger = computeCampusLedger({
      estimatedPrice: existing.estimatedPrice,
      finalPrice: nextFinalPrice,
      amountPaid: existing.amountPaid,
      paymentMethod: existing.paymentMethod,
    })

    await prisma.campusDeliveryRequest.update({
      where: { id: d.id },
      data: {
        status: d.status,
        verifiedWeightKg: nextVerifiedWeight,
        finalPrice: nextFinalPrice,
        paymentStatus: ledger.paymentStatus,
        adminNote: d.adminNote !== undefined ? d.adminNote || null : existing.adminNote,
      },
    })

    const trackingRecord = await prisma.trackingRecord.findUnique({
      where: { trackingNumber: existing.trackingNumber },
    })

    if (trackingRecord) {
      const nextTrackingStatus = STATUS_TO_TRACKING_LABEL[d.status] ?? 'Order Confirmed'
      const statusChanged = existing.status !== d.status
      const weightChanged = existing.verifiedWeightKg !== nextVerifiedWeight
      const priceChanged = existing.finalPrice !== nextFinalPrice

      if (
        statusChanged ||
        weightChanged ||
        priceChanged ||
        (d.adminNote && d.adminNote !== existing.adminNote)
      ) {
        const balanceSummary =
          ledger.balanceDue > 0
            ? ` Balance due: ₦${ledger.balanceDue.toLocaleString('en-NG')}.`
            : ' Settled in full.'
        const weightSummary = nextVerifiedWeight
          ? ` Scale weight: ${nextVerifiedWeight} kg (₦${ledger.effectiveTotal.toLocaleString('en-NG')}).`
          : ''

        const defaultNote =
          d.status === 'at_campus_gate'
            ? `Arrived at ${existing.campusDropoffPoint}.${balanceSummary} Present student ID and 4-digit Release PIN to collect.`
            : d.status === 'delivered'
              ? `Released and delivered to ${existing.studentName} at ${existing.universityName}.`
              : `Waybill updated to ${nextTrackingStatus}.${weightSummary}${balanceSummary}`

        await prisma.$transaction([
          prisma.trackingUpdate.create({
            data: {
              trackingRecordId: trackingRecord.id,
              status: nextTrackingStatus,
              location: existing.campusDropoffPoint,
              note: d.adminNote || defaultNote,
            },
          }),
          prisma.trackingRecord.update({
            where: { id: trackingRecord.id },
            data: { currentStatus: nextTrackingStatus },
          }),
        ])
      }
    }

    revalidatePath('/admin')
    revalidatePath('/admin/campus-deliveries')
    revalidatePath('/admin/tracking')
    revalidatePath('/track')

    return { success: true as const }
  } catch (error) {
    console.error('[CampusDelivery] Update error:', error)
    return { success: false as const, error: 'Failed to update waybill' }
  }
}

/**
 * Records an in-person Cash / POS / Direct Transfer payment collected by Fraogo dispatch (COD).
 */
export async function recordManualCodPayment(params: {
  campusDeliveryId: string
  amountNaira: number
  channel: 'cash_pos' | 'direct_transfer'
}) {
  await requireAdminSession()
  if (!Number.isFinite(params.amountNaira) || params.amountNaira <= 0) {
    return { success: false as const, error: 'Enter a valid payment amount greater than ₦0.' }
  }

  const delivery = await prisma.campusDeliveryRequest.findUnique({
    where: { id: params.campusDeliveryId },
  })
  if (!delivery) return { success: false as const, error: 'Waybill not found.' }

  const reference = `FRGCOD-${delivery.trackingNumber.replace(/[^A-Z0-9]/g, '')}-${crypto
    .randomBytes(2)
    .toString('hex')
    .toUpperCase()}`

  await prisma.paymentTransaction.create({
    data: {
      reference,
      campusDeliveryId: delivery.id,
      provider: 'manual_cod',
      channel: params.channel,
      amount: Math.round(params.amountNaira),
      status: 'pending',
      payerEmail: delivery.studentEmail,
    },
  })

  await settlePaymentTransaction({
    reference,
    verifiedAmountNaira: Math.round(params.amountNaira),
    channel: params.channel === 'cash_pos' ? 'Campus Gate POS / Cash' : 'Verified Bank Transfer',
  })

  return { success: true as const }
}

const pricingUpdateSchema = z.object({
  useUniformRates: z.boolean(),
  defaultBaseFee: z.number().min(0).max(100000),
  defaultRatePerKg: z.number().min(0).max(50000),
  universityOverrides: z
    .record(
      z.string(),
      z.object({
        baseFee: z.number().min(0).max(100000).optional(),
        ratePerKg: z.number().min(0).max(50000).optional(),
        active: z.boolean().optional(),
      })
    )
    .optional(),
})

export async function saveCampusPricingConfig(input: z.infer<typeof pricingUpdateSchema>) {
  await requireAdminSession()
  const parsed = pricingUpdateSchema.safeParse(input)
  if (!parsed.success) {
    return { success: false as const, error: 'Enter valid positive Naira rates.' }
  }

  const d = parsed.data
  const jsonOverrides = (d.universityOverrides ?? {}) as Record<
    string,
    { baseFee?: number; ratePerKg?: number; active?: boolean }
  >
  try {
    await prisma.campusPricingSetting.upsert({
      where: { id: 'default' },
      create: {
        id: 'default',
        useUniformRates: d.useUniformRates,
        defaultBaseFee: d.defaultBaseFee,
        defaultRatePerKg: d.defaultRatePerKg,
        universityOverrides: jsonOverrides,
      },
      update: {
        useUniformRates: d.useUniformRates,
        defaultBaseFee: d.defaultBaseFee,
        defaultRatePerKg: d.defaultRatePerKg,
        universityOverrides: jsonOverrides,
      },
    })

    revalidatePath('/')
    revalidatePath('/campus-delivery')
    revalidatePath('/admin/campus-deliveries')
    return { success: true as const }
  } catch (error) {
    console.error('[CampusPricing] Save error:', error)
    return { success: false as const, error: 'Failed to save pricing configuration.' }
  }
}
