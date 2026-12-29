import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import {
  settlePaymentTransaction,
  verifyGatewayTransaction,
  type PaymentProviderName,
} from '@/lib/payments'

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl
  const reference =
    searchParams.get('reference') ||
    searchParams.get('trxref') ||
    searchParams.get('tx_ref') ||
    ''
  const providerParam = (searchParams.get('provider') || 'paystack') as PaymentProviderName

  if (!reference) {
    return NextResponse.redirect(new URL('/track', request.url))
  }

  const txRecord = await prisma.paymentTransaction.findUnique({
    where: { reference },
    include: { campusDelivery: true },
  })

  if (!txRecord) {
    return NextResponse.redirect(new URL('/track', request.url))
  }

  const trackingNumber = txRecord.campusDelivery.trackingNumber

  // Sandbox mode uses server-action settlement directly from /checkout/[reference]
  if (txRecord.provider === 'sandbox') {
    const dest = new URL(`/track?ref=${encodeURIComponent(trackingNumber)}`, request.url)
    return NextResponse.redirect(dest)
  }

  const verification = await verifyGatewayTransaction(
    (txRecord.provider as PaymentProviderName) || providerParam,
    reference
  )

  if (verification.verified) {
    await settlePaymentTransaction({
      reference,
      verifiedAmountNaira: verification.amountNaira,
      channel: verification.channel,
    })
    return NextResponse.redirect(
      new URL(
        `/track?ref=${encodeURIComponent(trackingNumber)}&payment=success`,
        request.url
      )
    )
  }

  return NextResponse.redirect(
    new URL(
      `/track?ref=${encodeURIComponent(trackingNumber)}&payment=unverified`,
      request.url
    )
  )
}
