import Link from 'next/link'
import {
  Users,
  UserPlus,
  ArrowRight,
  CheckCircle2,
  Building2,
  ShieldCheck,
  UtensilsCrossed,
  Sparkles,
  Briefcase,
} from 'lucide-react'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Verified Vendor Directory',
  description:
    'Hire verified Nigerian event and project vendors or apply to join the Fraogo mediated vendor network.',
}

const categories = [
  { icon: Building2, label: 'Event Spaces' },
  { icon: ShieldCheck, label: 'Protocol Service' },
  { icon: UtensilsCrossed, label: 'Catering & Chops' },
  { icon: Sparkles, label: 'Beauty & Styling' },
  { icon: Briefcase, label: 'Project Vendors' },
]

export default function RentalPage() {
  return (
    <div className="min-h-screen bg-[#F5F2EA]">
      <div className="page-header">
        <div className="section-container">
          <h1 className="font-display text-3xl font-extrabold text-[#F5F2EA] lg:text-5xl">
            Verified Vendor Directory
          </h1>
          <p className="mt-3 max-w-xl text-base text-[#C1CDDF]">
            Hire vetted Nigerian service providers through mediated bookings, or register your
            business with NIN verification.
          </p>
        </div>
      </div>

      <div className="section-container py-14">
        <div className="mx-auto max-w-4xl">
          <div className="mb-14 grid gap-6 md:grid-cols-2">
            <div className="waybill-sheet overflow-hidden">
              <div className="bg-[#0C1829] p-7 text-[#F5F2EA]">
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-white/10">
                  <Users className="h-6 w-6 text-[#F69373]" />
                </div>
                <h2 className="font-display text-2xl font-bold text-white">Hire a Vendor</h2>
                <p className="mt-1 text-sm text-[#BCC8DA]">
                  Browse verified portfolios and submit mediated requests
                </p>
              </div>
              <div className="p-6">
                <ul className="mb-6 space-y-2.5">
                  {[
                    'Identity-checked Nigerian vendors with portfolios',
                    'Event spaces, catering, protocol & specialized services',
                    'Submit event scope and budget in one structured brief',
                    'All bookings mediated safely through Fraogo',
                  ].map((benefit) => (
                    <li key={benefit} className="flex items-start gap-2.5 text-sm text-[#425063]">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 flex-shrink-0 text-[#C23B11]" />
                      {benefit}
                    </li>
                  ))}
                </ul>
                <Link
                  href="/general-service/rental/hire-vendor"
                  className="btn-primary w-full justify-center py-3 text-sm"
                  id="hire-vendor-btn"
                >
                  Browse Vendors
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            <div className="waybill-sheet overflow-hidden">
              <div className="bg-[#16273E] p-7 text-[#F5F2EA]">
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-white/10">
                  <UserPlus className="h-6 w-6 text-[#F69373]" />
                </div>
                <h2 className="font-display text-2xl font-bold text-white">Become a Vendor</h2>
                <p className="mt-1 text-sm text-[#BCC8DA]">
                  Join the verified Fraogo service provider directory
                </p>
              </div>
              <div className="p-6">
                <ul className="mb-6 space-y-2.5">
                  {[
                    'Receive qualified client briefs across Nigeria',
                    'Fraogo coordinates customer intake and scope',
                    'Showcase up to 50 portfolio photos once approved',
                    'Transparent 10% platform mediation fee on fulfilled jobs',
                  ].map((benefit) => (
                    <li key={benefit} className="flex items-start gap-2.5 text-sm text-[#425063]">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 flex-shrink-0 text-[#0C1829]" />
                      {benefit}
                    </li>
                  ))}
                </ul>
                <Link
                  href="/general-service/rental/register-vendor"
                  className="btn-ink w-full justify-center py-3 text-sm"
                  id="become-vendor-btn"
                >
                  Apply as a Vendor
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>

          <div className="mb-8 text-center">
            <h2 className="font-display text-2xl font-bold text-[#0C1829]">
              Service Categories
            </h2>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
            {categories.map((cat) => (
              <Link
                key={cat.label}
                href="/general-service/rental/hire-vendor"
                className="waybill-sheet flex flex-col items-center gap-2.5 p-4 text-center transition hover:border-[#0C1829]"
              >
                <cat.icon className="h-5 w-5 text-[#C23B11]" />
                <span className="text-xs font-semibold text-[#0C1829]">{cat.label}</span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
