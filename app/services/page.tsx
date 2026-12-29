import Link from 'next/link'
import {
  Package,
  Truck,
  Wrench,
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  GraduationCap,
} from 'lucide-react'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Operations & Services',
  description:
    'Fraogo operates four coordinated Nigerian desks: student campus parcel waybills, domestic & overseas procurement, freight & cargo transport, and vetted vendor supplies.',
}

const services = [
  {
    id: 'campus-delivery',
    code: 'DESK 01',
    icon: GraduationCap,
    title: 'Student Campus Waybills',
    description:
      'Route care boxes from home, interstate motor park waybills, or online vendor orders straight to 14 Nigerian university gates with Pay on Delivery or Instant Online Checkout.',
    whoFor: [
      'University students receiving parcels from parents or online stores',
      'Parents sending dry provisions, books, or gadgets to campus',
      'Students with waybills waiting at GIGM, Peace Mass, Jibowu, or Utako parks',
    ],
    process: [
      'Select your destination university and preview the live per-kg tariff',
      'Choose Pay on Delivery or Instant Online Checkout and get an FRG waybill + 4-digit Release PIN',
      'Fraogo verifies parcel weight on our intake scale and updates your online ledger',
      'Present student ID and your 4-digit Release PIN at the campus gate desk',
    ],
    options: [
      { label: 'Issue Campus Waybill', href: '/campus-delivery' },
      { label: 'Track / Pay Balance', href: '/track' },
    ],
  },
  {
    id: 'procurement',
    code: 'DESK 02',
    icon: Package,
    title: 'Domestic & Overseas Procurement',
    description:
      'Submit item specifications and quantities for Nigerian market sourcing or international supplier purchasing. Fraogo coordinates quotes, documentation, and dispatch.',
    whoFor: [
      'Businesses buying raw materials, equipment, or finished inventory',
      'Individuals sourcing specialized products locally or from abroad',
      'Organizations consolidating multi-item purchase orders',
    ],
    process: [
      'Add item specifications and delivery mode to your procurement cart',
      'Our sourcing desk confirms availability and pricing within 24–48 hours',
      'Fraogo handles supplier settlement, inspection, and import documentation',
      'Receive your goods via hub pickup or direct dispatch',
    ],
    options: [
      { label: 'Nigeria Sourcing', href: '/procurement/nigeria' },
      { label: 'International Sourcing', href: '/procurement/international' },
    ],
  },
  {
    id: 'logistics',
    code: 'DESK 03',
    icon: Truck,
    title: 'Parcel Freight & Cargo Trucks',
    description:
      'Dispatch parcels across Nigerian states or internationally, and book dedicated cargo vehicles for commercial loads and household/office relocations.',
    whoFor: [
      'Businesses and individuals shipping parcels abroad',
      'Companies moving commercial loads between Nigerian cities',
      'Households or offices booking dedicated relocation trucks',
    ],
    process: [
      'Submit parcel weight, pickup origin, and destination details',
      'Our dispatch desk confirms routing, inspection schedule, and tariff',
      'Appropriate freight carrier or dedicated truck is assigned',
      'Follow shipment progress online via your FRG waybill code',
    ],
    options: [
      { label: 'Parcel & Overseas Freight', href: '/logistics/delivery' },
      { label: 'Cargo & Relocation Trucks', href: '/logistics/relocation' },
    ],
  },
  {
    id: 'general-services',
    code: 'DESK 04',
    icon: Wrench,
    title: 'Wholesale Supplies & Vetted Vendors',
    description:
      'Schedule wholesale deliveries of water, beverages, and operational supplies, or hire verified event and project service providers mediated safely by Fraogo.',
    whoFor: [
      'Corporate offices and event planners ordering bulk beverages & supplies',
      'Clients hiring vetted catering, event space, or protocol vendors',
      'Verified Nigerian service providers joining the Fraogo vendor network',
    ],
    process: [
      'Select bulk supply quantities or browse verified vendor portfolios',
      'Submit your target delivery or event date',
      'Fraogo confirms availability and mediates payment safely',
      'Supplies arrive on schedule or vendor service is fulfilled',
    ],
    options: [
      { label: 'Verified Vendor Directory', href: '/general-service/rental' },
      { label: 'Wholesale Supply Order', href: '/general-service/supply' },
    ],
  },
]

