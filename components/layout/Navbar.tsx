'use client'

import { useState, useRef, useEffect } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  Menu,
  X,
  ChevronDown,
  Package,
  Truck,
  Wrench,
  MapPin,
  Settings,
  GraduationCap,
} from 'lucide-react'
import { cn } from '@/lib/utils'

const navItems = [
  {
    label: 'Procurement',
    icon: Package,
    children: [
      {
        label: 'Nigeria Sourcing',
        href: '/procurement/nigeria',
        description: 'Purchase raw materials or goods within Nigeria',
      },
      {
        label: 'International Sourcing',
        href: '/procurement/international',
        description: 'Import equipment and inventory from overseas',
      },
    ],
  },
  {
    label: 'Freight & Cargo',
    icon: Truck,
    children: [
      {
        label: 'Student Campus Delivery',
        href: '/campus-delivery',
        description: 'Weight-based waybills to 14 Nigerian universities',
      },
      {
        label: 'Parcel & Overseas Dispatch',
        href: '/logistics/delivery',
        description: 'Domestic and international door-to-door shipping',
      },
      {
        label: 'Cargo & Relocation Trucks',
        href: '/logistics/relocation',
        description: 'Dedicated inter-state load and move coordination',
      },
    ],
  },
  {
    label: 'Business Desk',
    icon: Wrench,
    children: [
      {
        label: 'Verified Vendor Directory',
        href: '/general-service/rental',
        description: 'Mediated bookings for vetted event & project vendors',
      },
      {
        label: 'Wholesale Supply Orders',
        href: '/general-service/supply',
        description: 'Bulk water, beverages, and operational supplies',
      },
    ],
  },
]

export function FraogoMark({ light = false }: { light?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <svg
        width="32"
        height="32"
        viewBox="0 0 32 32"
        fill="none"
        aria-hidden="true"
        className="flex-shrink-0"
      >
        <rect
          width="32"
          height="32"
          rx="8"
          fill={light ? '#182A42' : '#0C1829'}
        />
        <path
          d="M8.5 11.5H23.5L20.5 15.5H8.5V11.5Z"
          fill="#F5F2EA"
        />
        <path
          d="M8.5 17.5H18.5L15.5 21.5H8.5V17.5Z"
          fill="#C23B11"
        />
      </svg>
      <span
        className={cn(
          'font-display text-lg font-extrabold tracking-[-0.04em]',
          light ? 'text-[#F5F2EA]' : 'text-[#0C1829]'
        )}
      >
        FRAOGO
      </span>
    </span>
  )
}

