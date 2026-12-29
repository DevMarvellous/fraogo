'use client'

import { useState, useTransition } from 'react'
import Link from 'next/link'
import {
  Banknote,
  Check,
  ChevronDown,
  ExternalLink,
  GraduationCap,
  KeyRound,
  Loader2,
  Scale,
  Settings2,
} from 'lucide-react'
import {
  CAMPUS_UNIVERSITIES,
  PACKAGE_CATEGORIES,
  PICKUP_SOURCE_OPTIONS,
  calculateCampusEstimate,
  formatNaira,
  resolveUniversityRates,
  type CampusPricingConfig,
} from '@/content/campus'
import {
  recordManualCodPayment,
  saveCampusPricingConfig,
  updateCampusDeliveryAdmin,
} from '@/app/actions/campusDelivery'
import { cn, formatDateTime } from '@/lib/utils'

export interface PaymentTxItem {
  id: string
  reference: string
  provider: string
  channel: string | null
  amount: number
  status: string
  paidAt: string | Date | null
  createdAt: string | Date
}

export interface CampusDeliveryRow {
  id: string
  trackingNumber: string
  collectionPin: string
  studentName: string
  studentEmail: string
  studentPhone: string
  universityId: string
  universityName: string
  universityState: string
  campusDropoffPoint: string
  hostelOrHall: string | null
  pickupSourceType: string
  pickupOrigin: string
  senderName: string
  senderPhone: string
  packageCategory: string
  packageDescription: string
  isFragile: boolean
  weightKg: number
  verifiedWeightKg: number | null
  baseFee: number
  ratePerKg: number
  estimatedPrice: number
  finalPrice: number | null
  paymentMethod: string
  paymentProvider: string | null
  amountPaid: number
  paymentStatus: string
  status: string
  adminNote: string | null
  payments: PaymentTxItem[]
  createdAt: string | Date
}

interface CampusDeliveriesManagerProps {
  initialRequests: CampusDeliveryRow[]
  initialPricing: CampusPricingConfig
  activeGateway: 'paystack' | 'pocketfi' | 'sandbox'
}

const DELIVERY_STATUSES = [
  { value: 'pending', label: 'Pending' },
  { value: 'confirmed', label: 'Confirmed' },
  { value: 'in_transit', label: 'In Transit' },
  { value: 'at_campus_gate', label: 'At Campus Gate' },
  { value: 'delivered', label: 'Delivered' },
  { value: 'cancelled', label: 'Cancelled' },
] as const

type DeliveryStatusValue = (typeof DELIVERY_STATUSES)[number]['value']

function statusBadgeStyle(status: string) {
  switch (status) {
    case 'pending':
      return 'bg-amber-100 text-amber-900'
    case 'confirmed':
      return 'bg-blue-100 text-blue-900'
    case 'in_transit':
      return 'bg-indigo-100 text-indigo-900'
    case 'at_campus_gate':
      return 'bg-orange-100 text-orange-900'
    case 'delivered':
      return 'bg-emerald-100 text-emerald-900'
    case 'cancelled':
      return 'bg-red-100 text-red-900'
    default:
      return 'bg-slate-100 text-slate-800'
  }
}

function paymentBadgeStyle(balanceDue: number, amountPaid: number) {
  if (balanceDue <= 0) return 'bg-emerald-100 text-emerald-900'
  if (amountPaid > 0) return 'bg-amber-100 text-amber-900'
  return 'bg-slate-100 text-slate-700'
}