export default function ServicesPage() {
  return (
    <div className="min-h-screen bg-[#F5F2EA]">
      <div className="page-header">
        <div className="section-container">
          <h1 className="font-display text-4xl font-extrabold leading-tight text-[#F5F2EA] lg:text-5xl">
            Operations &amp; Service Desks
          </h1>
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-[#C1CDDF]">
            Campus parcel waybills, local and overseas procurement, freight coordination, and
            wholesale supply operations managed under one accountable desk.
          </p>
        </div>
      </div>

      {services.map((svc, i) => (
        <section
          key={svc.id}
          id={svc.id}
          className={`section-padding border-b border-[#DCD4C4] ${
            i % 2 === 0 ? 'bg-[#F5F2EA]' : 'bg-white'
          }`}
        >
          <div className="section-container">
            <div className="grid items-start gap-12 lg:grid-cols-2 lg:gap-14">
              <div className={i % 2 !== 0 ? 'lg:order-2' : ''}>
                <div className="mb-5 flex items-center gap-3.5">
                  <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl bg-[#0C1829] text-[#F5F2EA]">
                    <svc.icon className="h-6 w-6 text-[#F69373]" />
                  </div>
                  <div>
                    <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#667085]">
                      {svc.code}
                    </span>
                    <h2 className="font-display text-2xl font-bold text-[#0C1829] lg:text-3xl">
                      {svc.title}
                    </h2>
                  </div>
                </div>

                <p className="mb-6 text-sm leading-relaxed text-[#475467]">{svc.description}</p>

                <div className="mb-6">
                  <h3 className="mb-3 font-mono text-xs font-semibold uppercase tracking-wider text-[#5C6675]">
                    Who this serves
                  </h3>
                  <ul className="space-y-2">
                    {svc.whoFor.map((item) => (
                      <li key={item} className="flex items-start gap-2.5 text-sm text-[#1D2B3F]">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 flex-shrink-0 text-[#C23B11]" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex flex-col gap-3 sm:flex-row">
                  {svc.options.map((opt, idx) => (
                    <Link
                      key={opt.href}
                      href={opt.href}
                      className={
                        idx === 0
                          ? 'btn-primary flex-1 justify-center py-3 text-sm'
                          : 'btn-outline flex-1 justify-center py-3 text-sm'
                      }
                    >
                      {opt.label} <ArrowRight className="h-4 w-4" />
                    </Link>
                  ))}
                </div>
              </div>

              <div className={`waybill-sheet p-7 ${i % 2 !== 0 ? 'lg:order-1' : ''}`}>
                <h3 className="mb-5 font-display text-base font-bold text-[#0C1829]">
                  Operational workflow
                </h3>
                <ol className="space-y-4">
                  {svc.process.map((step, j) => (
                    <li key={j} className="flex items-start gap-4">
                      <span className="mt-0.5 flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full bg-[#0C1829] font-mono text-xs font-bold text-[#F5F2EA] tabular-nums">
                        {j + 1}
                      </span>
                      <p className="pt-0.5 text-sm leading-relaxed text-[#475467]">{step}</p>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </div>
        </section>
      ))}

      <section className="bg-[#0C1829] py-20 text-[#F5F2EA]">
        <div className="section-container text-center">
          <h2 className="font-display text-3xl font-bold text-white lg:text-4xl">
            Not sure which desk handles your request?
          </h2>
          <p className="mx-auto mt-3 mb-8 max-w-md text-sm text-[#BCC8DA]">
            Send a note to <span className="font-mono text-white">hello@fraogo.com</span> or use our
            contact form and we will route your inquiry directly.
          </p>
          <Link href="/contact" className="btn-primary px-8 py-4 text-sm">
            Talk to Operations Desk <ChevronRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </div>
  )
}
