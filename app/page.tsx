import Link from 'next/link'
import {
  ArrowRight, Package, Truck, BriefcaseBusiness, ShieldCheck,
  Globe2, ClipboardList, MapPin, Search, CheckCircle2,
} from 'lucide-react'
import type { Metadata } from 'next'
import { company } from '@/content'

export const metadata: Metadata = {
  title: `${company.name} — Procurement, Logistics & Business Services`,
  description:
    'Source products, coordinate freight and access business services through one point of contact with Fraogo.',
}

const services = [
  {
    number: '01',
    icon: Package,
    title: 'Procurement',
    intro: 'Find and source what your business needs.',
    body: 'From local purchases in Nigeria to international sourcing, submit your requirements and let Fraogo coordinate the process.',
    links: [
      { label: 'Procurement in Nigeria', href: '/procurement/nigeria' },
      { label: 'International procurement', href: '/procurement/international' },
    ],
    image: 'https://images.pexels.com/photos/4483610/pexels-photo-4483610.jpeg?auto=compress&cs=tinysrgb&w=1200',
    imageAlt: 'Packages being prepared for dispatch',
  },
  {
    number: '02',
    icon: Truck,
    title: 'Logistics',
    intro: 'Move goods from one place to another.',
    body: 'Arrange freight, delivery and relocation support with a single request instead of coordinating every detail alone.',
    links: [
      { label: 'Delivery and freight', href: '/logistics/delivery' },
      { label: 'Relocation and transport', href: '/logistics/relocation' },
    ],
    image: 'https://images.pexels.com/photos/6169056/pexels-photo-6169056.jpeg?auto=compress&cs=tinysrgb&w=1200',
    imageAlt: 'Freight truck on a road',
  },
  {
    number: '03',
    icon: BriefcaseBusiness,
    title: 'Business services',
    intro: 'Get access to supplies and service providers.',
    body: 'Explore vendor options for event-related needs or submit a request for bulk supplies.',
    links: [
      { label: 'Find and hire vendors', href: '/general-service/rental' },
      { label: 'Request bulk supplies', href: '/general-service/supply' },
    ],
    image: 'https://images.pexels.com/photos/3184465/pexels-photo-3184465.jpeg?auto=compress&cs=tinysrgb&w=1200',
    imageAlt: 'Business team coordinating a project',
  },
]

const steps = [
  {
    number: '01',
    title: 'Tell us what you need',
    text: 'Choose a service and submit the details of your request.',
  },
  {
    number: '02',
    title: 'We review the request',
    text: 'Fraogo reviews the information and follows up about the requirements.',
  },
  {
    number: '03',
    title: 'Agree on the next steps',
    text: 'Once the scope and details are clear, the request can move forward.',
  },
]

const capabilities = [
  {
    icon: Globe2,
    title: 'Local and international',
    text: 'Procurement options for needs within Nigeria and from overseas markets.',
  },
  {
    icon: ClipboardList,
    title: 'Several services, one starting point',
    text: 'Submit procurement, logistics, supply or vendor requests through the Fraogo platform.',
  },
  {
    icon: Search,
    title: 'Order visibility',
    text: 'Use the tracking page to check the status of an order with its reference number.',
  },
]

