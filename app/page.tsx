import Link from 'next/link'
import {
  ArrowRight, Package, Truck, Wrench, ShieldCheck, Globe, Clock,
  Star, CheckCircle2, MapPin, ChevronRight,
} from 'lucide-react'
import type { Metadata } from 'next'
import { company } from '@/content'

export const metadata: Metadata = {
  title: `${company.name} — Procurement, Logistics & General Services`,
  description: company.heroSubtext,
}

const services = [
  {
    icon: Package,
    title: 'Procurement',
    tagline: 'Local & International Sourcing',
    description:
      'Tell us what you need — from any market in Nigeria or anywhere in the world. We source it, handle the paperwork, and deliver it to you.',
    links: [
      { label: 'Nigeria Orders',       href: '/procurement/nigeria' },
      { label: 'International Orders', href: '/procurement/international' },
    ],
    accent: '#1B4AD4',
    bg:     'from-[#0E2A82] to-[#1B4AD4]',
  },
  {
    icon: Truck,
    title: 'Logistics',
    tagline: 'Freight & Transport',
    description:
      'Need to ship something internationally or move cargo across Nigeria? We coordinate the right transport solution for your goods.',
    links: [
      { label: 'Send Abroad',     href: '/logistics/delivery' },
      { label: 'Local Transport', href: '/logistics/relocation' },
    ],
    accent: '#0E2A82',
    bg:     'from-[#0a2060] to-[#0E2A82]',
  },
  {
    icon: Wrench,
    title: 'General Services',
    tagline: 'Vendors & Supplies',
    description:
      'Browse verified vendors for events, or order bulk supplies. From event spaces to catering — find trusted professionals here.',
    links: [
      { label: 'Browse & Hire Vendors', href: '/general-service/rental' },
      { label: 'Supply Orders',         href: '/general-service/supply' },
    ],
    accent: '#2A5EE8',
    bg:     'from-[#1B4AD4] to-[#2A5EE8]',
  },
]

const whyFraogo = [
  {
    icon: ShieldCheck,
    title: 'Trusted & Accountable',
    desc: 'Every order is tracked and followed through. We take ownership of every request from placement to delivery.',
  },
  {
    icon: Globe,
    title: 'Local & Global Reach',
    desc: 'Whether ordering within Nigeria or importing from overseas, Fraogo has the connections to make it happen.',
  },
  {
    icon: Clock,
    title: 'Fast Response',
    desc: 'Our team responds to every inquiry within 24–48 hours to confirm details and kick-start your request.',
  },
  {
    icon: Star,
    title: 'Verified Vendors',
    desc: 'Every vendor on our platform is registered and email-verified. You deal with professionals only.',
  },
]

const steps = [
  { step: '01', title: 'Submit Your Request',  desc: 'Fill out the form for your order, shipment, or vendor hire. No upfront payment required.' },
  { step: '02', title: 'We Confirm Details',   desc: 'Our team reviews your request and contacts you within 24–48 hours.' },
  { step: '03', title: 'We Execute',           desc: 'We handle procurement, logistics coordination, or vendor connection on your behalf.' },
  { step: '04', title: 'Delivered to You',     desc: 'Your order arrives. We follow up to make sure you are satisfied.' },
]

