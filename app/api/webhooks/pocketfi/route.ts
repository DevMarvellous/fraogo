import { NextRequest, NextResponse } from 'next/server'
import { settlePaymentTransaction, verifyHmacSha512 } from '@/lib/payments'

export async function POST(request: NextRequest) {
  const rawBody = await request.text()
  const signature =
    request.headers.get('x-pocketfi-signature') ||
    request.headers.get('pocketfi-signature')
  const webhookSecret =
    process.env.POCKETFI_WEBHOOK_SECRET || process.env.POCKETFI_SECRET_KEY

  if (!verifyHmacSha512(rawBody, signature, webhookSecret)) {
    return NextResponse.json({ error: 'Invalid signature' }, { status: 401 })
  }

  try {
    const payload = JSON.parse(rawBody) as {
      event?: string
      status?: string
      data?: {
        reference?: string
        tx_ref?: string
        amount?: number | string
        channel?: string
      }
    }

    const ref = payload.data?.reference || payload.data?.tx_ref
    const isPaidEvent =
      payload.event === 'payment.success' ||
      payload.event === 'charge.success' ||
      payload.status === 'success'

    if (isPaidEvent && ref) {
      const parsedAmount = Number(payload.data?.amount)
      await settlePaymentTransaction({
        reference: ref,
        verifiedAmountNaira:
          Number.isFinite(parsedAmount) && parsedAmount > 0
            ? Math.round(parsedAmount)
            : undefined,
        channel: payload.data?.channel || 'pocketfi_transfer',
      })
    }

    return NextResponse.json({ received: true })
  } catch (err) {
    console.error('[Webhook:PocketFi] Error:', err)
    return NextResponse.json({ error: 'Malformed payload' }, { status: 400 })
  }
}