export default function HomePage() {
  return (
    <main className="bg-white text-[#13233D]">
      {/* HERO */}
      <section className="relative overflow-hidden bg-[#F5F7FA]">
        <div className="section-container grid min-h-[660px] items-center gap-12 py-24 lg:grid-cols-[0.94fr_1.06fr] lg:py-28">
          <div className="relative z-10 max-w-2xl">
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-[#DCE4F0] bg-white px-4 py-2 text-[11px] font-bold uppercase tracking-[0.16em] text-[#31558C]">
              <span className="h-2 w-2 rounded-full bg-[#2857B8]" />
              Procurement · Logistics · Business services
            </div>
            <h1 className="text-[2.8rem] font-semibold leading-[1.08] tracking-[-0.055em] text-[#10213C] sm:text-6xl lg:text-[4.35rem]">
              Get what you need.
              <span className="mt-2 block text-[#2857B8]">Get it where it needs to be.</span>
            </h1>
            <p className="mt-7 max-w-xl text-base leading-8 text-[#5C6A7E] sm:text-lg">
              From sourcing products to moving goods and arranging business services, Fraogo gives you one place to start and one team to coordinate the details.
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Link href="/procurement/nigeria" className="inline-flex min-h-14 items-center justify-center gap-3 rounded-lg bg-[#1747A6] px-7 py-4 text-sm font-semibold text-white shadow-lg shadow-blue-900/15 transition hover:-translate-y-0.5 hover:bg-[#103B91]">
                Make a request <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/services" className="inline-flex min-h-14 items-center justify-center gap-2 rounded-lg border border-[#C9D3E1] bg-white px-7 py-4 text-sm font-semibold text-[#1B3152] transition hover:border-[#1747A6] hover:text-[#1747A6]">
                Explore services
              </Link>
            </div>
            <div className="mt-9 flex flex-wrap gap-x-6 gap-y-3 text-xs font-medium text-[#6D7B8E]">
              <span className="inline-flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-[#2857B8]" /> Multiple service categories</span>
              <span className="inline-flex items-center gap-2"><Globe2 className="h-4 w-4 text-[#2857B8]" /> Nigeria and international sourcing</span>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-[680px] lg:ml-auto">
            <div className="absolute -right-5 -top-5 h-32 w-32 border-r border-t border-[#B8C9E2]" />
            <div className="relative h-[390px] overflow-hidden rounded-[1.4rem] bg-[#DCE5EF] shadow-[0_28px_70px_rgba(21,45,82,0.16)] sm:h-[500px]">
              <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: "url('https://images.pexels.com/photos/6169056/pexels-photo-6169056.jpeg?auto=compress&cs=tinysrgb&w=1800')" }} />
              <div className="absolute inset-0 bg-gradient-to-t from-[#071B35]/75 via-transparent to-[#071B35]/5" />
              <div className="absolute bottom-7 left-7 right-7 text-white sm:bottom-9 sm:left-9">
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/75">One place to get things moving</p>
                <p className="mt-2 max-w-sm text-2xl font-semibold leading-tight tracking-tight sm:text-3xl">Source. Coordinate. Move forward.</p>
              </div>
            </div>
            <div className="absolute -bottom-6 left-5 flex items-center gap-3 rounded-xl border border-[#E4EAF2] bg-white px-5 py-4 shadow-xl sm:left-[-2rem]">
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#EDF3FF] text-[#2857B8]"><Package className="h-5 w-5" /></span>
              <div><p className="text-xs font-semibold text-[#172B49]">Need something sourced?</p><p className="mt-1 text-[11px] text-[#78869A]">Start with a request</p></div>
            </div>
          </div>
        </div>
      </section>

      {/* SERVICES */}
      <section id="services" className="section-padding bg-white">
        <div className="section-container">
          <div className="mb-12 grid gap-5 lg:grid-cols-[0.8fr_1.2fr] lg:items-end">
            <div>
              <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.18em] text-[#2857B8]">What Fraogo does</p>
              <h2 className="max-w-lg text-3xl font-semibold leading-tight tracking-[-0.04em] text-[#10213C] sm:text-4xl">Practical support for the work that moves business.</h2>
            </div>
            <p className="max-w-xl text-sm leading-7 text-[#68778B] lg:justify-self-end">
              Different needs call for different solutions. Choose the service that fits your request and follow the relevant path.
            </p>
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            {services.map((service) => (
              <article key={service.number} className="group overflow-hidden rounded-2xl border border-[#E6EBF2] bg-white transition duration-300 hover:-translate-y-1 hover:shadow-[0_20px_55px_rgba(16,40,78,0.10)]">
                <div className="relative h-52 overflow-hidden bg-[#E8EDF4]">
                  <div className="absolute inset-0 bg-cover bg-center transition duration-700 group-hover:scale-105" style={{ backgroundImage: `url('${service.image}')` }} />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0B1D36]/50 to-transparent" />
                  <span className="absolute left-5 top-5 rounded-md bg-white/95 px-3 py-1.5 text-[10px] font-bold tracking-[0.14em] text-[#23477F]">{service.number}</span>
                </div>
                <div className="p-7">
                  <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-[#EEF3FC] text-[#2857B8]"><service.icon className="h-5 w-5" /></div>
                  <h3 className="text-2xl font-semibold tracking-tight text-[#142744]">{service.title}</h3>
                  <p className="mt-2 text-sm font-semibold text-[#36577F]">{service.intro}</p>
                  <p className="mt-3 min-h-[72px] text-sm leading-6 text-[#718096]">{service.body}</p>
                  <div className="mt-6 border-t border-[#E9EEF4] pt-4">
                    {service.links.map((link) => (
                      <Link key={link.href} href={link.href} className="flex items-center justify-between border-b border-[#F0F3F7] py-3 text-sm font-semibold text-[#2857B8] transition hover:pl-1">
                        {link.label}<ArrowRight className="h-4 w-4" />
                      </Link>
                    ))}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* PROCESS */}
      <section className="section-padding bg-[#102440] text-white">
        <div className="section-container">
          <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
            <div>
              <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.18em] text-[#9CB9EA]">A clear starting point</p>
              <h2 className="max-w-md text-3xl font-semibold leading-tight tracking-[-0.04em] sm:text-4xl">From request to next steps.</h2>
              <p className="mt-5 max-w-sm text-sm leading-7 text-white/65">You tell us what you are trying to get done. We review the details and follow up so the work can be properly scoped.</p>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              {steps.map((step) => (
                <div key={step.number} className="border-t border-white/20 pt-5">
                  <p className="text-sm font-semibold tracking-[0.12em] text-[#9CB9EA]">{step.number}</p>
                  <h3 className="mt-7 text-lg font-semibold text-white">{step.title}</h3>
                  <p className="mt-3 text-sm leading-6 text-white/60">{step.text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CAPABILITIES */}
      <section className="section-padding bg-[#F5F7FA]">
        <div className="section-container">
          <div className="mb-12 max-w-2xl">
            <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.18em] text-[#2857B8]">Why use Fraogo</p>
            <h2 className="text-3xl font-semibold leading-tight tracking-[-0.04em] text-[#10213C] sm:text-4xl">Less fragmentation. A clearer way to get things done.</h2>
            <p className="mt-4 text-sm leading-7 text-[#68778B]">Fraogo brings several practical services together, so you have a clear place to submit a request and follow up.</p>
          </div>
          <div className="grid gap-8 md:grid-cols-3">
            {capabilities.map((item) => (
              <div key={item.title} className="border-t border-[#CBD5E2] pt-6">
                <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-xl bg-white text-[#2857B8] shadow-sm"><item.icon className="h-5 w-5" /></div>
                <h3 className="text-lg font-semibold text-[#142744]">{item.title}</h3>
                <p className="mt-3 text-sm leading-7 text-[#718096]">{item.text}</p>
              </div>
            ))}
          </div>
          <div className="mt-14 grid overflow-hidden rounded-2xl bg-white shadow-sm md:grid-cols-[1.1fr_0.9fr]">
            <div className="p-8 sm:p-11">
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#2857B8]">Already placed an order?</p>
              <h3 className="mt-3 text-2xl font-semibold tracking-tight text-[#10213C] sm:text-3xl">Check your order status.</h3>
              <p className="mt-4 max-w-md text-sm leading-7 text-[#718096]">Use your reference number to open the tracking page and view the latest status available for your order.</p>
              <Link href="/track" className="mt-7 inline-flex items-center gap-2 text-sm font-semibold text-[#2857B8] hover:gap-3">
                Go to order tracking <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="relative min-h-[230px] bg-[#DCE5F0]">
              <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: "url('https://images.pexels.com/photos/1427541/pexels-photo-1427541.jpeg?auto=compress&cs=tinysrgb&w=1200')" }} />
              <div className="absolute inset-0 bg-[#102440]/15" />
            </div>
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="relative overflow-hidden bg-[#1747A6] py-20 sm:py-24">
        <div className="absolute -right-24 -top-32 h-96 w-96 rounded-full border border-white/10" />
        <div className="absolute -right-8 -top-16 h-64 w-64 rounded-full border border-white/10" />
        <div className="section-container relative z-10 flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.18em] text-white/65">Start with a request</p>
            <h2 className="text-3xl font-semibold leading-tight tracking-[-0.04em] text-white sm:text-5xl">What do you need help getting done?</h2>
            <p className="mt-5 max-w-xl text-sm leading-7 text-white/75">Choose a service and send Fraogo the details. The team can follow up to understand what you need.</p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link href="/services" className="inline-flex min-h-14 items-center justify-center gap-2 rounded-lg bg-white px-7 py-4 text-sm font-semibold text-[#1747A6] transition hover:-translate-y-0.5 hover:bg-[#EEF3FC]">View services <ArrowRight className="h-4 w-4" /></Link>
            <Link href="/contact" className="inline-flex min-h-14 items-center justify-center rounded-lg border border-white/35 px-7 py-4 text-sm font-semibold text-white transition hover:bg-white/10">Contact Fraogo</Link>
          </div>
        </div>
      </section>
    </main>
  )
}