export default function HomePage() {
  return (
    <>
      {/* ─── HERO ────────────────────────────────────────────────────────────── */}
      <section className="relative isolate min-h-[720px] overflow-hidden bg-[#07162E] lg:min-h-[780px]">
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-cover bg-[center_52%]"
          style={{
            backgroundImage: "url('https://images.pexels.com/photos/24244234/pexels-photo-24244234/free-photo-of-aerial-view-of-containers-and-machinery-in-a-port.jpeg?auto=compress&cs=tinysrgb&w=2400')",
          }}
        />
        <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(90deg,rgba(4,15,35,0.96)_0%,rgba(5,21,49,0.88)_42%,rgba(5,20,45,0.54)_100%)]" />
        <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-[#06152D]/80 via-transparent to-[#06152D]/30" />
        <div aria-hidden="true" className="absolute -right-32 top-20 h-[34rem] w-[34rem] rounded-full border border-white/10" />
        <div aria-hidden="true" className="absolute -right-16 top-36 h-[27rem] w-[27rem] rounded-full border border-white/10" />

        <div className="section-container relative z-10 grid min-h-[720px] items-center gap-14 pt-28 pb-28 lg:min-h-[780px] lg:grid-cols-[1.08fr_.92fr] lg:gap-16">
          <div className="max-w-2xl">
            <div className="mb-7 inline-flex items-center gap-2.5 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-[11px] font-bold uppercase tracking-[0.18em] text-white/85 backdrop-blur-md">
              <span className="h-2 w-2 rounded-full bg-[#8DB5FF] shadow-[0_0_12px_#8DB5FF]" />
              Procurement · Logistics · Business Services
            </div>

            <h1 className="max-w-[760px] text-[2.85rem] font-extrabold leading-[1.06] tracking-[-0.045em] text-white sm:text-6xl lg:text-[4.65rem]">
              Source what you need.
              <span className="mt-2 block text-[#9FC0FF]">Move it where it matters.</span>
            </h1>

            <p className="mt-7 max-w-xl text-base leading-8 text-white/75 sm:text-lg">
              From local and international sourcing to freight coordination, bulk supplies and vendor services, Fraogo helps you get things moving — without managing every detail alone.
            </p>

            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/procurement/nigeria"
                className="inline-flex min-h-14 items-center justify-center gap-3 rounded-xl bg-white px-7 py-4 text-sm font-bold text-[#102D70] shadow-[0_12px_35px_rgba(0,0,0,0.22)] transition duration-200 hover:-translate-y-0.5 hover:bg-[#EAF1FF]"
              >
                Start a Request
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/services"
                className="inline-flex min-h-14 items-center justify-center gap-2 rounded-xl border border-white/30 bg-white/8 px-7 py-4 text-sm font-bold text-white backdrop-blur-sm transition duration-200 hover:bg-white/15"
              >
                Explore Our Services
              </Link>
            </div>

            <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-3 text-xs font-medium text-white/65">
              <span className="inline-flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-[#9FC0FF]" /> One point of contact</span>
              <span className="inline-flex items-center gap-2"><Globe className="h-4 w-4 text-[#9FC0FF]" /> Local and international reach</span>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-[460px] lg:ml-auto">
            <div className="absolute -inset-5 rounded-[2rem] bg-blue-400/15 blur-3xl" />
            <div className="relative overflow-hidden rounded-[1.65rem] border border-white/20 bg-[#071A38]/75 p-6 shadow-[0_30px_100px_rgba(0,0,0,0.35)] backdrop-blur-xl sm:p-8">
              <div className="flex items-start justify-between gap-4 border-b border-white/12 pb-6">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#9FC0FF]">The Fraogo approach</p>
                  <h2 className="mt-2 text-2xl font-bold tracking-tight text-white">More done.<br />Less back and forth.</h2>
                </div>
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-white/10">
                  <Globe className="h-5 w-5 text-[#A9C5FF]" />
                </div>
              </div>

              <div className="space-y-2 py-5">
                <div className="flex items-center gap-4 rounded-xl bg-white/[0.07] p-4">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#2755B8]/35 text-[#B7CEFF]"><Package className="h-5 w-5" /></span>
                  <div><p className="text-sm font-semibold text-white">Procurement</p><p className="mt-1 text-xs leading-relaxed text-white/55">Find and source products locally or internationally.</p></div>
                  <ArrowRight className="ml-auto h-4 w-4 shrink-0 text-white/45" />
                </div>
                <div className="flex items-center gap-4 rounded-xl bg-white/[0.07] p-4">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#2755B8]/35 text-[#B7CEFF]"><Truck className="h-5 w-5" /></span>
                  <div><p className="text-sm font-semibold text-white">Logistics</p><p className="mt-1 text-xs leading-relaxed text-white/55">Coordinate freight, delivery and relocation.</p></div>
                  <ArrowRight className="ml-auto h-4 w-4 shrink-0 text-white/45" />
                </div>
                <div className="flex items-center gap-4 rounded-xl bg-white/[0.07] p-4">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#2755B8]/35 text-[#B7CEFF]"><Wrench className="h-5 w-5" /></span>
                  <div><p className="text-sm font-semibold text-white">Business services</p><p className="mt-1 text-xs leading-relaxed text-white/55">Access vendors and arrange bulk supplies.</p></div>
                  <ArrowRight className="ml-auto h-4 w-4 shrink-0 text-white/45" />
                </div>
              </div>

              <Link href="/track" className="flex items-center justify-between rounded-xl border border-[#9FC0FF]/25 bg-[#1B4AD4]/20 px-4 py-4 transition hover:bg-[#1B4AD4]/35">
                <span className="flex items-center gap-3"><MapPin className="h-4 w-4 text-[#AFC9FF]" /><span className="text-sm font-semibold text-white">Already have an order?</span></span>
                <span className="inline-flex items-center gap-1 text-xs font-bold text-[#BBD1FF]">Track it <ArrowRight className="h-3.5 w-3.5" /></span>
              </Link>
            </div>
            <p className="mt-4 text-center text-[10px] font-medium tracking-wide text-white/45">A clearer way to source, ship and get things done.</p>
          </div>
        </div>

        <div aria-hidden="true" className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/35 to-transparent" />
      </section>

      {/* ─── SERVICES ────────────────────────────────────────────────────────── */}
      <section id="services" className="section-padding bg-white">
        <div className="section-container">
          <div className="text-center mb-14">
            <p className="text-xs font-bold uppercase tracking-widest mb-3 text-[#1B4AD4]">What We Do</p>
            <h2 className="text-3xl lg:text-4xl font-black text-gray-900">
              Everything you need,{' '}
              <span className="text-gradient">one place</span>
            </h2>
            <p className="text-gray-500 mt-4 max-w-xl mx-auto text-sm leading-relaxed">
              Fraogo simplifies procurement, freight, and service coordination for Nigerian businesses and individuals.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {services.map((svc, i) => (
              <div
                key={svc.title}
                className="group rounded-2xl overflow-hidden shadow-card card-hover border border-gray-100"
                style={{ animationDelay: `${i * 80}ms` }}
              >
                <div className={`bg-gradient-to-br ${svc.bg} p-8`}>
                  <div className="w-12 h-12 rounded-xl bg-white/15 flex items-center justify-center mb-5">
                    <svc.icon className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="text-2xl font-black text-white mb-1">{svc.title}</h3>
                  <p className="text-sm font-semibold text-white/55">{svc.tagline}</p>
                </div>
                <div className="p-6 bg-white">
                  <p className="text-sm text-gray-500 leading-relaxed mb-5">{svc.description}</p>
                  <div className="flex flex-col gap-2">
                    {svc.links.map((link) => (
                      <Link
                        key={link.href}
                        href={link.href}
                        className="flex items-center justify-between px-4 py-2.5 rounded-xl text-sm font-semibold transition-all hover:pl-5"
                        style={{ color: svc.accent, background: `${svc.accent}12` }}
                      >
                        {link.label}
                        <ChevronRight className="w-4 h-4" />
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── HOW IT WORKS ────────────────────────────────────────────────────── */}
      <section className="section-padding" style={{ background: '#F5F7FF' }}>
        <div className="section-container">
          <div className="text-center mb-14">
            <p className="text-xs font-bold uppercase tracking-widest mb-3 text-[#1B4AD4]">Simple Process</p>
            <h2 className="text-3xl lg:text-4xl font-black text-gray-900">How It Works</h2>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {steps.map((item, i) => (
              <div key={item.step} className="relative text-center bg-white rounded-2xl p-6 shadow-soft border border-gray-100 card-hover">
                <div
                  className="w-14 h-14 rounded-2xl flex items-center justify-center text-xl font-black text-white mx-auto mb-4"
                  style={{ background: 'linear-gradient(135deg, #0E2A82, #1B4AD4)' }}
                >
                  {item.step}
                </div>
                {i < steps.length - 1 && (
                  <div className="absolute top-[3.25rem] left-[calc(50%+2rem)] right-0 hidden lg:block">
                    <div className="border-t-2 border-dashed border-blue-100 mx-4" />
                  </div>
                )}
                <h3 className="font-bold text-gray-900 mb-2 text-sm">{item.title}</h3>
                <p className="text-xs text-gray-500 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── WHY FRAOGO ──────────────────────────────────────────────────────── */}
      <section className="section-padding bg-white">
        <div className="section-container">
          <div className="grid lg:grid-cols-2 gap-14 items-center">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest mb-3 text-[#1B4AD4]">Why Choose Us</p>
              <h2 className="text-3xl lg:text-4xl font-black text-gray-900 mb-5">
                Built on trust,{' '}
                <span className="text-gradient">driven by results</span>
              </h2>
              <p className="text-gray-500 leading-relaxed mb-8 text-sm">
                Fraogo is not just another logistics company. We take full ownership of every request — from
                placement to delivery — so you never have to chase updates or deal with middlemen.
              </p>
              <Link href="/about" className="btn-primary inline-flex">
                Learn More About Us
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {whyFraogo.map((item) => (
                <div
                  key={item.title}
                  className="bg-white rounded-2xl p-5 shadow-soft border border-gray-100 card-hover"
                >
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-3" style={{ background: '#EEF2FF' }}>
                    <item.icon className="w-5 h-5" style={{ color: '#1B4AD4' }} />
                  </div>
                  <h3 className="font-bold text-gray-900 text-sm mb-1.5">{item.title}</h3>
                  <p className="text-xs text-gray-500 leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ─── TRACK ORDER QUICK-ACCESS ────────────────────────────────────────── */}
      <section className="section-padding" style={{ background: '#F5F7FF' }}>
        <div className="section-container">
          <div className="max-w-2xl mx-auto text-center">
            <div className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-5" style={{ background: '#EEF2FF' }}>
              <MapPin className="w-7 h-7" style={{ color: '#1B4AD4' }} />
            </div>
            <h2 className="text-2xl lg:text-3xl font-black text-gray-900 mb-3">Track Your Order</h2>
            <p className="text-gray-500 text-sm mb-8 leading-relaxed">
              Have a tracking number? Enter it below to see the status of your delivery or shipment.
            </p>
            <form action="/track" method="get" className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
              <input
                name="ref"
                type="text"
                placeholder="e.g. FRG-AB2X7K9M"
                className="form-input flex-1 text-sm"
                aria-label="Enter your tracking number"
              />
              <button
                type="submit"
                className="btn-primary px-6 py-3 rounded-xl text-sm whitespace-nowrap"
              >
                Track <ArrowRight className="w-4 h-4" />
              </button>
            </form>
            <p className="text-xs text-gray-400 mt-4">
              Don&apos;t have a number yet?{' '}
              <Link href="/track" className="underline text-[#1B4AD4]">Go to the tracking page</Link>
            </p>
          </div>
        </div>
      </section>

      {/* ─── CTA BANNER ──────────────────────────────────────────────────────── */}
      <section
        className="py-20 relative overflow-hidden"
        style={{ background: 'linear-gradient(135deg, #070F2B 0%, #0E2A82 50%, #1B4AD4 100%)' }}
      >
        <div
          className="absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)',
            backgroundSize: '40px 40px',
          }}
        />
        <div className="section-container relative z-10 text-center">
          <div className="flex items-center justify-center gap-2 mb-4">
            <CheckCircle2 className="w-5 h-5 text-blue-300" />
            <span className="text-sm font-semibold text-white/60">No upfront payment — we contact you first</span>
          </div>
          <h2 className="text-3xl lg:text-5xl font-black text-white mb-4 leading-tight">
            Ready to get started?
          </h2>
          <p className="text-white/55 max-w-lg mx-auto mb-10 text-sm leading-relaxed">
            Join hundreds of Nigerians who trust Fraogo for their procurement, logistics, and service needs.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/procurement/nigeria" className="btn-white text-base px-8 py-4 rounded-2xl font-bold hover-lift">
              Start an Order
              <ArrowRight className="w-5 h-5" />
            </Link>
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 px-8 py-4 rounded-2xl font-bold text-white border border-white/20 hover:bg-white/10 transition-all text-base"
            >
              Contact Us
            </Link>
          </div>
        </div>
      </section>
    </>
  )
}
