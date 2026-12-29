import crypto from 'node:crypto'
import { prisma } from '@/lib/db'
import { revalidatePath } from 'next/cache'

export type PaymentProviderName = 'paystack' | 'pocketfi' | 'sandbox'

export function getActivePaymentProvider(): PaymentProviderName {
  const explicit = process.env.PAYMENT_PROVIDER?.toLowerCase()
  if (explicit === 'paystack' && process.env.PAYSTACK_SECRET_KEY) return 'paystack'
  if (explicit === 'pocketfi' && process.env.POCKETFI_SECRET_KEY) return 'pocketfi'
  if (process.env.PAYSTACK_SECRET_KEY) return 'paystack'
  if (process.env.POCKETFI_SECRET_KEY) return 'pocketfi'
  return 'sandbox'
}

export function generatePaymentReference(trackingNumber: string): string {
  const suffix = crypto.randomBytes(3).toString('hex').toUpperCase()
  return `FRGPAY-${trackingNumber.replace(/[^A-Z0-9]/g, '')}-${suffix}`
}

export function generateCollectionPin(): string {
  // 4-digit non-trivial PIN between 1000 and 9999
  return String(crypto.randomInt(1000, 10000))
}

export function computeCampusLedger(input: {
  estimatedPrice: number
  finalPrice?: number | null
  amountPaid: number
  paymentMethod: string
}): {
  effectiveTotal: number
  balanceDue: number
  paymentStatus: 'paid' | 'partial_due' | 'awaiting_online' | 'unpaid_cod'
} {
  const effectiveTotal = Math.max(0, Math.round(input.finalPrice ?? input.estimatedPrice))
  const paid = Math.max(0, Math.round(input.amountPaid))
  const balanceDue = Math.max(0, effectiveTotal - paid)

  if (balanceDue === 0 && effectiveTotal > 0) {
    return { effectiveTotal, balanceDue: 0, paymentStatus: 'paid' }
  }
  if (paid > 0 && balanceDue > 0) {
    return { effectiveTotal, balanceDue, paymentStatus: 'partial_due' }
  }
  if (input.paymentMethod === 'pay_online') {
    return { effectiveTotal, balanceDue, paymentStatus: 'awaiting_online' }
  }
  return { effectiveTotal, balanceDue, paymentStatus: 'unpaid_cod' }
}

export function verifyHmacSha512(
  rawBody: string,
  signatureHeader: string | null,
  secret: string | undefined
): boolean {
  if (!signatureHeader || !secret) return false
  const expected = crypto.createHmac('sha512', secret).update(rawBody).digest('hex')
  const a = Buffer.from(expected, 'utf8')
  const b = Buffer.from(signatureHeader.trim(), 'utf8')
  if (a.length !== b.length) return false
  return crypto.timingSafeEqual(a, b)
}

