import Link from 'next/link'
import {
  ArrowRight,
  BriefcaseBusiness,
  CreditCard,
  GraduationCap,
  KeyRound,
  MapPin,
  Package,
  Scale,
  ShieldCheck,
  Truck,
  Wallet,
} from 'lucide-react'
import type { Metadata } from 'next'
import { company } from '@/content'
import {
  CAMPUS_UNIVERSITIES,
  formatNaira,
  resolveUniversityRates,
} from '@/content/campus'
import { getCampusPricingConfig } from '@/app/actions/campusDelivery'
import HomepageCampusCalculator from '@/components/campus/HomepageCampusCalculator'

export const metadata: Metadata = {
  title: `${company.name} — Campus Parcel Waybills, Procurement & Freight`,
  description:
    'Send student packages to Nigerian university campuses with Pay on Delivery or Instant Online Checkout, source products locally or abroad, and track every waybill live.',
}

export const dynamic = 'force-dynamic'

const commercialDesks = [
  {
    code: 'DESK-A',
    icon: Package,
    title: 'Domestic & Overseas Procurement',
    summary:
      'Submit item specifications for Nigerian supplier sourcing or international purchasing. Fraogo handles vendor verification, customs paperwork, and final dispatch.',
    links: [
      { label: 'Source in Nigeria', href: '/procurement/nigeria' },
      { label: 'Import from abroad', href: '/procurement/international' },
    ],
  },
  {
    code: 'DESK-B',
    icon: Truck,
    title: 'Inter-State & International Freight',
    summary:
      'Dispatch business parcels across Nigerian cities, coordinate overseas outbound shipments, or book dedicated trucks for commercial loads and relocations.',
    links: [
      { label: 'Parcel & overseas freight', href: '/logistics/delivery' },
      { label: 'Cargo & relocation trucks', href: '/logistics/relocation' },
    ],
  },
  {
    code: 'DESK-C',
    icon: BriefcaseBusiness,
    title: 'Wholesale Supplies & Vetted Vendors',
    summary:
      'Schedule bulk deliveries of water, drinks, and operational supplies, or book vetted event and project vendors through Fraogo-mediated agreements.',
    links: [
      { label: 'Wholesale supply order', href: '/general-service/supply' },
      { label: 'Verified vendor directory', href: '/general-service/rental' },
    ],
  },
]

