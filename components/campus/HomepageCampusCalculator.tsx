'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import {
  ArrowRight,
  CalendarClock,
  CreditCard,
  MapPin,
  Wallet,
} from 'lucide-react'
import {
  CAMPUS_UNIVERSITIES,
  WEIGHT_PRESETS,
  calculateCampusEstimate,
  formatNaira,
  resolveUniversityRates,
  type CampusPricingConfig,
} from '@/content/campus'
import { cn } from '@/lib/utils'

export default function HomepageCampusCalculator({
  pricing,
}: {
  pricing: CampusPricingConfig
}) {
  const universities = useMemo(
    () =>
      CAMPUS_UNIVERSITIES.map((u) => ({
        ...u,
        resolved: resolveUniversityRates(u, pricing),
      })).filter((u) => u.resolved.active),
    [pricing]
  )

  const [selectedId, setSelectedId] = useState(universities[0]?.id ?? 'unilag')
  const [weightKg, setWeightKg] = useState<number>(5)
  const [payMode, setPayMode] = useState<'pay_on_delivery' | 'pay_online'>('pay_on_delivery')

  const selectedUni =
    universities.find((u) => u.id === selectedId) ?? universities[0]

  const estimate = useMemo(() => {
    if (!selectedUni) return { billableWeightKg: 5, weightCharge: 0, total: 0 }
    return calculateCampusEstimate(
      weightKg,
      selectedUni.resolved.baseFee,
      selectedUni.resolved.ratePerKg
    )
  }, [selectedUni, weightKg])

  if (!selectedUni) return null

  return (
    <div className="waybill-sheet overflow-hidden">
      {/* Route Manifest Header */}
      <div className="bg-[#0C1829] px-6 py-5 text-[#F5F2EA] sm:px-7">
        <div className="flex items-center justify-between gap-3">
          <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#A8B6CA]">
            CAMPUS WAYBILL ESTIMATOR
          </span>
          <span className="rounded border border-white/15 bg-white/8 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#F69373]">
            {selectedUni.state.toUpperCase()}
          </span>
        </div>

        <div className="mt-3 flex items-center justify-between gap-3">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-wider text-[#8C9BB2]">
              Origin
            </p>
            <p className="text-sm font-bold text-white">Home / Park / Vendor</p>
          </div>
          <ArrowRight className="h-4 w-4 flex-shrink-0 text-[#F69373]" />
          <div className="text-right">
            <p className="font-mono text-[10px] uppercase tracking-wider text-[#8C9BB2]">
              Campus Gate
            </p>
            <p className="font-display text-base font-bold text-white">
              {selectedUni.shortName}
            </p>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="space-y-5 p-6 sm:p-7">
        <div>
          <label htmlFor="home-uni-select" className="form-label">
            Destination university
          </label>
          <select
            id="home-uni-select"
            value={selectedUni.id}
            onChange={(e) => setSelectedId(e.target.value)}
            className="form-input font-semibold"
          >
            {universities.map((u) => (
              <option key={u.id} value={u.id}>
                {u.shortName} — {u.name} ({u.state})
              </option>
            ))}
          </select>
        </div>

        <div>
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#0C1829]">Declared parcel weight</span>
            <span className="font-mono text-xs font-semibold text-[#5C6675] tabular-nums">
              {formatNaira(selectedUni.resolved.baseFee)} +{' '}
              {formatNaira(selectedUni.resolved.ratePerKg)}/kg
            </span>
          </div>
          <div className="mt-2 grid grid-cols-5 gap-1.5">
            {WEIGHT_PRESETS.map((preset) => {
              const active = weightKg === preset.kg
              return (
                <button
                  key={preset.kg}
                  type="button"
                  onClick={() => setWeightKg(preset.kg)}
                  className={cn(
                    'rounded-lg border py-2.5 text-center font-mono text-xs font-bold transition tabular-nums',
                    active
                      ? 'border-[#0C1829] bg-[#0C1829] text-[#F5F2EA]'
                      : 'border-[#DAD2C2] bg-[#FAF8F3] text-[#0C1829] hover:border-[#0C1829]'
                  )}
                >
                  {preset.label}
                </button>
              )
            })}
          </div>
        </div>

        {/* Settlement Mode Choice */}
        <div>
          <span className="block text-xs font-semibold text-[#0C1829]">
            Preferred payment mode
          </span>
          <div className="mt-2 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setPayMode('pay_on_delivery')}
              className={cn(
                'flex items-center gap-2 rounded-lg border px-3 py-2.5 text-left text-xs font-semibold transition',
                payMode === 'pay_on_delivery'
                  ? 'border-[#0C1829] bg-[#F5F2EA] text-[#0C1829]'
                  : 'border-[#DAD2C2] bg-white text-[#526073] hover:border-[#9CA3AF]'
              )}
            >
              <Wallet className="h-3.5 w-3.5 flex-shrink-0 text-[#C23B11]" />
              <span>Pay on Delivery</span>
            </button>
            <button
              type="button"
              onClick={() => setPayMode('pay_online')}
              className={cn(
                'flex items-center gap-2 rounded-lg border px-3 py-2.5 text-left text-xs font-semibold transition',
                payMode === 'pay_online'
                  ? 'border-[#0C1829] bg-[#F5F2EA] text-[#0C1829]'
                  : 'border-[#DAD2C2] bg-white text-[#526073] hover:border-[#9CA3AF]'
              )}
            >
              <CreditCard className="h-3.5 w-3.5 flex-shrink-0 text-[#C23B11]" />
              <span>Pay Online Now</span>
            </button>
          </div>
        </div>

        {/* Perforated Tariff Receipt */}
        <div className="waybill-perf pt-4">
          <div className="rounded-xl border border-[#E2DACB] bg-[#FAF8F3] p-4">
            <div className="flex items-baseline justify-between gap-4">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-wider text-[#5C6675]">
                  Estimated tariff ({weightKg} kg)
                </p>
                <p className="mt-0.5 text-xs text-[#475467]">
                  {payMode === 'pay_online'
                    ? 'Instant transfer or card at checkout'
                    : 'Settle at gate or online after scale check'}
                </p>
              </div>
              <span className="font-mono text-2xl font-bold tracking-tight text-[#0C1829] tabular-nums sm:text-3xl">
                {formatNaira(estimate.total)}
              </span>
            </div>

            <div className="mt-3 space-y-1 border-t border-[#E6DFD1] pt-2.5 text-xs text-[#475467]">
              <p className="flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 flex-shrink-0 text-[#C23B11]" />
                <span>{selectedUni.dropoffPoint}</span>
              </p>
              <p className="flex items-center gap-1.5">
                <CalendarClock className="h-3.5 w-3.5 flex-shrink-0 text-[#C23B11]" />
                <span>Batch arrivals: {selectedUni.dispatchDays}</span>
              </p>
            </div>
          </div>
        </div>

        <Link
          href={`/campus-delivery?uni=${encodeURIComponent(selectedUni.id)}&pay=${payMode}&kg=${weightKg}`}
          className="btn-primary w-full justify-center py-3.5 text-sm"
        >
          Issue waybill to {selectedUni.shortName}
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  )
}