export async function initializeGatewaySession(params: {
  campusDeliveryId: string
  trackingNumber: string
  amountNaira: number
  email: string
  customerName: string
  phone: string
  originUrl?: string
}): Promise<{
  success: boolean
  provider: PaymentProviderName
  reference: string
  checkoutUrl: string
  error?: string
}> {
  const provider = getActivePaymentProvider()
  const reference = generatePaymentReference(params.trackingNumber)
  const baseUrl = (params.originUrl || process.env.NEXTAUTH_URL || 'http://localhost:3000').replace(
    /\/$/,
    ''
  )
  const callbackUrl = `${baseUrl}/api/payments/callback?provider=${provider}&reference=${encodeURIComponent(reference)}`

  let checkoutUrl = `/checkout/${encodeURIComponent(reference)}`

  if (provider === 'paystack') {
    try {
      const response = await fetch('https://api.paystack.co/transaction/initialize', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: params.email,
          amount: Math.round(params.amountNaira * 100), // kobo
          reference,
          callback_url: callbackUrl,
          channels: ['bank_transfer', 'card', 'ussd'],
          metadata: {
            trackingNumber: params.trackingNumber,
            campusDeliveryId: params.campusDeliveryId,
            customerName: params.customerName,
          },
        }),
      })
      const json = (await response.json()) as {
        status?: boolean
        message?: string
        data?: { authorization_url?: string }
      }
      if (!response.ok || !json.status || !json.data?.authorization_url) {
        return {
          success: false,
          provider,
          reference,
          checkoutUrl: '',
          error: json.message || 'Unable to start Paystack checkout session.',
        }
      }
      checkoutUrl = json.data.authorization_url
    } catch (err) {
      console.error('[Payments] Paystack init failed:', err)
      return {
        success: false,
        provider,
        reference,
        checkoutUrl: '',
        error: 'Could not reach Paystack right now. You can retry or switch to Pay on Delivery.',
      }
    }
  } else if (provider === 'pocketfi') {
    try {
      const nameParts = params.customerName.trim().split(/\s+/)
      const firstName = nameParts[0] || 'Student'
      const lastName = nameParts.slice(1).join(' ') || 'Customer'
      const initEndpoint =
        process.env.POCKETFI_INIT_URL || 'https://api.pocketfi.ng/api/v1/payment/initiate'

      const response = await fetch(initEndpoint, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${process.env.POCKETFI_SECRET_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          first_name: firstName,
          last_name: lastName,
          email: params.email,
          phone: params.phone,
          amount: String(Math.round(params.amountNaira)),
          reference,
          redirect_url: callbackUrl,
          business_id: process.env.POCKETFI_BUSINESS_ID,
        }),
      })
      const json = (await response.json()) as {
        status?: boolean | string
        message?: string
        data?: { payment_link?: string; checkout_url?: string; authorization_url?: string }
      }
      const link =
        json.data?.checkout_url || json.data?.payment_link || json.data?.authorization_url
      if (!response.ok || !link) {
        return {
          success: false,
          provider,
          reference,
          checkoutUrl: '',
          error: json.message || 'Unable to start PocketFi checkout session.',
        }
      }
      checkoutUrl = link
    } catch (err) {
      console.error('[Payments] PocketFi init failed:', err)
      return {
        success: false,
        provider,
        reference,
        checkoutUrl: '',
        error: 'Could not reach PocketFi right now. You can retry or switch to Pay on Delivery.',
      }
    }
  }

  await prisma.paymentTransaction.create({
    data: {
      reference,
      campusDeliveryId: params.campusDeliveryId,
      provider,
      amount: Math.round(params.amountNaira),
      status: 'pending',
      payerEmail: params.email,
      checkoutUrl,
    },
  })

  return {
    success: true,
    provider,
    reference,
    checkoutUrl,
  }
}

