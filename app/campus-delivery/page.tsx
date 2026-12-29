import type { Metadata } from 'next'
import Link from 'next/link'
import { CreditCard, KeyRound, MapPin, Scale, Wallet } from 'lucide-react'
import CampusDeliveryForm from '@/components/forms/CampusDeliveryForm'
import { getCampusPricingConfig } from '@/app/actions/campusDelivery'
import { getActivePaymentProvider } from '@/lib/payments'

export const metadata: Metadata = {
  title: 'Student Campus Delivery',
  description:
    'Issue a student campus waybill to 14 Nigerian universities with transparent per-kg rates, Pay on Delivery or Instant Online Checkout, and a 4-digit Gate Release PIN.',
}

export const dynamic = 'force-dynamic'

export default async function CampusDeliveryPage({
  searchParams,
}: {
  searchParams: Promise<{ uni?: string; pay?: string; kg?: string }>
}) {
  const [{ uni, pay, kg }, pricing] = await Promise.all([
    searchParams,
    getCampusPricingConfig(),
  ])

  const initialPay = pay === 'pay_online' ? 'pay_online' : 'pay_on_delivery'
  const initialKg =
    kg && Number.isFinite(Number(kg)) && Number(kg) >= 0.5 && Number(kg) <= 50 ? kg : '5'
  const activeGateway = getActivePaymentProvider()

  return (
    <div className="min-h-screen bg-[#F5F2EA]">
      {/* Dark Maritime Dispatch Header */}
      <section className="page-header">
        <div className="section-container">
          <div className="grid items-end gap-8 lg:grid-cols-[1.2fr_0.8fr]">
            <div>
              <h1 className="max-w-2xl font-display text-3xl font-extrabold leading-[1.1] text-[#F5F2EA] sm:text-5xl">
                Issue a student campus waybill
              </h1>
              <p className="mt-4 max-w-xl text-base leading-7 text-[#C1CDDF]">
                Route home boxes, interstate motor park waybills, or online vendor orders straight
                to your university gate. Choose Pay on Delivery or Instant Online Checkout.
              </p>
            </div>

            <div className="grid gap-2.5 sm:grid-cols-3 lg:grid-cols-1">
              {[
                {
                  icon: Wallet,
                  title: 'Pay on Delivery or Online',
                  detail: 'Settle at the campus gate or pay online by transfer/card.',
                },
                {
                  icon: Scale,
                  title: 'Scale-reconciled tariff',
                  detail: 'Base fee + per-kg weight verified on our intake scale.',
                },
                {
                  icon: KeyRound,
                  title: 'Private 4-digit Release PIN',
                  detail: 'Issued immediately to prevent mix-ups at pickup.',
                },
              ].map((item) => (
                <div
                  key={item.title}
                  className="flex items-start gap-3 rounded-xl border border-white/12 bg-white/6 p-3.5"
                >
                  <item.icon className="mt-0.5 h-4 w-4 flex-shrink-0 text-[#F69373]" />
                  <div>
                    <p className="text-sm font-bold text-white">{item.title}</p>
                    <p className="mt-0.5 text-xs leading-relaxed text-[#B8C5D8]">{item.detail}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-white/12 pt-5 text-xs text-[#B8C5D8]">
            <span className="inline-flex items-center gap-2">
              <CreditCard className="h-3.5 w-3.5 text-[#F69373]" />
              Online transfers, cards &amp; Pay on Delivery active across all listed campuses.
            </span>
            <Link
              href="/track"
              className="inline-flex items-center gap-1.5 font-semibold text-white hover:underline"
            >
              <MapPin className="h-3.5 w-3.5 text-[#F69373]" />
              Have an FRG waybill code? Track or pay balance
            </Link>
          </div>
        </div>
      </section>

      <section className="section-container py-10 lg:py-14">
        <CampusDeliveryForm
          pricing={pricing}
          initialUniversityId={uni}
          initialPaymentMethod={initialPay}
          initialWeightKg={initialKg}
          activeGateway={activeGateway}
        />
      </section>
    </div>
  )
}
