import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, Target, Eye, ShieldCheck } from 'lucide-react'
import { company, team, about } from '@/content'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'About Fraogo',
  description: `Learn about Fraogo — ${company.shortDescription}`,
}

function isPlaceholder(text: string | undefined): boolean {
  if (!text) return true
  return text.trim().startsWith('[')
}

const FALLBACK_STORY = [
  'Fraogo is a CAC-registered Nigerian logistics and procurement company built to remove the uncertainty students, parents, and businesses face when moving parcels and sourcing goods.',
  'Rather than relying on informal riders, unverified bank transfer screenshots, or fragmented motor park handoffs, Fraogo issues structured waybills with scale-verified weight tariffs, flexible Pay-on-Delivery or online checkout, and 4-digit Gate Release PINs.',
]

const FALLBACK_MISSION =
  'To make campus parcel delivery, product procurement, and freight movement transparent, verifiable, and reliable across Nigeria.'

const FALLBACK_VISION =
  'To build the most trusted everyday dispatch and sourcing network connecting Nigerian university campuses, households, and growing businesses.'

export default function AboutPage() {
  const storyParagraphs = isPlaceholder(about.story)
    ? FALLBACK_STORY
    : about.story.split('\n\n')
  const missionText = isPlaceholder(about.mission) ? FALLBACK_MISSION : about.mission
  const visionText = isPlaceholder(about.vision) ? FALLBACK_VISION : about.vision
  const configuredTeam = team.filter((m) => !isPlaceholder(m.name))

  return (
    <div className="min-h-screen bg-[#F5F2EA]">
      <div className="page-header">
        <div className="section-container">
          <h1 className="font-display text-4xl font-extrabold leading-tight text-[#F5F2EA] lg:text-5xl">
            About Fraogo
          </h1>
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-[#C1CDDF]">
            A CAC-registered Nigerian operations house coordinating student campus waybills,
            domestic &amp; overseas procurement, and inter-state cargo freight.
          </p>
        </div>
      </div>

      <section className="section-padding border-b border-[#DCD4C4]">
        <div className="section-container grid gap-10 lg:grid-cols-[1.2fr_0.8fr]">
          <div>
            <h2 className="mb-5 font-display text-2xl font-bold text-[#0C1829] lg:text-3xl">
              Why Fraogo Exists
            </h2>
            {storyParagraphs.map((paragraph, i) => (
              <p
                key={i}
                className="mb-5 text-base leading-relaxed text-[#425063] last:mb-0"
              >
                {paragraph}
              </p>
            ))}
          </div>

          <div className="waybill-sheet p-7">
            <span className="inline-flex items-center gap-2 rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-1.5 font-mono text-xs font-bold text-[#0D6E4F]">
              <ShieldCheck className="h-4 w-4" />
              CAC VERIFIED NIGERIAN ENTITY
            </span>
            <dl className="mt-5 space-y-4 text-sm">
              <div className="border-b border-[#ECE6DA] pb-3">
                <dt className="font-mono text-[11px] uppercase tracking-wider text-[#5C6675]">
                  Registered Name
                </dt>
                <dd className="mt-0.5 font-bold text-[#0C1829]">{company.legalName}</dd>
              </div>
              <div className="border-b border-[#ECE6DA] pb-3">
                <dt className="font-mono text-[11px] uppercase tracking-wider text-[#5C6675]">
                  Operations Coverage
                </dt>
                <dd className="mt-0.5 font-bold text-[#0C1829]">
                  14 University Corridors + Nationwide Freight
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[11px] uppercase tracking-wider text-[#5C6675]">
                  Official Desk
                </dt>
                <dd className="mt-0.5 font-mono font-bold text-[#C23B11]">hello@fraogo.com</dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      <section className="section-padding border-b border-[#DCD4C4] bg-white">
        <div className="section-container">
          <div className="grid max-w-4xl gap-6 md:grid-cols-2">
            <div className="rounded-2xl border border-[#E2DACB] bg-[#FAF8F3] p-8">
              <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-xl bg-[#0C1829] text-[#F5F2EA]">
                <Target className="h-5 w-5 text-[#F69373]" />
              </div>
              <h2 className="mb-2.5 font-display text-xl font-bold text-[#0C1829]">Our Mission</h2>
              <p className="text-sm leading-relaxed text-[#475467]">{missionText}</p>
            </div>
            <div className="rounded-2xl border border-[#E2DACB] bg-[#FAF8F3] p-8">
              <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-xl bg-[#0C1829] text-[#F5F2EA]">
                <Eye className="h-5 w-5 text-[#F69373]" />
              </div>
              <h2 className="mb-2.5 font-display text-xl font-bold text-[#0C1829]">Our Vision</h2>
              <p className="text-sm leading-relaxed text-[#475467]">{visionText}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="section-padding">
        <div className="section-container">
          <h2 className="mb-8 font-display text-2xl font-bold text-[#0C1829] lg:text-3xl">
            Operating Standards
          </h2>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {about.values.map((value) => (
              <div key={value.title} className="waybill-sheet p-6">
                <h3 className="mb-2 font-display text-lg font-bold text-[#0C1829]">
                  {value.title}
                </h3>
                <p className="text-sm leading-relaxed text-[#475467]">{value.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {configuredTeam.length > 0 && (
        <section className="section-padding border-t border-[#DCD4C4] bg-white">
          <div className="section-container">
            <h2 className="mb-10 font-display text-2xl font-bold text-[#0C1829] lg:text-3xl">
              Leadership Team
            </h2>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
              {configuredTeam.map((member) => (
                <div key={member.name} className="waybill-sheet overflow-hidden text-center">
                  <div className="relative aspect-square w-full overflow-hidden bg-[#ECE6DA]">
                    <Image
                      src={member.image}
                      alt={member.name}
                      fill
                      className="object-cover"
                      sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
                    />
                  </div>
                  <div className="p-4">
                    <h3 className="text-sm font-bold text-[#0C1829]">{member.name}</h3>
                    <p className="mt-0.5 mb-2 text-xs font-semibold text-[#C23B11]">
                      {member.role}
                    </p>
                    <p className="text-xs leading-relaxed text-[#475467]">{member.bio}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="pb-20 pt-4">
        <div className="section-container">
          <div className="waybill-sheet flex flex-col items-center justify-between gap-6 p-8 text-center sm:p-10 lg:flex-row lg:text-left">
            <div>
              <h2 className="font-display text-2xl font-bold text-[#0C1829]">
                Ready to issue a campus waybill or sourcing request?
              </h2>
              <p className="mt-1 text-sm text-[#475467]">
                Check live university tariffs or contact our operations desk directly.
              </p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Link href="/campus-delivery" className="btn-primary px-7 py-3.5 text-sm">
                Book Campus Delivery <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/contact" className="btn-outline px-7 py-3.5 text-sm">
                Contact Desk
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
