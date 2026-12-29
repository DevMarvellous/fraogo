'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import {
  AlertCircle,
  ArrowRight,
  Building2,
  CalendarClock,
  Check,
  CheckCircle2,
  Copy,
  CreditCard,
  KeyRound,
  Loader2,
  MapPin,
  Package,
  Scale,
  Search,
  ShieldAlert,
  ShieldCheck,
  Store,
  Truck,
  UserCheck,
  Wallet,
} from 'lucide-react'
import {
  CAMPUS_UNIVERSITIES,
  PACKAGE_CATEGORIES,
  PICKUP_SOURCE_OPTIONS,
  WEIGHT_PRESETS,
  calculateCampusEstimate,
  formatNaira,
  resolveUniversityRates,
  type CampusPricingConfig,
} from '@/content/campus'
import {
  startCampusBalanceCheckout,
  submitCampusDelivery,
} from '@/app/actions/campusDelivery'
import { cn } from '@/lib/utils'

interface CampusDeliveryFormProps {
  pricing: CampusPricingConfig
  initialUniversityId?: string
  initialPaymentMethod?: 'pay_online' | 'pay_on_delivery'
  initialWeightKg?: string
  activeGateway?: 'paystack' | 'pocketfi' | 'sandbox'
}

interface BookingResult {
  trackingNumber: string
  collectionPin: string
  estimatedPrice: number
  billableWeightKg: number
  universityName: string
  dropoffPoint: string
  dispatchDays: string
  paymentMethod: 'pay_online' | 'pay_on_delivery'
  paymentInitError?: string | null
}

const REGIONS = ['All', 'Lagos', 'South-West', 'Abuja (FCT)', 'South-South', 'South-East'] as const

const SOURCE_ICONS = {
  home_sender: UserCheck,
  park_waybill: Truck,
  online_vendor: Store,
} as const

