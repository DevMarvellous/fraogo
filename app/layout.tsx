import type { Metadata } from 'next'
import { Bricolage_Grotesque, Plus_Jakarta_Sans, JetBrains_Mono } from 'next/font/google'
import './globals.css'
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'
import FloatingWhatsApp from '@/components/ui/floating-whatsapp'
import { Toaster } from '@/components/ui/sonner'
import { company } from '@/content'

const displayFont = Bricolage_Grotesque({
  subsets: ['latin'],
  variable: '--font-display',
  weight: ['600', '700', '800'],
  display: 'swap',
})

const sansFont = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-sans',
  weight: ['400', '500', '600', '700'],
  display: 'swap',
})

const monoFont = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
  weight: ['500', '600', '700'],
  display: 'swap',
})

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXTAUTH_URL || 'https://fraogo.com'),
  title: {
    default: `${company.name} — Campus Delivery, Procurement & Freight`,
    template: `%s | ${company.name}`,
  },
  description: company.shortDescription,
  keywords: [
    'student campus delivery Nigeria',
    'university parcel delivery',
    'procurement Nigeria',
    'logistics',
    'Fraogo',
    'freight',
    'waybill collection',
  ],
  openGraph: {
    title: `${company.name} — Campus Delivery, Procurement & Freight`,
    description: company.shortDescription,
    type: 'website',
    url: 'https://fraogo.com',
  },
  twitter: {
    card: 'summary_large_image',
    title: `${company.name} — Campus Delivery, Procurement & Freight`,
    description: company.shortDescription,
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${displayFont.variable} ${sansFont.variable} ${monoFont.variable}`}
    >
      <body className="min-h-screen flex flex-col antialiased">
        <Navbar />
        <main className="flex-1">{children}</main>
        <Footer />
        <FloatingWhatsApp />
        <Toaster position="top-center" richColors />
      </body>
    </html>
  )
}