export default function Navbar() {
  const [openDropdown, setOpenDropdown] = useState<string | null>(null)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const pathname = usePathname()
  const navRef = useRef<HTMLDivElement>(null)
  const prevPath = useRef(pathname)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (prevPath.current !== pathname) {
      setMobileOpen(false)
      setOpenDropdown(null)
      prevPath.current = pathname
    }
  }, [pathname])

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenDropdown(null)
      }
    }
    document.addEventListener('mousedown', onOutside)
    return () => document.removeEventListener('mousedown', onOutside)
  }, [])

  if (pathname.startsWith('/admin')) {
    return null
  }

  const isCampusActive = pathname.startsWith('/campus-delivery')

  return (
    <header
      className={cn(
        'fixed top-0 left-0 right-0 z-50 border-b bg-[#F5F2EA]/95 backdrop-blur-md transition-shadow duration-200',
        scrolled
          ? 'border-[#D8D0C0] shadow-[0_8px_24px_rgba(12,24,41,0.07)]'
          : 'border-[#E4DDD0]'
      )}
    >
      <nav ref={navRef} className="section-container">
        <div className="flex h-16 items-center justify-between lg:h-[4.35rem]">
          {/* Brand Emblem */}
          <Link href="/" className="flex-shrink-0">
            <FraogoMark />
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden items-center gap-1 lg:flex">
            <Link
              href="/campus-delivery"
              className={cn(
                'inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-semibold transition',
                isCampusActive
                  ? 'bg-[#0C1829] text-[#F5F2EA]'
                  : 'bg-[#EBE5D8] text-[#0C1829] hover:bg-[#E1D9C8]'
              )}
            >
              <GraduationCap
                className={cn(
                  'h-4 w-4',
                  isCampusActive ? 'text-[#F69373]' : 'text-[#C23B11]'
                )}
              />
              Campus Delivery
            </Link>

            {navItems.map((item) => (
              <div key={item.label} className="relative">
                <button
                  type="button"
                  onClick={() =>
                    setOpenDropdown(openDropdown === item.label ? null : item.label)
                  }
                  className={cn(
                    'flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-semibold transition',
                    openDropdown === item.label
                      ? 'bg-white text-[#C23B11]'
                      : 'text-[#1D2B3F] hover:bg-white/75 hover:text-[#0C1829]'
                  )}
                >
                  {item.label}
                  <ChevronDown
                    className={cn(
                      'h-3.5 w-3.5 text-[#5C6675] transition-transform duration-200',
                      openDropdown === item.label && 'rotate-180 text-[#C23B11]'
                    )}
                  />
                </button>
                {openDropdown === item.label && (
                  <div className="nav-dropdown">
                    {item.children.map((child) => (
                      <Link
                        key={child.href}
                        href={child.href}
                        className="nav-dropdown-item"
                      >
                        <span className="text-sm font-semibold">{child.label}</span>
                        <span className="mt-0.5 text-xs text-[#5A6577]">
                          {child.description}
                        </span>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}

            <Link
              href="/about"
              className={cn(
                'rounded-lg px-3 py-2 text-sm font-semibold transition',
                pathname === '/about'
                  ? 'text-[#C23B11]'
                  : 'text-[#1D2B3F] hover:bg-white/75 hover:text-[#0C1829]'
              )}
            >
              About
            </Link>

            <Link
              href="/contact"
              className={cn(
                'rounded-lg px-3 py-2 text-sm font-semibold transition',
                pathname === '/contact'
                  ? 'text-[#C23B11]'
                  : 'text-[#1D2B3F] hover:bg-white/75 hover:text-[#0C1829]'
              )}
            >
              Contact
            </Link>
          </div>

          {/* Right Actions */}
          <div className="flex items-center gap-2">
            <Link
              href="/track"
              className="hidden items-center gap-1.5 rounded-lg border border-[#CEC5B4] bg-white px-3.5 py-2 text-sm font-semibold text-[#0C1829] transition hover:border-[#0C1829] lg:inline-flex"
            >
              <MapPin className="h-3.5 w-3.5 text-[#C23B11]" />
              Track Waybill
            </Link>

            <Link
              href="/admin/login"
              className="hidden items-center gap-1 rounded-lg border border-[#DDD5C5] px-2.5 py-1.5 text-xs font-medium text-[#526073] transition hover:border-[#0C1829] hover:text-[#0C1829] lg:inline-flex"
            >
              <Settings className="h-3 w-3" />
              Desk
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen(!mobileOpen)}
              className="rounded-lg p-2 text-[#0C1829] transition hover:bg-[#E7E0D2] lg:hidden"
              aria-label="Toggle navigation menu"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="border-t border-[#DDD5C5] bg-[#F5F2EA] pb-5 pt-3 lg:hidden">
            <div className="space-y-1.5">
              <Link
                href="/campus-delivery"
                className="flex items-center justify-between rounded-xl bg-[#0C1829] px-4 py-3 text-sm font-bold text-[#F5F2EA]"
              >
                <span className="flex items-center gap-2.5">
                  <GraduationCap className="h-4 w-4 text-[#F69373]" />
                  Student Campus Delivery
                </span>
                <span className="rounded bg-[#C23B11] px-2 py-0.5 font-mono text-[11px] font-semibold text-white">
                  14 Unis
                </span>
              </Link>

              {navItems.map((item) => (
                <div key={item.label}>
                  <button
                    type="button"
                    onClick={() =>
                      setOpenDropdown(openDropdown === item.label ? null : item.label)
                    }
                    className="flex w-full items-center justify-between rounded-lg px-4 py-3 text-sm font-semibold text-[#0C1829] hover:bg-white/70"
                  >
                    <span className="flex items-center gap-2.5">
                      <item.icon className="h-4 w-4 text-[#C23B11]" />
                      {item.label}
                    </span>
                    <ChevronDown
                      className={cn(
                        'h-4 w-4 text-[#5C6675] transition-transform',
                        openDropdown === item.label && 'rotate-180'
                      )}
                    />
                  </button>
                  {openDropdown === item.label && (
                    <div className="mx-3 mt-1 space-y-1 rounded-xl border border-[#DDD5C5] bg-white p-2">
                      {item.children.map((child) => (
                        <Link
                          key={child.href}
                          href={child.href}
                          className="block rounded-lg px-3 py-2 text-sm font-semibold text-[#0C1829] hover:bg-[#F5F2EA] hover:text-[#C23B11]"
                        >
                          {child.label}
                          <span className="mt-0.5 block text-xs font-normal text-[#5A6577]">
                            {child.description}
                          </span>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              ))}

              <Link
                href="/about"
                className="flex items-center rounded-lg px-4 py-2.5 text-sm font-semibold text-[#0C1829] hover:bg-white/70"
              >
                About Fraogo
              </Link>
              <Link
                href="/contact"
                className="flex items-center rounded-lg px-4 py-2.5 text-sm font-semibold text-[#0C1829] hover:bg-white/70"
              >
                Contact Desk
              </Link>
              <Link
                href="/track"
                className="flex items-center gap-2 rounded-lg bg-white px-4 py-2.5 text-sm font-semibold text-[#0C1829] border border-[#DDD5C5]"
              >
                <MapPin className="h-4 w-4 text-[#C23B11]" />
                Track Waybill
              </Link>

              <div className="mt-2 border-t border-[#DDD5C5] px-4 pt-3">
                <Link
                  href="/admin/login"
                  className="inline-flex items-center gap-2 text-xs font-medium text-[#526073] hover:text-[#0C1829]"
                >
                  <Settings className="h-3.5 w-3.5" />
                  Operations Console Login
                </Link>
              </div>
            </div>
          </div>
        )}
      </nav>
    </header>
  )
}