export default function CampusDeliveryForm({
  pricing,
  initialUniversityId,
  initialPaymentMethod = 'pay_on_delivery',
  initialWeightKg = '5',
  activeGateway = 'sandbox',
}: CampusDeliveryFormProps) {
  const availableUniversities = useMemo(
    () =>
      CAMPUS_UNIVERSITIES.map((u) => ({
        ...u,
        resolved: resolveUniversityRates(u, pricing),
      })).filter((u) => u.resolved.active),
    [pricing]
  )

  const defaultUniId =
    initialUniversityId && availableUniversities.some((u) => u.id === initialUniversityId)
      ? initialUniversityId
      : (availableUniversities[0]?.id ?? 'unilag')

  const [regionFilter, setRegionFilter] = useState<(typeof REGIONS)[number]>('All')
  const [uniQuery, setUniQuery] = useState('')
  const [universityId, setUniversityId] = useState(defaultUniId)
  const [hostelOrHall, setHostelOrHall] = useState('')
  const [pickupSourceType, setPickupSourceType] = useState<string>('home_sender')
  const [pickupOrigin, setPickupOrigin] = useState('')
  const [senderName, setSenderName] = useState('')
  const [senderPhone, setSenderPhone] = useState('')
  const [packageCategory, setPackageCategory] = useState<string>('foodstuff')
  const [packageDescription, setPackageDescription] = useState('')
  const [isFragile, setIsFragile] = useState(false)
  const [weightInput, setWeightInput] = useState(initialWeightKg)
  const [studentName, setStudentName] = useState('')
  const [studentPhone, setStudentPhone] = useState('')
  const [studentEmail, setStudentEmail] = useState('')
  const [paymentMethod, setPaymentMethod] = useState<'pay_online' | 'pay_on_delivery'>(
    initialPaymentMethod
  )
  const [consentGiven, setConsentGiven] = useState(false)

  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({})
  const [serverError, setServerError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isStartingOnlinePay, setIsStartingOnlinePay] = useState(false)
  const [result, setResult] = useState<BookingResult | null>(null)
  const [copiedCode, setCopiedCode] = useState(false)
  const [copiedSummary, setCopiedSummary] = useState(false)

  const selectedUniversity = useMemo(
    () =>
      availableUniversities.find((u) => u.id === universityId) ??
      availableUniversities[0],
    [availableUniversities, universityId]
  )

  const filteredUniversities = useMemo(() => {
    const q = uniQuery.trim().toLowerCase()
    return availableUniversities.filter((u) => {
      const regionMatch = regionFilter === 'All' || u.region === regionFilter
      const queryMatch =
        !q ||
        u.name.toLowerCase().includes(q) ||
        u.shortName.toLowerCase().includes(q) ||
        u.city.toLowerCase().includes(q) ||
        u.state.toLowerCase().includes(q)
      return regionMatch && queryMatch
    })
  }, [availableUniversities, regionFilter, uniQuery])

  const parsedWeight = Number.parseFloat(weightInput)
  const activeWeight = Number.isFinite(parsedWeight) && parsedWeight > 0 ? parsedWeight : 0.5

  const estimate = useMemo(() => {
    if (!selectedUniversity) {
      return { billableWeightKg: 0.5, weightCharge: 0, total: 0 }
    }
    return calculateCampusEstimate(
      activeWeight,
      selectedUniversity.resolved.baseFee,
      selectedUniversity.resolved.ratePerKg
    )
  }, [activeWeight, selectedUniversity])

  const selectedSourceMeta =
    PICKUP_SOURCE_OPTIONS.find((opt) => opt.value === pickupSourceType) ??
    PICKUP_SOURCE_OPTIONS[0]

  const gatewayBadgeLabel =
    activeGateway === 'paystack'
      ? 'Paystack Live'
      : activeGateway === 'pocketfi'
        ? 'PocketFi Live'
        : 'Instant Transfer & Card'

  const handleCopyCode = async () => {
    if (!result) return
    await navigator.clipboard.writeText(result.trackingNumber)
    setCopiedCode(true)
    setTimeout(() => setCopiedCode(false), 2200)
  }

  const handleCopyParentSummary = async () => {
    if (!result) return
    const originUrl = typeof window !== 'undefined' ? window.location.origin : 'https://fraogo.com'
    const summaryText = [
      `Fraogo Campus Waybill: ${result.trackingNumber}`,
      `Campus: ${result.universityName} (${result.dropoffPoint})`,
      `Dispatch Days: ${result.dispatchDays}`,
      `Estimated Tariff (${result.billableWeightKg} kg): ${formatNaira(result.estimatedPrice)}`,
      `Track status or pay online: ${originUrl}/track?ref=${result.trackingNumber}`,
    ].join('\n')
    await navigator.clipboard.writeText(summaryText)
    setCopiedSummary(true)
    setTimeout(() => setCopiedSummary(false), 2400)
  }

  const handlePayFromReceipt = async () => {
    if (!result) return
    setIsStartingOnlinePay(true)
    setServerError(null)
    try {
      const originUrl =
        typeof window !== 'undefined' ? window.location.origin : undefined
      const session = await startCampusBalanceCheckout(result.trackingNumber, originUrl)
      if (session.success && session.checkoutUrl) {
        window.location.assign(session.checkoutUrl)
      } else if (!session.success) {
        setServerError(session.error)
        setIsStartingOnlinePay(false)
      }
    } catch {
      setServerError('Unable to launch checkout right now. Use your tracking link to retry.')
      setIsStartingOnlinePay(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setFieldErrors({})
    setServerError(null)

    if (!consentGiven) {
      setFieldErrors({
        consentGiven: ['Confirm parcel inspection and prohibited-items rules before continuing.'],
      })
      return
    }

    setIsSubmitting(true)
    try {
      const originUrl =
        typeof window !== 'undefined' ? window.location.origin : undefined
      const res = await submitCampusDelivery({
        studentName,
        studentEmail,
        studentPhone,
        universityId: selectedUniversity?.id ?? universityId,
        hostelOrHall,
        pickupSourceType,
        pickupOrigin,
        senderName,
        senderPhone,
        packageCategory,
        packageDescription,
        isFragile,
        weightKg: Number.isFinite(parsedWeight) ? parsedWeight : 0,
        paymentMethod,
        originUrl,
        consentGiven: true,
      })

      if (res.success) {
        if (paymentMethod === 'pay_online' && res.checkoutUrl) {
          window.location.assign(res.checkoutUrl)
          return
        }

        setResult({
          trackingNumber: res.trackingNumber,
          collectionPin: res.collectionPin,
          estimatedPrice: res.estimatedPrice,
          billableWeightKg: res.billableWeightKg,
          universityName: res.universityName,
          dropoffPoint: res.dropoffPoint,
          dispatchDays: res.dispatchDays,
          paymentMethod: res.paymentMethod,
          paymentInitError: res.paymentInitError,
        })
        window.scrollTo({ top: 0, behavior: 'smooth' })
      } else if (typeof res.error === 'string') {
        setServerError(res.error)
      } else {
        setFieldErrors(res.error as Record<string, string[]>)
        setServerError('Review the highlighted fields and resubmit your waybill.')
      }
    } catch {
      setServerError('Network error while creating waybill. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  if (result) {
    return (
      <div className="waybill-sheet mx-auto max-w-2xl overflow-hidden">
        {/* Waybill Header */}
        <div className="bg-[#0C1829] px-7 py-6 text-[#F5F2EA] sm:px-9">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-[#34D399]">
              <CheckCircle2 className="h-4 w-4" />
              WAYBILL ISSUED
            </span>
            <span className="rounded border border-white/15 bg-white/10 px-2.5 py-0.5 font-mono text-xs text-[#F69373]">
              {result.paymentMethod === 'pay_on_delivery' ? 'PAY ON DELIVERY' : 'AWAITING PAYMENT'}
            </span>
          </div>
          <h2 className="mt-2 font-display text-2xl font-bold text-white sm:text-3xl">
            Save your waybill code &amp; private Release PIN
          </h2>
        </div>

        <div className="p-7 sm:p-9">
          {result.paymentInitError && (
            <div className="mb-5 rounded-xl border border-amber-300 bg-amber-50 p-4 text-xs text-amber-900">
              Your waybill was saved, though online checkout could not open immediately:{' '}
              <strong>{result.paymentInitError}</strong>. You can pay online below or settle on
              delivery.
            </div>
          )}

          {/* Dual Waybill Code + Private 4-Digit Release PIN */}
          <div className="grid gap-4 sm:grid-cols-[1.3fr_0.7fr]">
            <div className="rounded-xl border border-[#DAD2C2] bg-[#FAF8F3] p-4">
              <div className="flex items-center justify-between gap-2">
                <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#5C6675]">
                  Waybill Reference
                </p>
                <button
                  type="button"
                  onClick={handleCopyCode}
                  className="inline-flex items-center gap-1 rounded border border-[#D4CCB9] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#0C1829] hover:border-[#0C1829]"
                >
                  {copiedCode ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                  {copiedCode ? 'Copied' : 'Copy'}
                </button>
              </div>
              <p className="mt-1.5 font-mono text-2xl font-bold tracking-wider text-[#0C1829] tabular-nums">
                {result.trackingNumber}
              </p>
              <p className="mt-1 text-xs text-[#526073]">Shareable with parent or vendor</p>
            </div>

            <div className="rounded-xl border border-[#EBC5B8] bg-[#FDF1EC] p-4">
              <p className="flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#9A2B0A]">
                <KeyRound className="h-3.5 w-3.5" />
                Gate Release PIN
              </p>
              <p className="mt-1.5 font-mono text-2xl font-extrabold tracking-[0.2em] text-[#C23B11] tabular-nums">
                {result.collectionPin}
              </p>
              <p className="mt-1 text-xs text-[#7D260C]">Keep private until gate pickup</p>
            </div>
          </div>

          <dl className="waybill-perf mt-6 grid gap-4 pt-5 text-sm sm:grid-cols-2">
            <div>
              <dt className="font-mono text-[11px] uppercase tracking-wider text-[#5C6675]">
                Destination Campus
              </dt>
              <dd className="mt-0.5 font-semibold text-[#0C1829]">{result.universityName}</dd>
            </div>
            <div>
              <dt className="font-mono text-[11px] uppercase tracking-wider text-[#5C6675]">
                Gate Collection Desk
              </dt>
              <dd className="mt-0.5 font-semibold text-[#0C1829]">{result.dropoffPoint}</dd>
            </div>
            <div>
              <dt className="font-mono text-[11px] uppercase tracking-wider text-[#5C6675]">
                Batch Arrival Days
              </dt>
              <dd className="mt-0.5 font-semibold text-[#0C1829]">{result.dispatchDays}</dd>
            </div>
            <div>
              <dt className="font-mono text-[11px] uppercase tracking-wider text-[#5C6675]">
                Estimated Tariff ({result.billableWeightKg} kg)
              </dt>
              <dd className="mt-0.5 font-mono font-bold text-[#0C1829] tabular-nums">
                {formatNaira(result.estimatedPrice)}{' '}
                <span className="font-sans text-xs font-normal text-[#526073]">
                  (Subject to intake scale)
                </span>
              </dd>
            </div>
          </dl>

          {serverError && (
            <p className="mt-4 rounded-lg bg-red-50 p-3 text-xs text-red-700">{serverError}</p>
          )}

          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <Link
              href={`/track?ref=${encodeURIComponent(result.trackingNumber)}`}
              className="btn-ink flex-1 justify-center py-3.5 text-sm"
            >
              Open live waybill
              <ArrowRight className="h-4 w-4" />
            </Link>

            <button
              type="button"
              onClick={handlePayFromReceipt}
              disabled={isStartingOnlinePay}
              className="btn-primary flex-1 justify-center py-3.5 text-sm disabled:opacity-60"
            >
              {isStartingOnlinePay ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <CreditCard className="h-4 w-4" />
              )}
              Pay {formatNaira(result.estimatedPrice)} online now
            </button>
          </div>

          <button
            type="button"
            onClick={handleCopyParentSummary}
            className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#DAD2C2] bg-[#FAF8F3] px-5 py-3 text-xs font-semibold text-[#0C1829] transition hover:border-[#0C1829] hover:bg-white"
          >
            {copiedSummary ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            {copiedSummary
              ? 'Tracking link & summary copied (PIN excluded for safety)'
              : 'Copy tracking link & payment summary for parent / sender'}
          </button>

          <div className="mt-6 border-t border-[#ECE6DA] pt-4 text-center">
            <button
              type="button"
              onClick={() => {
                setResult(null)
                setPackageDescription('')
                setConsentGiven(false)
              }}
              className="text-xs font-bold text-[#C23B11] hover:underline"
            >
              Create another campus waybill
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="grid items-start gap-8 lg:grid-cols-[1.35fr_0.85fr]"
      noValidate
    >
      {/* ── Left Column: Waybill Input Sections ── */}
      <div className="space-y-6">
        {/* 1. University Selection */}
        <section className="waybill-sheet p-6 sm:p-7">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="font-display text-xl font-bold text-[#0C1829]">
                Destination university
              </h2>
              <p className="mt-1 text-sm text-[#475467]">
                Select the campus receiving this parcel to load its gate desk and per-kg tariff.
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#DAD2C2] bg-[#FAF8F3] px-3 py-1.5 font-mono text-xs font-semibold text-[#0C1829] tabular-nums">
              <Building2 className="h-3.5 w-3.5 text-[#C23B11]" />
              {availableUniversities.length} campuses
            </span>
          </div>

          <div className="mt-5 space-y-3">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#667085]" />
              <input
                type="text"
                value={uniQuery}
                onChange={(e) => setUniQuery(e.target.value)}
                placeholder="Search school or state (Covenant, UNILAG, Babcock, UI, Abuja)..."
                aria-label="Search available universities"
                className="form-input pl-10"
              />
            </div>

            <div className="flex flex-wrap gap-1.5">
              {REGIONS.map((region) => (
                <button
                  key={region}
                  type="button"
                  onClick={() => setRegionFilter(region)}
                  className={cn(
                    'rounded-lg px-3 py-1.5 text-xs font-semibold transition',
                    regionFilter === region
                      ? 'bg-[#0C1829] text-[#F5F2EA]'
                      : 'bg-[#F0ECE2] text-[#3F4D60] hover:bg-[#E4DDD0] hover:text-[#0C1829]'
                  )}
                >
                  {region}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-4 grid max-h-[320px] gap-2.5 overflow-y-auto pr-1 sm:grid-cols-2">
            {filteredUniversities.length === 0 ? (
              <div className="col-span-full rounded-xl border border-dashed border-[#CFC7B5] p-6 text-center text-sm text-[#475467]">
                No campus matches &ldquo;{uniQuery}&rdquo;.{' '}
                <Link href="/logistics/delivery" className="font-bold text-[#C23B11] underline">
                  Request custom city delivery
                </Link>
                .
              </div>
            ) : (
              filteredUniversities.map((uni) => {
                const isSelected = selectedUniversity?.id === uni.id
                return (
                  <button
                    key={uni.id}
                    type="button"
                    onClick={() => setUniversityId(uni.id)}
                    className={cn(
                      'flex flex-col justify-between rounded-xl border p-3.5 text-left transition',
                      isSelected
                        ? 'border-[#0C1829] bg-[#FAF7F0] ring-2 ring-[#0C1829]/12'
                        : 'border-[#E2DACB] bg-white hover:border-[#ACA391]'
                    )}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-display text-sm font-bold text-[#0C1829]">
                          {uni.shortName}
                        </p>
                        <p className="mt-0.5 text-xs text-[#475467]">{uni.name}</p>
                      </div>
                      <span
                        className={cn(
                          'rounded px-2 py-0.5 font-mono text-[11px] font-semibold tabular-nums',
                          isSelected
                            ? 'bg-[#C23B11] text-white'
                            : 'bg-[#F0ECE2] text-[#0C1829]'
                        )}
                      >
                        {formatNaira(uni.resolved.ratePerKg)}/kg
                      </span>
                    </div>
                    <div className="mt-3 flex items-center justify-between border-t border-[#ECE6DA] pt-2 text-[11px] text-[#526073]">
                      <span>{uni.state}</span>
                      <span className="font-mono">{uni.dispatchDays}</span>
                    </div>
                  </button>
                )
              })
            )}
          </div>

          {selectedUniversity && (
            <div className="mt-5 grid gap-4 rounded-xl border border-[#E2DACB] bg-[#FAF8F3] p-4 sm:grid-cols-2">
              <div>
                <p className="flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#C23B11]">
                  <MapPin className="h-3.5 w-3.5" />
                  Gate collection point
                </p>
                <p className="mt-1 text-sm font-bold text-[#0C1829]">
                  {selectedUniversity.dropoffPoint}
                </p>
                <p className="mt-1 flex items-center gap-1.5 text-xs text-[#526073]">
                  <CalendarClock className="h-3.5 w-3.5 text-[#0C1829]" />
                  Arrivals: {selectedUniversity.dispatchDays}
                </p>
              </div>
              <div>
                <label htmlFor="hostel-hall" className="block text-xs font-semibold text-[#0C1829]">
                  Hostel, Hall, or Campus Landmark{' '}
                  <span className="font-normal text-[#667085]">(optional)</span>
                </label>
                <input
                  id="hostel-hall"
                  type="text"
                  value={hostelOrHall}
                  onChange={(e) => setHostelOrHall(e.target.value)}
                  placeholder="e.g. Daniel Hall / New Hall Park"
                  className="form-input mt-1.5 py-2 text-sm"
                />
              </div>
            </div>
          )}
        </section>

        {/* 2. Parcel Contents, Weight & Fragile Flag */}
        <section className="waybill-sheet p-6 sm:p-7">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="font-display text-xl font-bold text-[#0C1829]">
                Parcel contents &amp; weight
              </h2>
              <p className="mt-1 text-sm text-[#475467]">
                Select a weight reference or type an exact kg figure. Every parcel is checked on an
                intake scale.
              </p>
            </div>
          </div>

          <div className="mt-5">
            <label className="form-label">Package category *</label>
            <div className="mt-2 grid gap-2.5 sm:grid-cols-2">
              {PACKAGE_CATEGORIES.map((cat) => {
                const active = packageCategory === cat.value
                return (
                  <button
                    key={cat.value}
                    type="button"
                    onClick={() => setPackageCategory(cat.value)}
                    className={cn(
                      'rounded-xl border p-3 text-left transition',
                      active
                        ? 'border-[#0C1829] bg-[#FAF7F0] ring-2 ring-[#0C1829]/12'
                        : 'border-[#E2DACB] hover:border-[#ACA391]'
                    )}
                  >
                    <p className="text-sm font-bold text-[#0C1829]">{cat.label}</p>
                    <p className="mt-0.5 text-xs text-[#526073]">{cat.detail}</p>
                  </button>
                )
              })}
            </div>
          </div>

          <div className="mt-6">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <label htmlFor="campus-weight-kg" className="form-label mb-0">
                Declared weight (kg) *
              </label>
              <span className="font-mono text-xs text-[#526073] tabular-nums">
                {pricing.minWeightKg}–{pricing.maxWeightKg} kg
              </span>
            </div>

            <div className="mt-2.5 grid grid-cols-2 gap-2 sm:grid-cols-5">
              {WEIGHT_PRESETS.map((preset) => {
                const isMatch = Number(weightInput) === preset.kg
                return (
                  <button
                    key={preset.kg}
                    type="button"
                    onClick={() => setWeightInput(String(preset.kg))}
                    className={cn(
                      'rounded-xl border px-3 py-2.5 text-left transition',
                      isMatch
                        ? 'border-[#0C1829] bg-[#0C1829] text-[#F5F2EA]'
                        : 'border-[#E2DACB] bg-[#FAF8F3] text-[#0C1829] hover:border-[#0C1829]'
                    )}
                  >
                    <p className="font-mono text-sm font-bold tabular-nums">{preset.label}</p>
                    <p
                      className={cn(
                        'mt-0.5 text-[11px] leading-tight',
                        isMatch ? 'text-[#C8D3E3]' : 'text-[#526073]'
                      )}
                    >
                      {preset.example}
                    </p>
                  </button>
                )
              })}
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-4">
              <div className="relative w-44">
                <Scale className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#667085]" />
                <input
                  id="campus-weight-kg"
                  type="number"
                  step="0.5"
                  min={pricing.minWeightKg}
                  max={pricing.maxWeightKg}
                  value={weightInput}
                  onChange={(e) => setWeightInput(e.target.value)}
                  className="form-input pl-10 pr-11 font-mono font-bold tabular-nums"
                  placeholder="5.0"
                  required
                />
                <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 font-mono text-xs font-bold text-[#526073]">
                  KG
                </span>
              </div>

              <label className="inline-flex cursor-pointer items-center gap-2.5 rounded-xl border border-[#DAD2C2] bg-[#FAF8F3] px-3.5 py-2.5 text-xs font-semibold text-[#0C1829]">
                <input
                  type="checkbox"
                  checked={isFragile}
                  onChange={(e) => setIsFragile(e.target.checked)}
                  className="h-4 w-4 rounded accent-[#C23B11]"
                />
                Fragile / top-stack handling (laptops, jars, glass)
              </label>
            </div>
            {fieldErrors.weightKg && (
              <p className="form-error">
                <AlertCircle className="h-3.5 w-3.5" />
                {fieldErrors.weightKg[0]}
              </p>
            )}
          </div>

          <div className="mt-5">
            <label htmlFor="package-description" className="form-label">
              Itemized contents *
            </label>
            <textarea
              id="package-description"
              rows={3}
              value={packageDescription}
              onChange={(e) => setPackageDescription(e.target.value)}
              placeholder="e.g. 1 taped carton containing dry cereal, powdered milk, 3 textbooks, and sneakers"
              className="form-input resize-none"
              required
            />
            {fieldErrors.packageDescription && (
              <p className="form-error">
                <AlertCircle className="h-3.5 w-3.5" />
                {fieldErrors.packageDescription[0]}
              </p>
            )}
          </div>
        </section>

        {/* 3. Pickup Origin */}
        <section className="waybill-sheet p-6 sm:p-7">
          <h2 className="font-display text-xl font-bold text-[#0C1829]">
            Pickup origin &amp; sender
          </h2>
          <p className="mt-1 text-sm text-[#475467]">
            Tell dispatch where the parcel is being handed over or collected.
          </p>

          <div className="mt-4 grid gap-2.5 sm:grid-cols-3">
            {PICKUP_SOURCE_OPTIONS.map((opt) => {
              const Icon = SOURCE_ICONS[opt.value]
              const active = pickupSourceType === opt.value
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setPickupSourceType(opt.value)}
                  className={cn(
                    'flex flex-col rounded-xl border p-3.5 text-left transition',
                    active
                      ? 'border-[#0C1829] bg-[#FAF7F0] ring-2 ring-[#0C1829]/12'
                      : 'border-[#E2DACB] hover:border-[#ACA391]'
                  )}
                >
                  <Icon
                    className={cn(
                      'h-4 w-4',
                      active ? 'text-[#C23B11]' : 'text-[#526073]'
                    )}
                  />
                  <p className="mt-2 text-sm font-bold text-[#0C1829]">{opt.label}</p>
                  <p className="mt-1 text-xs leading-relaxed text-[#526073]">{opt.hint}</p>
                </button>
              )
            })}
          </div>

          <div className="mt-5 space-y-4">
            <div>
              <label htmlFor="pickup-origin" className="form-label">
                Pickup address, motor park terminal, or waybill ref *
              </label>
              <input
                id="pickup-origin"
                type="text"
                value={pickupOrigin}
                onChange={(e) => setPickupOrigin(e.target.value)}
                placeholder={selectedSourceMeta.originPlaceholder}
                className="form-input"
                required
              />
              {fieldErrors.pickupOrigin && (
                <p className="form-error">
                  <AlertCircle className="h-3.5 w-3.5" />
                  {fieldErrors.pickupOrigin[0]}
                </p>
              )}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="sender-name" className="form-label">
                  Sender or vendor name *
                </label>
                <input
                  id="sender-name"
                  type="text"
                  value={senderName}
                  onChange={(e) => setSenderName(e.target.value)}
                  placeholder="e.g. Mrs. Okafor / TechStore Lagos"
                  className="form-input"
                  required
                />
                {fieldErrors.senderName && (
                  <p className="form-error">
                    <AlertCircle className="h-3.5 w-3.5" />
                    {fieldErrors.senderName[0]}
                  </p>
                )}
              </div>
              <div>
                <label htmlFor="sender-phone" className="form-label">
                  Sender or vendor phone *
                </label>
                <input
                  id="sender-phone"
                  type="tel"
                  value={senderPhone}
                  onChange={(e) => setSenderPhone(e.target.value)}
                  placeholder="+234 803 000 0000"
                  className="form-input"
                  required
                />
                {fieldErrors.senderPhone && (
                  <p className="form-error">
                    <AlertCircle className="h-3.5 w-3.5" />
                    {fieldErrors.senderPhone[0]}
                  </p>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* 4. Receiving Student & Payment Method Choice */}
        <section className="waybill-sheet p-6 sm:p-7">
          <h2 className="font-display text-xl font-bold text-[#0C1829]">
            Receiving student &amp; payment method
          </h2>
          <p className="mt-1 text-sm text-[#475467]">
            Your private 4-digit Release PIN and arrival alerts go to these student details.
          </p>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="student-name" className="form-label">
                Student full name (matching school ID) *
              </label>
              <input
                id="student-name"
                type="text"
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                placeholder="Full name as printed on student ID"
                className="form-input"
                required
              />
              {fieldErrors.studentName && (
                <p className="form-error">
                  <AlertCircle className="h-3.5 w-3.5" />
                  {fieldErrors.studentName[0]}
                </p>
              )}
            </div>
            <div>
              <label htmlFor="student-phone" className="form-label">
                Student phone / WhatsApp *
              </label>
              <input
                id="student-phone"
                type="tel"
                value={studentPhone}
                onChange={(e) => setStudentPhone(e.target.value)}
                placeholder="+234 810 000 0000"
                className="form-input"
                required
              />
              {fieldErrors.studentPhone && (
                <p className="form-error">
                  <AlertCircle className="h-3.5 w-3.5" />
                  {fieldErrors.studentPhone[0]}
                </p>
              )}
            </div>
            <div>
              <label htmlFor="student-email" className="form-label">
                Student email address *
              </label>
              <input
                id="student-email"
                type="email"
                value={studentEmail}
                onChange={(e) => setStudentEmail(e.target.value)}
                placeholder="student@university.edu.ng"
                className="form-input"
                required
              />
              {fieldErrors.studentEmail && (
                <p className="form-error">
                  <AlertCircle className="h-3.5 w-3.5" />
                  {fieldErrors.studentEmail[0]}
                </p>
              )}
            </div>
          </div>

          {/* Payment Method Choice */}
          <div className="mt-6">
            <label className="form-label">How would you like to settle this waybill? *</label>
            <div className="mt-2 grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setPaymentMethod('pay_on_delivery')}
                className={cn(
                  'flex flex-col justify-between rounded-xl border p-4 text-left transition',
                  paymentMethod === 'pay_on_delivery'
                    ? 'border-[#0C1829] bg-[#FAF7F0] ring-2 ring-[#0C1829]/12'
                    : 'border-[#E2DACB] bg-white hover:border-[#ACA391]'
                )}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-2 text-sm font-bold text-[#0C1829]">
                      <Wallet className="h-4 w-4 text-[#C23B11]" />
                      Pay on Delivery
                    </span>
                    <span className="rounded bg-[#ECFDF5] px-2 py-0.5 font-mono text-[10px] font-bold text-[#0D6E4F]">
                      ₦0 TODAY
                    </span>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-[#475467]">
                    Pay at the campus gate (or pay online later via your tracking link once scale
                    weight is confirmed).
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod('pay_online')}
                className={cn(
                  'flex flex-col justify-between rounded-xl border p-4 text-left transition',
                  paymentMethod === 'pay_online'
                    ? 'border-[#0C1829] bg-[#FAF7F0] ring-2 ring-[#0C1829]/12'
                    : 'border-[#E2DACB] bg-white hover:border-[#ACA391]'
                )}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-2 text-sm font-bold text-[#0C1829]">
                      <CreditCard className="h-4 w-4 text-[#C23B11]" />
                      Pay Online Now
                    </span>
                    <span className="rounded bg-[#F0ECE2] px-2 py-0.5 font-mono text-[10px] font-bold text-[#0C1829]">
                      {gatewayBadgeLabel.toUpperCase()}
                    </span>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-[#475467]">
                    Pay {formatNaira(estimate.total)} now via bank transfer or card. Any scale
                    weight difference is reconciled on your ledger.
                  </p>
                </div>
              </button>
            </div>
          </div>

          {/* Campus Security & Prohibited Items Guardrail */}
          <div className="mt-6 rounded-xl border border-[#E5D5C5] bg-[#FDF7F2] p-4 text-xs leading-relaxed text-[#5C2812]">
            <p className="flex items-center gap-1.5 font-bold text-[#8A2C0E]">
              <ShieldAlert className="h-4 w-4 flex-shrink-0" />
              Prohibited items &amp; university gate inspection
            </p>
            <p className="mt-1">
              Do not pack unsealed wet/cooked soup, cash, flammables, alcohol, or contraband
              prohibited by university security. Present your student ID and 4-digit Release PIN at
              collection.
            </p>
          </div>

          <label className="mt-4 flex cursor-pointer items-start gap-3">
            <input
              type="checkbox"
              checked={consentGiven}
              onChange={(e) => setConsentGiven(e.target.checked)}
              className="mt-0.5 h-4 w-4 flex-shrink-0 rounded accent-[#C23B11]"
            />
            <span className="text-sm leading-relaxed text-[#0C1829]">
              I confirm this parcel contains no prohibited or unsealed perishable items and may be
              inspected before campus entry. *
            </span>
          </label>
          {fieldErrors.consentGiven && (
            <p className="form-error">
              <AlertCircle className="h-3.5 w-3.5" />
              {fieldErrors.consentGiven[0]}
            </p>
          )}
        </section>

        {serverError && (
          <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle className="mt-0.5 h-4 w-4 flex-shrink-0" />
            <span>{serverError}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="btn-primary w-full py-4 text-base disabled:opacity-60 lg:hidden"
        >
          {isSubmitting ? (
            <span className="flex items-center justify-center gap-2">
              <Loader2 className="h-4 w-4 animate-spin" />
              Creating waybill...
            </span>
          ) : paymentMethod === 'pay_online' ? (
            <>
              Proceed to online checkout ({formatNaira(estimate.total)})
              <ArrowRight className="h-4 w-4" />
            </>
          ) : (
            <>
              Issue Pay-on-Delivery waybill ({formatNaira(estimate.total)} est.)
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </button>
      </div>

      {/* ── Right Sticky Waybill Manifest ── */}
      <aside className="space-y-4 lg:sticky lg:top-24">
        <div className="waybill-sheet overflow-hidden">
          <div className="bg-[#0C1829] p-6 text-[#F5F2EA]">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#9AA9BF]">
                LIVE WAYBILL TARIFF
              </span>
              <span className="rounded border border-white/15 bg-white/10 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#F69373]">
                {paymentMethod === 'pay_online' ? 'ONLINE CHECKOUT' : 'PAY ON DELIVERY'}
              </span>
            </div>

            <p className="mt-3 font-mono text-3xl font-bold tracking-tight text-white tabular-nums sm:text-4xl">
              {formatNaira(estimate.total)}
            </p>
            <p className="mt-1 text-xs text-[#BCC8DA]">
              {estimate.billableWeightKg} kg declared ·{' '}
              {selectedUniversity?.shortName ?? 'Campus'} corridor
              {isFragile ? ' · Fragile' : ''}
            </p>
          </div>

          <div className="space-y-4 p-6">
            {selectedUniversity && (
              <dl className="space-y-2.5 text-sm">
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-[#475467]">Campus base dispatch</dt>
                  <dd className="font-mono font-semibold text-[#0C1829] tabular-nums">
                    {formatNaira(selectedUniversity.resolved.baseFee)}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-[#475467]">
                    Weight ({estimate.billableWeightKg} kg ×{' '}
                    {formatNaira(selectedUniversity.resolved.ratePerKg)}/kg)
                  </dt>
                  <dd className="font-mono font-semibold text-[#0C1829] tabular-nums">
                    {formatNaira(estimate.weightCharge)}
                  </dd>
                </div>
                <div className="waybill-perf flex items-center justify-between gap-4 pt-3">
                  <dt className="font-bold text-[#0C1829]">
                    {paymentMethod === 'pay_online' ? 'Due at checkout' : 'Due on delivery'}
                  </dt>
                  <dd className="font-mono text-base font-bold text-[#C23B11] tabular-nums">
                    {formatNaira(estimate.total)}
                  </dd>
                </div>
              </dl>
            )}

            <div className="rounded-xl border border-[#E2DACB] bg-[#FAF8F3] p-3.5 text-xs leading-relaxed text-[#425063]">
              <p className="flex items-center gap-1.5 font-bold text-[#0C1829]">
                <ShieldCheck className="h-4 w-4 text-[#0D6E4F]" />
                {paymentMethod === 'pay_online'
                  ? 'Instant transfer, card & USSD supported'
                  : 'Switch to online payment anytime'}
              </p>
              <p className="mt-1">
                {paymentMethod === 'pay_online'
                  ? 'Your payment credits immediately to your FRG waybill ledger. Any intake scale variance is shown transparently.'
                  : 'You or your parent can still pay online later from the FRG tracking link once our dispatch desk weighs the parcel.'}
              </p>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="btn-primary hidden w-full py-3.5 text-sm disabled:opacity-60 lg:inline-flex"
            >
              {isSubmitting ? (
                <span className="flex items-center justify-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Issuing waybill...
                </span>
              ) : paymentMethod === 'pay_online' ? (
                <>
                  Pay {formatNaira(estimate.total)} &amp; issue waybill
                  <ArrowRight className="h-4 w-4" />
                </>
              ) : (
                <>
                  Issue Pay-on-Delivery waybill
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </div>
        </div>

        <div className="waybill-sheet p-5 text-xs leading-relaxed text-[#475467]">
          <p className="flex items-center gap-2 font-bold text-[#0C1829]">
            <Package className="h-4 w-4 text-[#C23B11]" />
            Moving full room loads over {pricing.maxWeightKg} kg?
          </p>
          <p className="mt-1">
            For mattresses, appliances, or end-of-session hostel moves,{' '}
            <Link href="/logistics/relocation" className="font-bold text-[#C23B11] underline">
              book dedicated cargo transport
            </Link>
            .
          </p>
        </div>
      </aside>
    </form>
  )
}