export default async function HomePage() {
  const pricing = await getCampusPricingConfig()
  const activeCampuses = CAMPUS_UNIVERSITIES.map((u) => ({
    ...u,
    resolved: resolveUniversityRates(u, pricing),
  })).filter((u) => u.resolved.active)

  return (
    <div className="bg-[#F5F2EA] text-[#0C1829]">
      {/* ── HERO: EDITORIAL DISPATCH HOUSE + LIVE WAYBILL TICKET ── */}
      <section className="border-b border-[#DCD4C4] pt-28 pb-16 lg:pt-34 lg:pb-24">
        <div className="section-container grid items-center gap-12 lg:grid-cols-[1.12fr_0.88fr]">
          <div className="max-w-2xl">
            <h1 className="font-display text-[2.6rem] font-extrabold leading-[1.05] tracking-[-0.04em] text-[#0C1829] sm:text-6xl lg:text-[4.1rem]">
              Move campus parcels and commercial cargo without guesswork.
            </h1>
            <p className="mt-6 max-w-xl text-base leading-7 text-[#425063] sm:text-lg">
              Deliver home care boxes, motor park waybills, and online orders directly to Nigerian
              university gates — with scale-verified weight tariffs, Pay on Delivery, or instant
              online checkout.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="/campus-delivery" className="btn-primary min-h-13 px-7 py-3.5 text-sm">
                <GraduationCap className="h-4 w-4" />
                Book student campus delivery
              </Link>
              <Link href="/services" className="btn-outline min-h-13 px-6 py-3.5 text-sm">
                Explore procurement &amp; freight
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="mt-10 grid grid-cols-2 gap-4 border-t border-[#DAD2C2] pt-6 sm:grid-cols-3">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-wider text-[#5C6675]">
                  Settlement
                </p>
                <p className="mt-1 text-sm font-bold text-[#0C1829]">
                  Pay on Delivery or Online
                </p>
              </div>
              <div>
                <p className="font-mono text-[11px] uppercase tracking-wider text-[#5C6675]">
                  Gate Security
                </p>
                <p className="mt-1 text-sm font-bold text-[#0C1829]">
                  4-Digit Release PIN + ID
                </p>
              </div>
              <div className="col-span-2 sm:col-span-1">
                <p className="font-mono text-[11px] uppercase tracking-wider text-[#5C6675]">
                  Entity Status
                </p>
                <p className="mt-1 inline-flex items-center gap-1.5 text-sm font-bold text-[#0D6E4F]">
                  <ShieldCheck className="h-4 w-4" />
                  CAC Verified Business
                </p>
              </div>
            </div>
          </div>

          <div>
            <HomepageCampusCalculator pricing={pricing} />
          </div>
        </div>
      </section>

      {/* ── DARK MARITIME WAYBILL LOOKUP & BALANCE SETTLEMENT BAR ── */}
      <section className="bg-[#0C1829] py-7 text-[#F5F2EA]">
        <div className="section-container">
          <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
            <div className="flex items-start gap-3.5">
              <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-white/10 text-[#F69373]">
                <MapPin className="h-5 w-5" />
              </span>
              <div>
                <h2 className="font-display text-lg font-bold text-white">
                  Track a waybill or pay a parcel balance online
                </h2>
                <p className="mt-0.5 text-xs text-[#B6C3D6]">
                  Parents and students can inspect live scale weights and pay open COD balances from
                  anywhere.
                </p>
              </div>
            </div>

            <form
              action="/track"
              method="get"
              className="flex w-full flex-col gap-2.5 sm:flex-row lg:w-auto lg:min-w-[440px]"
            >
              <input
                type="text"
                name="ref"
                placeholder="Waybill code — e.g. FRG-9BD2JU9Q"
                aria-label="Waybill tracking code"
                className="flex-1 rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 font-mono text-sm text-white placeholder:text-[#98A7BD] focus:border-[#F69373] focus:outline-none"
                required
              />
              <button type="submit" className="btn-primary whitespace-nowrap px-6 py-2.5 text-sm">
                Open waybill
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* ── CAMPUS CORRIDOR TIMETABLE ── */}
      <section className="section-padding border-b border-[#DCD4C4] bg-[#F5F2EA]">
        <div className="section-container">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <h2 className="font-display text-3xl font-bold text-[#0C1829] sm:text-4xl">
                Active university dispatch timetable
              </h2>
              <p className="mt-3 text-base leading-7 text-[#475467]">
                Fixed weekly runs into {activeCampuses.length} Nigerian federal and private campuses.
                Select any campus row to prefill your waybill.
              </p>
            </div>
            <Link
              href="/campus-delivery"
              className="inline-flex items-center gap-2 text-sm font-bold text-[#C23B11] hover:underline"
            >
              View all {activeCampuses.length} campuses
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="waybill-sheet mt-9 overflow-hidden">
            <div className="hidden border-b border-[#E5DEC9] bg-[#FAF8F3] px-6 py-3 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#5C6675] lg:grid lg:grid-cols-[0.9fr_1.4fr_1.6fr_0.9fr_0.8fr_0.5fr]">
              <span>Campus</span>
              <span>Institution</span>
              <span>Gate Collection Desk</span>
              <span>Batch Days</span>
              <span>Per-kg Rate</span>
              <span className="text-right">Action</span>
            </div>

            <div className="divide-y divide-[#ECE6DA]">
              {activeCampuses.slice(0, 10).map((uni) => (
                <Link
                  key={uni.id}
                  href={`/campus-delivery?uni=${encodeURIComponent(uni.id)}`}
                  className="group grid items-center gap-2 px-5 py-4 transition hover:bg-[#FAF7F0] sm:px-6 lg:grid-cols-[0.9fr_1.4fr_1.6fr_0.9fr_0.8fr_0.5fr]"
                >
                  <div className="flex items-center justify-between lg:block">
                    <span className="font-display text-base font-bold text-[#0C1829] group-hover:text-[#C23B11]">
                      {uni.shortName}
                    </span>
                    <span className="font-mono text-xs font-semibold text-[#C23B11] lg:hidden">
                      {formatNaira(uni.resolved.ratePerKg)}/kg
                    </span>
                  </div>

                  <div className="text-sm font-medium text-[#2A384C]">
                    {uni.name}{' '}
                    <span className="text-xs text-[#667085]">({uni.state})</span>
                  </div>

                  <div className="text-xs text-[#526073]">{uni.dropoffPoint}</div>

                  <div>
                    <span className="inline-block rounded bg-[#EFEAE0] px-2.5 py-1 font-mono text-xs font-semibold text-[#0C1829]">
                      {uni.dispatchDays}
                    </span>
                  </div>

                  <div className="hidden font-mono text-xs font-bold text-[#0C1829] tabular-nums lg:block">
                    {formatNaira(uni.resolved.baseFee)} + {formatNaira(uni.resolved.ratePerKg)}/kg
                  </div>

                  <div className="hidden justify-end lg:flex">
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-[#C23B11] group-hover:translate-x-0.5 transition-transform">
                      Book <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── SYSTEM ARCHITECTURE: HOW TRUST, WEIGHTS & PAYMENTS WORK ── */}
      <section className="section-padding border-b border-[#DCD4C4] bg-white">
        <div className="section-container">
          <div className="max-w-2xl">
            <h2 className="font-display text-3xl font-bold text-[#0C1829] sm:text-4xl">
              Every parcel handoff accounted for
            </h2>
            <p className="mt-3 text-base leading-7 text-[#475467]">
              Campus logistics breaks down when weights are guessed, bank alerts are faked, or crowds
              gather at the school gate. Fraogo runs every parcel on a clear 4-part system.
            </p>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: Wallet,
                title: 'Pay on Delivery',
                body: 'First time using Fraogo? Log your waybill for ₦0 upfront and settle only when your parcel is verified or arrives at the campus gate.',
              },
              {
                icon: CreditCard,
                title: 'Instant Online Checkout',
                body: 'Parents in Lagos or Abuja can pay remotely by bank transfer or card at booking — or tap Pay Balance directly on the tracking link.',
              },
              {
                icon: Scale,
                title: 'Scale-Verified Ledger',
                body: 'Every parcel is weighed at intake. If actual kg differs from declared weight, your waybill ledger shows the exact reconciled balance.',
              },
              {
                icon: KeyRound,
                title: '4-Digit Release PIN',
                body: 'Every booking issues a private 4-digit Release PIN sent only to the student, preventing mix-ups at busy university gates.',
              },
            ].map((item) => (
              <div
                key={item.title}
                className="rounded-2xl border border-[#E2DACB] bg-[#FAF8F3] p-6"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0C1829] text-[#F5F2EA]">
                  <item.icon className="h-5 w-5" />
                </span>
                <h3 className="mt-5 font-display text-lg font-bold text-[#0C1829]">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-6 text-[#475467]">{item.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── COMMERCIAL OPERATIONS DESK (PROCUREMENT, FREIGHT, SUPPLIES) ── */}
      <section id="services" className="section-padding bg-[#F5F2EA]">
        <div className="section-container grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <h2 className="font-display text-3xl font-bold leading-tight text-[#0C1829] sm:text-4xl">
              Commercial sourcing, freight, and supply desks
            </h2>
            <p className="mt-4 text-sm leading-7 text-[#475467]">
              Beyond university corridors, Fraogo operates dedicated desks for Nigerian businesses
              purchasing inventory, moving inter-state cargo, or ordering bulk supplies.
            </p>
            <Link
              href="/services"
              className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-[#C23B11] hover:underline"
            >
              Compare all operations desks
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="waybill-sheet divide-y divide-[#E6DFD1] overflow-hidden">
            {commercialDesks.map((desk) => (
              <div key={desk.code} className="p-6 sm:p-8">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                  <div className="flex items-center gap-3 sm:pt-0.5">
                    <span className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl bg-[#F5F2EA] text-[#0C1829] border border-[#DDD5C5]">
                      <desk.icon className="h-5 w-5 text-[#C23B11]" />
                    </span>
                  </div>
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="font-display text-xl font-bold text-[#0C1829]">
                        {desk.title}
                      </h3>
                      <span className="font-mono text-[11px] font-semibold text-[#667085]">
                        {desk.code}
                      </span>
                    </div>
                    <p className="mt-2 text-sm leading-6 text-[#475467]">{desk.summary}</p>
                    <div className="mt-4 flex flex-wrap gap-2.5">
                      {desk.links.map((link) => (
                        <Link
                          key={link.href}
                          href={link.href}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-[#D8D0C0] bg-[#FAF8F3] px-3.5 py-2 text-xs font-semibold text-[#0C1829] transition hover:border-[#0C1829] hover:bg-white"
                        >
                          {link.label}
                          <ArrowRight className="h-3.5 w-3.5 text-[#C23B11]" />
                        </Link>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CLOSING DISPATCH CALLOUT ── */}
      <section className="pb-20 pt-4">
        <div className="section-container">
          <div className="flex flex-col justify-between gap-8 rounded-2xl bg-[#0C1829] p-8 text-[#F5F2EA] sm:p-12 lg:flex-row lg:items-center">
            <div className="max-w-xl">
              <h2 className="font-display text-2xl font-bold text-white sm:text-4xl">
                Ready to dispatch a student box or business order?
              </h2>
              <p className="mt-3 text-sm leading-7 text-[#BCC8DA]">
                Issue a campus waybill in two minutes or email our operations desk at{' '}
                <a
                  href="mailto:hello@fraogo.com"
                  className="font-semibold text-white underline underline-offset-4"
                >
                  hello@fraogo.com
                </a>
                .
              </p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Link href="/campus-delivery" className="btn-primary px-6 py-3.5 text-sm">
                Book campus waybill
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/contact"
                className="inline-flex items-center justify-center rounded-xl border border-white/25 px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                Contact operations desk
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
