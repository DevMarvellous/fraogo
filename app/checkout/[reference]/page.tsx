import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { prisma } from '@/lib/db'
import SandboxCheckoutCard from '@/components/campus/SandboxCheckoutCard'

export const metadata: Metadata = {
  title: 'Waybill Checkout',
}

export const dynamic = 'force-dynamic'

export default async function CheckoutSessionPage({
  params,
}: {
  params: Promise<{ reference: string }>
}) {
  const { reference } = await params
  const decodedRef = decodeURIComponent(reference)

  const txRecord = await prisma.paymentTransaction.findUnique({
    where: { reference: decodedRef },
    include: { campusDelivery: true },
  })

  if (!txRecord) {
    notFound()
  }

  return (
    <div className="min-h-screen bg-[#F5F2EA] pt-28 pb-16 lg:pt-32">
      <div className="section-container">
        <SandboxCheckoutCard
          reference={txRecord.reference}
          trackingNumber={txRecord.campusDelivery.trackingNumber}
          amountNaira={txRecord.amount}
          studentName={txRecord.campusDelivery.studentName}
          payerEmail={txRecord.payerEmail}
          universityName={txRecord.campusDelivery.universityName}
          alreadyPaid={txRecord.status === 'success'}
        />
      </div>
    </div>
  )
}