function BookingEditorRow({ item }: { item: CampusDeliveryRow }) {
  const [expanded, setExpanded] = useState(false)
  const [status, setStatus] = useState<DeliveryStatusValue>(
    (DELIVERY_STATUSES.some((s) => s.value === item.status)
      ? item.status
      : 'pending') as DeliveryStatusValue
  )
  const [verifiedWeightInput, setVerifiedWeightInput] = useState(
    item.verifiedWeightKg !== null ? String(item.verifiedWeightKg) : String(item.weightKg)
  )
  const [recalcFromScale, setRecalcFromScale] = useState(true)
  const [finalPriceInput, setFinalPriceInput] = useState(
    item.finalPrice !== null ? String(item.finalPrice) : String(item.estimatedPrice)
  )
  const [adminNote, setAdminNote] = useState(item.adminNote ?? '')
  const [pinCheck, setPinCheck] = useState('')
  const [savedToast, setSavedToast] = useState(false)
  const [codToast, setCodToast] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()
  const [isRecordingCod, startCodTransition] = useTransition()

  const parsedScaleWeight = Number.parseFloat(verifiedWeightInput)
  const previewTotal =
    recalcFromScale && Number.isFinite(parsedScaleWeight) && parsedScaleWeight > 0
      ? calculateCampusEstimate(parsedScaleWeight, item.baseFee, item.ratePerKg).total
      : Number.parseFloat(finalPriceInput) || item.estimatedPrice

  const balanceDue = Math.max(0, Math.round(previewTotal - item.amountPaid))
  const pinMatches = pinCheck.trim().length === 4 && pinCheck.trim() === item.collectionPin

  const categoryLabel =
    PACKAGE_CATEGORIES.find((c) => c.value === item.packageCategory)?.label ??
    item.packageCategory
  const sourceLabel =
    PICKUP_SOURCE_OPTIONS.find((s) => s.value === item.pickupSourceType)?.label ??
    item.pickupSourceType

  const handleSave = () => {
    setErrorMsg(null)
    const numericWeight = Number.parseFloat(verifiedWeightInput)
    const numericPrice = Number.parseFloat(finalPriceInput)
    startTransition(async () => {
      const res = await updateCampusDeliveryAdmin({
        id: item.id,
        status,
        verifiedWeightKg: Number.isFinite(numericWeight) ? numericWeight : null,
        finalPrice: recalcFromScale
          ? previewTotal
          : Number.isFinite(numericPrice)
            ? numericPrice
            : null,
        recalculateFromWeight: recalcFromScale,
        adminNote,
      })
      if (res.success) {
        setSavedToast(true)
        setTimeout(() => setSavedToast(false), 2200)
      } else {
        setErrorMsg(res.error)
      }
    })
  }

  const handleRecordCod = () => {
    if (balanceDue <= 0) return
    setErrorMsg(null)
    startCodTransition(async () => {
      const res = await recordManualCodPayment({
        campusDeliveryId: item.id,
        amountNaira: balanceDue,
        channel: 'cash_pos',
      })
      if (res.success) {
        setCodToast(true)
        setTimeout(() => setCodToast(false), 2400)
      } else {
        setErrorMsg(res.error)
      }
    })
  }

  return (
    <div className="border-b border-slate-200/80 last:border-b-0">
      <div
        onClick={() => setExpanded((prev) => !prev)}
        className="grid cursor-pointer items-center gap-3 px-5 py-4 transition hover:bg-slate-50 lg:grid-cols-[1.15fr_1.2fr_1.15fr_1fr_1.1fr_0.3fr]"
      >
        <div>
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs font-bold tracking-wider text-[#0C1829] tabular-nums">
              {item.trackingNumber}
            </span>
            {item.isFragile && (
              <span className="rounded bg-red-100 px-1.5 py-0.5 font-mono text-[10px] font-bold text-red-800">
                FRAGILE
              </span>
            )}
          </div>
          <p className="mt-0.5 text-xs text-slate-500">{formatDateTime(item.createdAt)}</p>
        </div>

        <div>
          <p className="text-sm font-semibold text-slate-900">{item.studentName}</p>
          <p className="text-xs text-slate-500">{item.studentPhone}</p>
        </div>

        <div>
          <p className="text-sm font-semibold text-slate-800">{item.universityName}</p>
          <p className="truncate text-xs text-slate-500">
            {item.hostelOrHall || item.campusDropoffPoint}
          </p>
        </div>

        <div className="font-mono tabular-nums">
          <p className="text-sm font-bold text-slate-900">{formatNaira(previewTotal)}</p>
          <p className="text-xs text-slate-500">
            {item.verifiedWeightKg ? `${item.verifiedWeightKg} kg verified` : `${item.weightKg} kg decl.`}
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          <span className={cn('status-badge capitalize', statusBadgeStyle(status))}>
            {status.replace(/_/g, ' ')}
          </span>
          <span
            className={cn(
              'status-badge',
              paymentBadgeStyle(balanceDue, item.amountPaid)
            )}
          >
            {balanceDue <= 0
              ? 'Paid'
              : item.amountPaid > 0
                ? `Bal ${formatNaira(balanceDue)}`
                : item.paymentMethod === 'pay_on_delivery'
                  ? 'COD Unpaid'
                  : 'Unpaid'}
          </span>
        </div>

        <div className="flex justify-end">
          <ChevronDown
            className={cn(
              'h-4 w-4 text-slate-400 transition-transform',
              expanded && 'rotate-180 text-[#C23B11]'
            )}
          />
        </div>
      </div>

      {expanded && (
        <div className="border-t border-slate-200 bg-slate-50/90 px-5 py-5">
          <div className="grid gap-6 lg:grid-cols-[1.15fr_1.05fr]">
            {/* Left: Parcel Manifest, PIN Verification & Payment History */}
            <div className="space-y-4 text-xs">
              <div className="grid gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:grid-cols-2">
                <div>
                  <p className="font-semibold text-slate-400">Parcel ({categoryLabel})</p>
                  <p className="mt-1 text-sm font-medium text-slate-900">
                    {item.packageDescription}
                  </p>
                  <p className="mt-1 font-mono text-slate-500 tabular-nums">
                    Tariff: {formatNaira(item.baseFee)} + {formatNaira(item.ratePerKg)}/kg
                  </p>
                </div>
                <div>
                  <p className="font-semibold text-slate-400">Origin ({sourceLabel})</p>
                  <p className="mt-1 text-sm font-medium text-slate-900">{item.pickupOrigin}</p>
                  <p className="mt-1 text-slate-500">
                    Sender: {item.senderName} ({item.senderPhone})
                  </p>
                </div>
                <div>
                  <p className="font-semibold text-slate-400">Student Contact</p>
                  <p className="mt-1 text-slate-800">{item.studentEmail}</p>
                  <p className="text-slate-800">{item.studentPhone}</p>
                </div>
                <div>
                  <p className="font-semibold text-slate-400">Gate Release Verification</p>
                  <div className="mt-1 flex items-center gap-2">
                    <span className="inline-flex items-center gap-1 rounded bg-slate-100 px-2 py-1 font-mono text-xs font-bold text-slate-900">
                      <KeyRound className="h-3 w-3 text-[#C23B11]" />
                      PIN {item.collectionPin}
                    </span>
                    <input
                      type="text"
                      maxLength={4}
                      value={pinCheck}
                      onChange={(e) => setPinCheck(e.target.value)}
                      placeholder="Verify 4 digits"
                      className="w-28 rounded-lg border border-slate-200 px-2 py-1 font-mono text-xs"
                    />
                    {pinMatches && (
                      <span className="font-bold text-emerald-700">MATCH</span>
                    )}
                  </div>
                </div>
              </div>

              {/* Ledger & Record COD Payment */}
              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-semibold text-slate-700">Settlement Ledger</p>
                    <p className="mt-0.5 font-mono text-slate-500 tabular-nums">
                      Paid: <strong className="text-emerald-700">{formatNaira(item.amountPaid)}</strong>{' '}
                      · Balance Due:{' '}
                      <strong className="text-[#C23B11]">{formatNaira(balanceDue)}</strong>
                    </p>
                  </div>

                  {balanceDue > 0 && (
                    <button
                      type="button"
                      disabled={isRecordingCod}
                      onClick={handleRecordCod}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-900 transition hover:bg-emerald-100 disabled:opacity-60"
                    >
                      {isRecordingCod ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Banknote className="h-3.5 w-3.5" />
                      )}
                      Record {formatNaira(balanceDue)} COD Paid
                    </button>
                  )}
                </div>

                {codToast && (
                  <p className="mt-2 text-xs font-semibold text-emerald-700">
                    COD payment recorded and synced to public waybill ledger.
                  </p>
                )}

                {item.payments.length > 0 && (
                  <div className="mt-3 space-y-1 border-t border-slate-100 pt-2.5">
                    {item.payments.map((tx) => (
                      <div
                        key={tx.id}
                        className="flex items-center justify-between font-mono text-[11px] text-slate-600"
                      >
                        <span>
                          {tx.reference} ({tx.provider})
                        </span>
                        <span
                          className={
                            tx.status === 'success'
                              ? 'font-bold text-emerald-700'
                              : 'text-slate-400'
                          }
                        >
                          {formatNaira(tx.amount)} · {tx.status}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <Link
                href={`/track?ref=${encodeURIComponent(item.trackingNumber)}`}
                target="_blank"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#C23B11] hover:underline"
              >
                Open student tracking &amp; payment page
                <ExternalLink className="h-3.5 w-3.5" />
              </Link>
            </div>

            {/* Right: Scale Weight & Dispatch Status Controls */}
            <div className="space-y-3.5 rounded-xl border border-slate-200 bg-white p-4">
              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Delivery status
                  </label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as DeliveryStatusValue)}
                    className="form-input mt-1 py-2 text-xs"
                  >
                    {DELIVERY_STATUSES.map((s) => (
                      <option key={s.value} value={s.value}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Scale weight (kg)
                  </label>
                  <input
                    type="number"
                    min={0.5}
                    step={0.5}
                    value={verifiedWeightInput}
                    onChange={(e) => {
                      setVerifiedWeightInput(e.target.value)
                      const num = Number.parseFloat(e.target.value)
                      if (recalcFromScale && Number.isFinite(num) && num > 0) {
                        setFinalPriceInput(
                          String(calculateCampusEstimate(num, item.baseFee, item.ratePerKg).total)
                        )
                      }
                    }}
                    className="form-input mt-1 py-2 font-mono text-xs font-bold tabular-nums"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Final tariff (₦)
                  </label>
                  <input
                    type="number"
                    min={0}
                    step={100}
                    value={recalcFromScale ? String(previewTotal) : finalPriceInput}
                    disabled={recalcFromScale}
                    onChange={(e) => setFinalPriceInput(e.target.value)}
                    className="form-input mt-1 py-2 font-mono text-xs font-bold tabular-nums disabled:bg-slate-100"
                  />
                </div>
              </div>

              <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-slate-600">
                <input
                  type="checkbox"
                  checked={recalcFromScale}
                  onChange={(e) => setRecalcFromScale(e.target.checked)}
                  className="h-3.5 w-3.5 rounded accent-[#0C1829]"
                />
                Auto-calculate tariff from scale weight ({formatNaira(item.baseFee)} +{' '}
                {formatNaira(item.ratePerKg)}/kg)
              </label>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Timeline update note (published to /track)
                </label>
                <input
                  type="text"
                  value={adminNote}
                  onChange={(e) => setAdminNote(e.target.value)}
                  placeholder="e.g. Weighed 7.5 kg at Lagos intake; departing Saturday 7:30am"
                  className="form-input mt-1 py-2 text-xs"
                />
              </div>

              {errorMsg && <p className="text-xs text-red-600">{errorMsg}</p>}

              <div className="flex items-center justify-end gap-3 pt-1">
                {savedToast && (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                    <Check className="h-3.5 w-3.5" />
                    Waybill &amp; ledger updated
                  </span>
                )}
                <button
                  type="button"
                  onClick={handleSave}
                  disabled={isPending}
                  className="btn-ink px-4 py-2 text-xs disabled:opacity-60"
                >
                  {isPending ? (
                    <span className="flex items-center gap-1.5">
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      Saving...
                    </span>
                  ) : (
                    'Save waybill update'
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default function CampusDeliveriesManager({
  initialRequests,
  initialPricing,
  activeGateway,
}: CampusDeliveriesManagerProps) {
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [uniFilter, setUniFilter] = useState<string>('all')
  const [showPricingPanel, setShowPricingPanel] = useState(false)

  const [useUniformRates, setUseUniformRates] = useState(initialPricing.useUniformRates)
  const [defaultBaseFee, setDefaultBaseFee] = useState(String(initialPricing.defaultBaseFee))
  const [defaultRatePerKg, setDefaultRatePerKg] = useState(String(initialPricing.defaultRatePerKg))
  const [overrides, setOverrides] = useState<
    Record<string, { baseFee: number; ratePerKg: number; active: boolean }>
  >(() => {
    const map: Record<string, { baseFee: number; ratePerKg: number; active: boolean }> = {}
    for (const u of CAMPUS_UNIVERSITIES) {
      const resolved = resolveUniversityRates(u, { ...initialPricing, useUniformRates: false })
      map[u.id] = resolved
    }
    return map
  })
  const [pricingSaved, setPricingSaved] = useState(false)
  const [pricingError, setPricingError] = useState<string | null>(null)
  const [isSavingPricing, startPricingTransition] = useTransition()

  const filteredRequests = initialRequests.filter((r) => {
    const matchStatus = statusFilter === 'all' || r.status === statusFilter
    const matchUni = uniFilter === 'all' || r.universityId === uniFilter
    return matchStatus && matchUni
  })

  const totalCollected = initialRequests.reduce((sum, r) => sum + r.amountPaid, 0)
  const totalOpenReceivables = initialRequests
    .filter((r) => r.status !== 'cancelled')
    .reduce(
      (sum, r) => sum + Math.max(0, (r.finalPrice ?? r.estimatedPrice) - r.amountPaid),
      0
    )
  const unweighedCount = initialRequests.filter(
    (r) => r.verifiedWeightKg === null && r.status !== 'cancelled'
  ).length

  const handleSavePricing = () => {
    setPricingError(null)
    const baseNum = Number.parseFloat(defaultBaseFee)
    const rateNum = Number.parseFloat(defaultRatePerKg)
    if (!Number.isFinite(baseNum) || !Number.isFinite(rateNum)) {
      setPricingError('Enter valid numeric Naira values for base fee and rate per kg.')
      return
    }

    startPricingTransition(async () => {
      const res = await saveCampusPricingConfig({
        useUniformRates,
        defaultBaseFee: baseNum,
        defaultRatePerKg: rateNum,
        universityOverrides: overrides,
      })
      if (res.success) {
        setPricingSaved(true)
        setTimeout(() => setPricingSaved(false), 2500)
      } else {
        setPricingError(res.error)
      }
    })
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="font-display text-2xl font-bold text-slate-900">
              Campus Waybills &amp; Tariffs
            </h1>
            <span className="rounded-md border border-slate-300 bg-white px-2.5 py-0.5 font-mono text-[11px] font-bold uppercase text-slate-700">
              Gateway: {activeGateway}
            </span>
          </div>
          <p className="mt-1 text-sm text-slate-500">
            Weigh parcels on intake, verify 4-digit Gate Release PINs, record COD collections, and
            edit per-kg university tariffs.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowPricingPanel((v) => !v)}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-bold text-[#0C1829] shadow-soft transition hover:border-[#0C1829]"
        >
          <Settings2 className="h-4 w-4 text-[#C23B11]" />
          {showPricingPanel ? 'Close tariff editor' : 'Edit per-kg tariffs'}
        </button>
      </div>

      {/* Financial & Scale Metrics */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          { label: 'Active waybills', value: String(initialRequests.length) },
          { label: 'Awaiting scale check', value: String(unweighedCount) },
          { label: 'Revenue collected', value: formatNaira(totalCollected) },
          { label: 'Open COD / balance due', value: formatNaira(totalOpenReceivables) },
        ].map((metric) => (
          <div
            key={metric.label}
            className="rounded-2xl border border-slate-200 bg-white p-4 shadow-soft"
          >
            <p className="text-xs font-medium text-slate-500">{metric.label}</p>
            <p className="mt-1 font-mono text-2xl font-bold text-slate-900 tabular-nums">
              {metric.value}
            </p>
          </div>
        ))}
      </div>

      {/* Configurable Weight Pricing Panel */}
      {showPricingPanel && (
        <div className="rounded-2xl border border-slate-300 bg-white p-6 shadow-soft">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <h2 className="flex items-center gap-2 font-display text-base font-bold text-slate-900">
                <Scale className="h-4 w-4 text-[#C23B11]" />
                University Weight Tariff Engine
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Formula: Base Campus Fee + (Weight in kg × Rate per kg). Updates all estimators
                instantly once the founder confirms final rates.
              </p>
            </div>

            <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-900">
              <input
                type="checkbox"
                checked={useUniformRates}
                onChange={(e) => setUseUniformRates(e.target.checked)}
                className="h-4 w-4 rounded accent-[#C23B11]"
              />
              Apply one uniform rate to all universities
            </label>
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:max-w-lg">
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Default Base Fee (₦)
              </label>
              <input
                type="number"
                min={0}
                step={100}
                value={defaultBaseFee}
                onChange={(e) => setDefaultBaseFee(e.target.value)}
                className="form-input mt-1 py-2 font-mono text-sm font-bold tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Default Rate per kg (₦/kg)
              </label>
              <input
                type="number"
                min={0}
                step={50}
                value={defaultRatePerKg}
                onChange={(e) => setDefaultRatePerKg(e.target.value)}
                className="form-input mt-1 py-2 font-mono text-sm font-bold tabular-nums"
              />
            </div>
          </div>

          {!useUniformRates && (
            <div className="mt-5 max-h-72 overflow-y-auto rounded-xl border border-slate-200">
              <table className="w-full text-xs">
                <thead className="sticky top-0 bg-slate-100 text-left text-slate-600">
                  <tr>
                    <th className="px-4 py-2.5 font-semibold">University</th>
                    <th className="px-4 py-2.5 font-semibold">State</th>
                    <th className="px-4 py-2.5 font-semibold">Base Fee (₦)</th>
                    <th className="px-4 py-2.5 font-semibold">Rate / kg (₦)</th>
                    <th className="px-4 py-2.5 font-semibold">Active</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {CAMPUS_UNIVERSITIES.map((u) => {
                    const row = overrides[u.id] ?? {
                      baseFee: u.baseFee,
                      ratePerKg: u.ratePerKg,
                      active: u.active,
                    }
                    return (
                      <tr key={u.id}>
                        <td className="px-4 py-2 font-semibold text-slate-900">{u.name}</td>
                        <td className="px-4 py-2 text-slate-500">{u.state}</td>
                        <td className="px-4 py-2">
                          <input
                            type="number"
                            min={0}
                            step={100}
                            value={row.baseFee}
                            onChange={(e) =>
                              setOverrides((prev) => ({
                                ...prev,
                                [u.id]: {
                                  ...row,
                                  baseFee: Number.parseFloat(e.target.value) || 0,
                                },
                              }))
                            }
                            className="w-24 rounded-lg border border-slate-200 px-2.5 py-1 font-mono font-bold tabular-nums"
                          />
                        </td>
                        <td className="px-4 py-2">
                          <input
                            type="number"
                            min={0}
                            step={50}
                            value={row.ratePerKg}
                            onChange={(e) =>
                              setOverrides((prev) => ({
                                ...prev,
                                [u.id]: {
                                  ...row,
                                  ratePerKg: Number.parseFloat(e.target.value) || 0,
                                },
                              }))
                            }
                            className="w-24 rounded-lg border border-slate-200 px-2.5 py-1 font-mono font-bold tabular-nums"
                          />
                        </td>
                        <td className="px-4 py-2">
                          <input
                            type="checkbox"
                            checked={row.active}
                            onChange={(e) =>
                              setOverrides((prev) => ({
                                ...prev,
                                [u.id]: { ...row, active: e.target.checked },
                              }))
                            }
                            className="h-4 w-4 rounded accent-[#C23B11]"
                          />
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}

          {pricingError && <p className="mt-3 text-xs text-red-600">{pricingError}</p>}

          <div className="mt-4 flex items-center justify-end gap-3">
            {pricingSaved && (
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                <Check className="h-3.5 w-3.5" />
                Live tariffs saved
              </span>
            )}
            <button
              type="button"
              onClick={handleSavePricing}
              disabled={isSavingPricing}
              className="btn-primary px-5 py-2.5 text-xs disabled:opacity-60"
            >
              {isSavingPricing ? 'Saving...' : 'Save tariff configuration'}
            </button>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {(['all', ...DELIVERY_STATUSES.map((s) => s.value)] as const).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setStatusFilter(s)}
              className={cn(
                'rounded-lg px-3 py-1.5 text-xs font-semibold capitalize transition',
                statusFilter === s
                  ? 'bg-[#0C1829] text-white'
                  : 'border border-slate-200 bg-white text-slate-600 hover:border-slate-400'
              )}
            >
              {s.replace(/_/g, ' ')}
            </button>
          ))}
        </div>

        <select
          value={uniFilter}
          onChange={(e) => setUniFilter(e.target.value)}
          aria-label="Filter by university"
          className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700"
        >
          <option value="all">All universities</option>
          {CAMPUS_UNIVERSITIES.map((u) => (
            <option key={u.id} value={u.id}>
              {u.shortName} — {u.name}
            </option>
          ))}
        </select>
      </div>

      {/* Waybills List */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-soft">
        {filteredRequests.length === 0 ? (
          <div className="p-12 text-center">
            <GraduationCap className="mx-auto mb-3 h-10 w-10 text-slate-300" />
            <p className="text-sm font-semibold text-slate-700">No campus waybills found</p>
            <p className="mt-1 text-xs text-slate-400">
              Waybills created on /campus-delivery appear here with scale &amp; ledger controls.
            </p>
          </div>
        ) : (
          <div>
            <div className="hidden border-b border-slate-200 bg-slate-50 px-5 py-3 font-mono text-[11px] font-bold uppercase tracking-wider text-slate-500 lg:grid lg:grid-cols-[1.15fr_1.2fr_1.15fr_1fr_1.1fr_0.3fr] lg:gap-3">
              <span>Waybill / Date</span>
              <span>Student</span>
              <span>Campus &amp; Gate</span>
              <span>Tariff / Weight</span>
              <span>Status &amp; Ledger</span>
              <span />
            </div>
            {filteredRequests.map((req) => (
              <BookingEditorRow key={req.id} item={req} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