export async function verifyGatewayTransaction(
  provider: PaymentProviderName,
  reference: string
): Promise<{ verified: boolean; amountNaira?: number; channel?: string }> {
  if (provider === 'paystack') {
    if (!process.env.PAYSTACK_SECRET_KEY) return { verified: false }
    const res = await fetch(
      `https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`,
      {
        headers: { Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}` },
        cache: 'no-store',
      }
    )
    if (!res.ok) return { verified: false }
    const json = (await res.json()) as {
      status?: boolean
      data?: { status?: string; amount?: number; channel?: string }
    }
    if (json.status && json.data?.status === 'success' && typeof json.data.amount === 'number') {
      return {
        verified: true,
        amountNaira: Math.round(json.data.amount / 100),
        channel: json.data.channel || 'online',
      }
    }
    return { verified: false }
  }

  if (provider === 'pocketfi') {
    if (!process.env.POCKETFI_SECRET_KEY) return { verified: false }
    const verifyBase =
      process.env.POCKETFI_VERIFY_URL || 'https://api.pocketfi.ng/api/v1/payment/verify'
    const res = await fetch(`${verifyBase}/${encodeURIComponent(reference)}`, {
      headers: { Authorization: `Bearer ${process.env.POCKETFI_SECRET_KEY}` },
      cache: 'no-store',
    })
    if (!res.ok) return { verified: false }
    const json = (await res.json()) as {
      status?: boolean | string
      data?: { status?: string; amount?: number | string; channel?: string }
    }
    const txStatus = String(json.data?.status ?? '').toLowerCase()
    if ((txStatus === 'success' || txStatus === 'successful' || txStatus === 'paid') && json.data) {
      return {
        verified: true,
        amountNaira: Math.round(Number(json.data.amount ?? 0)),
        channel: json.data.channel || 'bank_transfer',
      }
    }
    return { verified: false }
  }

  return { verified: false }
}

/**
 * Idempotently settles a PaymentTransaction and updates CampusDeliveryRequest + TrackingRecord.
 */
export async function settlePaymentTransaction(params: {
  reference: string
  verifiedAmountNaira?: number
  channel?: string
}): Promise<{ settled: boolean; trackingNumber?: string }> {
  const txRecord = await prisma.paymentTransaction.findUnique({
    where: { reference: params.reference },
    include: { campusDelivery: true },
  })
  if (!txRecord) return { settled: false }

  if (txRecord.status === 'success') {
    return { settled: true, trackingNumber: txRecord.campusDelivery.trackingNumber }
  }

  const creditedAmount = Math.round(params.verifiedAmountNaira ?? txRecord.amount)
  const delivery = txRecord.campusDelivery
  const nextAmountPaid = Math.round(delivery.amountPaid + creditedAmount)
  const ledger = computeCampusLedger({
    estimatedPrice: delivery.estimatedPrice,
    finalPrice: delivery.finalPrice,
    amountPaid: nextAmountPaid,
    paymentMethod: delivery.paymentMethod,
  })
  const nextDeliveryStatus =
    delivery.status === 'pending' && ledger.paymentStatus === 'paid'
      ? 'confirmed'
      : delivery.status

  await prisma.$transaction(async (db) => {
    // Re-check inside transaction for race-free idempotency
    const fresh = await db.paymentTransaction.findUnique({
      where: { reference: params.reference },
    })
    if (!fresh || fresh.status === 'success') return

    await db.paymentTransaction.update({
      where: { reference: params.reference },
      data: {
        status: 'success',
        amount: creditedAmount,
        channel: params.channel ?? fresh.channel ?? 'online',
        paidAt: new Date(),
      },
    })

    await db.campusDeliveryRequest.update({
      where: { id: delivery.id },
      data: {
        amountPaid: nextAmountPaid,
        paymentProvider: txRecord.provider,
        paymentStatus: ledger.paymentStatus,
        status: nextDeliveryStatus,
      },
    })

    const trackingRecord = await db.trackingRecord.findUnique({
      where: { trackingNumber: delivery.trackingNumber },
    })

    if (trackingRecord) {
      const trackingLabel =
        nextDeliveryStatus === 'confirmed' ? 'Order Confirmed' : trackingRecord.currentStatus
      const balanceNote =
        ledger.balanceDue > 0
          ? ` Remaining balance: ₦${ledger.balanceDue.toLocaleString('en-NG')}.`
          : ' Paid in full.'

      await db.trackingUpdate.create({
        data: {
          trackingRecordId: trackingRecord.id,
          status: trackingLabel,
          location: delivery.campusDropoffPoint,
          note: `Payment of ₦${creditedAmount.toLocaleString('en-NG')} confirmed (${params.channel?.replace(/_/g, ' ') || txRecord.provider}).${balanceNote}`,
        },
      })

      await db.trackingRecord.update({
        where: { id: trackingRecord.id },
        data: { currentStatus: trackingLabel },
      })
    }
  })

  revalidatePath('/track')
  revalidatePath('/campus-delivery')
  revalidatePath('/admin')
  revalidatePath('/admin/campus-deliveries')
  revalidatePath('/admin/tracking')

  return { settled: true, trackingNumber: delivery.trackingNumber }
}
