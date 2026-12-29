import { NextRequest, NextResponse } from 'next/server'
import { settlePaymentTransaction, verifyHmacSha512 } from '@/lib/payments'

export async function POST(request: NextRequest) {
  const rawBody = await request.text()
  const signature = request.headers.get('x-paystack-signature')

  if (!verifyHmacSha512(rawBody, signature, process.env.PAYSTACK_SECRET_KEY)) {
    return NextResponse.json({ error: 'Invalid signature' }, { status: 401 })
  }

  try {
    const payload = JSON.parse(rawBody) as {
      event?: string
      data?: { reference?: string; amount?: number; channel?: string }
    }

    if (payload.event === 'charge.success' && payload.data?.reference) {
      await settlePaymentTransaction({
        reference: payload.data.reference,
        verifiedAmountNaira:
          typeof payload.data.amount === 'number'
            ? Math.round(payload.data.amount / 100)
            : undefined,
        channel: payload.data.channel || 'paystack',
      })
    }

    return NextResponse.json({ received: true })
  } catch (err) {
    console.error('[Webhook:Paystack] Error:', err)
    return NextResponse.json({ error: 'Malformed payload' }, { status: 400 })
  }
}
