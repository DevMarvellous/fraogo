import {
  MapPin,
  CheckCircle2,
  Clock,
  Package,
  Truck,
  AlertCircle,
  Scale,
  ShieldCheck,
} from 'lucide-react'
import { lookupTracking } from '@/app/actions/tracking'
import { lookupCampusWaybillLedger } from '@/app/actions/campusDelivery'
import { formatNaira } from '@/content/campus'
import { formatDateTime } from '@/lib/utils'
import TrackPayBalanceButton from '@/components/campus/TrackPayBalanceButton'
import Link from 'next/link'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Track Waybill & Pay Balance',
  description:
    'Enter your Fraogo waybill reference to check parcel transit updates, verified scale weight, and settle any open balance online.',
}

export const dynamic = 'force-dynamic'

const SERVICE_LABELS: Record<string, string> = {
  'campus-delivery': 'Student Campus Waybill',
  procurement: 'Procurement Order',
  'logistics-local': 'Local Transport',
  'logistics-abroad': 'International Shipment',
  supply: 'Supply Order',
  'vendor-service': 'Vendor Service Request',
}

const STATUS_ICONS: Record<string, typeof CheckCircle2> = {
  'Pending Confirmation': Clock,
  'Awaiting Online Payment': Clock,
  'Pay on Delivery — Logged': Clock,
  'Order Confirmed': CheckCircle2,
  'In Transit': Truck,
  'At Campus Gate — Ready for Collection': Package,
  'Out for Delivery': Package,
  Delivered: CheckCircle2,
}

interface Props {
  searchParams: Promise<{ ref?: string; payment?: string }>
}

export default async function TrackPage({ searchParams }: Props) {
  const { ref, payment } = await searchParams
  const trackingNumber = ref?.trim().toUpperCase()

  let record: Awaited<ReturnType<typeof lookupTracking>> = null
  let campusLedger: Awaited<ReturnType<typeof lookupCampusWaybillLedger>> = null
  let notFound = false

  if (trackingNumber) {
    ;[record, campusLedger] = await Promise.all([
      lookupTracking(trackingNumber),
      lookupCampusWaybillLedger(trackingNumber),
    ])
    if (!record) notFound = true
  }

  const isDelivered = record?.currentStatus?.toLowerCase().includes('delivered')

  return (
    <div className="min-h-screen bg-[#F5F2EA]">
      {/* Dark Maritime Dispatch Header */}
      <div className="page-header">
        <div className="section-container">
          <h1 className="flex items-center gap-3 font-display text-3xl font-extrabold text-[#F5F2EA] sm:text-5xl">
            <MapPin className="h-8 w-8 text-[#F69373] sm:h-10 sm:w-10" />
            Waybill &amp; Ledger Lookup
          </h1>
          <p className="mt-3 max-w-xl text-base leading-relaxed text-[#C1CDDF]">
            Inspect live parcel movement, verified intake scale weight, and pay any open COD or
            weight-variance balance online.
          </p>
        </div>
      </div>

      <div className="section-container py-12">
        <div className="mx-auto max-w-3xl space-y-6">
          {/* Search Bar */}
          <div className="waybill-sheet p-6">
            <form method="get" action="/track" className="flex flex-col gap-3 sm:flex-row">
              <input
                name="ref"
                type="text"
                defaultValue={ref ?? ''}
                placeholder="Enter waybill code — e.g. FRG-AB2X7K9M"
                className="form-input flex-1 font-mono"
                autoFocus={!ref}
              />
              <button
                type="submit"
                className="btn-ink whitespace-nowrap px-6 py-3 text-sm"
              >
                Lookup waybill
              </button>
            </form>
          </div>

          {payment === 'success' && (
            <div className="flex items-center gap-3 rounded-xl border border-emerald-300 bg-emerald-50 p-4 text-sm font-semibold text-emerald-900">
              <ShieldCheck className="h-5 w-5 flex-shrink-0 text-[#0D6E4F]" />
              Payment confirmed and credited to your waybill ledger.
            </div>
          )}

          {payment === 'cancelled' && (
            <div className="flex items-center gap-3 rounded-xl border border-[#DDD5C5] bg-white p-4 text-sm text-[#475467]">
              <Clock className="h-5 w-5 flex-shrink-0 text-[#C23B11]" />
              Online payment was not completed. Your waybill remains active — you can pay online
              below or settle on delivery.
            </div>
          )}

          {/* Not Found */}
          {notFound && (
            <div className="waybill-sheet p-8 text-center">
              <AlertCircle className="mx-auto mb-4 h-11 w-11 text-[#C23B11]" />
              <h2 className="font-display text-xl font-bold text-[#0C1829]">
                Waybill code not found
              </h2>
              <p className="mx-auto mt-2 mb-6 max-w-md text-sm leading-relaxed text-[#475467]">
                No record matched <strong className="font-mono">{trackingNumber}</strong>. Double-check
                the characters (including <span className="font-mono">FRG-</span>) or reach our
                desk.
              </p>
              <Link href="/contact" className="btn-primary px-6 py-3 text-sm">
                Contact operations desk
              </Link>
            </div>
          )}

          {record && (
            <>
              {/* Waybill Summary Sheet */}
              <div className="waybill-sheet overflow-hidden">
                <div className="bg-[#0C1829] px-6 py-5 text-[#F5F2EA]">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <p className="font-mono text-[11px] uppercase tracking-wider text-[#9AA9BF]">
                        Waybill Reference
                      </p>
                      <p className="mt-1 font-mono text-2xl font-bold tracking-wider text-white tabular-nums">
                        {record.trackingNumber}
                      </p>
                    </div>
                    <span
                      className={`status-badge px-3.5 py-1.5 text-xs ${
                        isDelivered
                          ? 'bg-emerald-400/20 text-emerald-200 border border-emerald-400/30'
                          : 'bg-white/12 text-[#F5F2EA] border border-white/15'
                      }`}
                    >
                      {record.currentStatus}
                    </span>
                  </div>
                </div>

                <div className="grid gap-4 p-6 text-sm sm:grid-cols-3">
                  <div>
                    <p className="font-mono text-[11px] uppercase tracking-wider text-[#5C6675]">
                      Service Desk
                    </p>
                    <p className="mt-1 font-semibold text-[#0C1829]">
                      {SERVICE_LABELS[record.serviceType] ?? record.serviceType}
                    </p>
                  </div>
                  <div>
                    <p className="font-mono text-[11px] uppercase tracking-wider text-[#5C6675]">
                      Recipient / Client
                    </p>
                    <p className="mt-1 font-semibold text-[#0C1829]">{record.customerName}</p>
                  </div>
                  <div>
                    <p className="font-mono text-[11px] uppercase tracking-wider text-[#5C6675]">
                      Manifest Summary
                    </p>
                    <p className="mt-1 font-semibold text-[#0C1829]">{record.description}</p>
                  </div>
                </div>
              </div>

              {/* Campus Waybill Weight & Payment Ledger (if campus-delivery) */}
              {campusLedger && (
                <div className="waybill-sheet p-6">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h2 className="flex items-center gap-2 font-display text-lg font-bold text-[#0C1829]">
                      <Scale className="h-5 w-5 text-[#C23B11]" />
                      Scale Weight &amp; Settlement Ledger
                    </h2>
                    <span
                      className={`stamp-pill border ${
                        campusLedger.computedPaymentStatus === 'paid'
                          ? 'border-emerald-300 bg-emerald-50 text-[#0D6E4F]'
                          : campusLedger.computedPaymentStatus === 'partial_due'
                            ? 'border-amber-300 bg-amber-50 text-amber-900'
                            : 'border-[#DAD2C2] bg-[#FAF8F3] text-[#0C1829]'
                      }`}
                    >
                      {campusLedger.computedPaymentStatus === 'paid'
                        ? 'PAID IN FULL'
                        : campusLedger.computedPaymentStatus === 'partial_due'
                          ? 'WEIGHT BALANCE DUE'
                          : campusLedger.paymentMethod === 'pay_on_delivery'
                            ? 'PAY ON DELIVERY'
                            : 'AWAITING PAYMENT'}
                    </span>
                  </div>

                  <div className="mt-5 grid gap-4 rounded-xl border border-[#E2DACB] bg-[#FAF8F3] p-4 sm:grid-cols-4">
                    <div>
                      <p className="font-mono text-[11px] uppercase tracking-wider text-[#5C6675]">
                        Declared Weight
                      </p>
                      <p className="mt-1 font-mono text-base font-bold text-[#0C1829] tabular-nums">
                        {campusLedger.weightKg} kg
                      </p>
                    </div>
                    <div>
                      <p className="font-mono text-[11px] uppercase tracking-wider text-[#5C6675]">
                        Scale Weight
                      </p>
                      <p className="mt-1 font-mono text-base font-bold text-[#0C1829] tabular-nums">
                        {campusLedger.verifiedWeightKg
                          ? `${campusLedger.verifiedWeightKg} kg`
                          : 'Pending intake'}
                      </p>
                    </div>
                    <div>
                      <p className="font-mono text-[11px] uppercase tracking-wider text-[#5C6675]">
                        Amount Paid
                      </p>
                      <p className="mt-1 font-mono text-base font-bold text-[#0D6E4F] tabular-nums">
                        {formatNaira(campusLedger.amountPaid)}
                      </p>
                    </div>
                    <div>
                      <p className="font-mono text-[11px] uppercase tracking-wider text-[#5C6675]">
                        Balance Due
                      </p>
                      <p className="mt-1 font-mono text-base font-bold text-[#C23B11] tabular-nums">
                        {formatNaira(campusLedger.balanceDue)}
                      </p>
                    </div>
                  </div>

                  {campusLedger.balanceDue > 0 && campusLedger.status !== 'cancelled' && (
                    <div className="mt-5 flex flex-col justify-between gap-4 border-t border-[#ECE6DA] pt-5 sm:flex-row sm:items-center">
                      <p className="text-xs leading-relaxed text-[#475467]">
                        Parents or students can settle this balance online now via instant transfer
                        or card, or pay at <strong>{campusLedger.campusDropoffPoint}</strong>.
                      </p>
                      <TrackPayBalanceButton
                        trackingNumber={campusLedger.trackingNumber}
                        balanceDue={campusLedger.balanceDue}
                      />
                    </div>
                  )}
                </div>
              )}

              {/* Status Timeline */}
              <div className="waybill-sheet p-6">
                <h2 className="mb-6 flex items-center gap-2 font-display text-lg font-bold text-[#0C1829]">
                  <Clock className="h-5 w-5 text-[#C23B11]" />
                  Movement Timeline
                </h2>

                {record.updates.length === 0 ? (
                  <p className="text-sm text-[#526073]">No dispatch events logged yet.</p>
                ) : (
                  <ol>
                    {record.updates
                      .slice()
                      .reverse()
                      .map((update, i) => {
                        const Icon = STATUS_ICONS[update.status] ?? CheckCircle2
                        const isLatest = i === 0
                        return (
                          <li
                            key={update.id}
                            className={`timeline-step pb-6 last:pb-0 ${isLatest ? 'done' : ''}`}
                          >
                            <div
                              className={`z-10 flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full border-2 ${
                                isLatest
                                  ? 'border-[#C23B11] bg-[#C23B11] text-white'
                                  : 'border-[#DAD2C2] bg-white text-[#7A8494]'
                              }`}
                            >
                              <Icon className="h-4 w-4" />
                            </div>

                            <div className="min-w-0">
                              <div className="mb-1 flex flex-wrap items-center gap-2">
                                <p
                                  className={`text-sm font-bold ${
                                    isLatest ? 'text-[#0C1829]' : 'text-[#526073]'
                                  }`}
                                >
                                  {update.status}
                                </p>
                                {isLatest && (
                                  <span className="rounded bg-[#FDF1EC] px-2 py-0.5 font-mono text-[10px] font-bold uppercase text-[#C23B11]">
                                    Latest
                                  </span>
                                )}
                              </div>
                              {update.note && (
                                <p className="mb-1 text-sm leading-relaxed text-[#475467]">
                                  {update.note}
                                </p>
                              )}
                              {update.location && (
                                <p className="flex items-center gap-1 text-xs text-[#5C6675]">
                                  <MapPin className="h-3 w-3 text-[#C23B11]" /> {update.location}
                                </p>
                              )}
                              <p className="mt-1 font-mono text-xs text-[#7A8494]">
                                {formatDateTime(update.createdAt)}
                              </p>
                            </div>
                          </li>
                        )
                      })}
                  </ol>
                )}
              </div>

              <p className="text-center text-sm text-[#526073]">
                Need assistance with this waybill?{' '}
                <Link href="/contact" className="font-bold text-[#C23B11] underline">
                  Contact operations desk
                </Link>
              </p>
            </>
          )}

          {!ref && (
            <div className="waybill-sheet p-10 text-center">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FAF8F3] border border-[#DAD2C2]">
                <MapPin className="h-7 w-7 text-[#C23B11]" />
              </div>
              <h2 className="font-display text-xl font-bold text-[#0C1829]">
                Enter a Fraogo Waybill Reference
              </h2>
              <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-[#475467]">
                Your waybill reference was issued right after booking and looks like{' '}
                <span className="font-mono font-bold text-[#0C1829]">FRG-9BD2JU9Q</span>.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
