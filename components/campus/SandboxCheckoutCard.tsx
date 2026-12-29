'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  ArrowLeft,
  Building2,
  CheckCircle2,
  CreditCard,
  Loader2,
  ShieldCheck,
} from 'lucide-react'
import { completeSandboxPaymentAction } from '@/app/actions/campusDelivery'
import { formatNaira } from '@/content/campus'
import { cn } from '@/lib/utils'

interface SandboxCheckoutCardProps {
  reference: string
  trackingNumber: string
  amountNaira: number
  studentName: string
  payerEmail: string
  universityName: string
  alreadyPaid: boolean
}

export default function SandboxCheckoutCard({
  reference,
  trackingNumber,
  amountNaira,
  studentName,
  payerEmail,
  universityName,
  alreadyPaid,
}: SandboxCheckoutCardProps) {
  const router = useRouter()
  const [channel, setChannel] = useState<'bank_transfer' | 'card'>('bank_transfer')
  const [loading, setLoading] = useState<'pay' | 'cancel' | null>(null)
  const [error, setError] = useState<string | null>(null)

  const handleOutcome = async (outcome: 'success' | 'failed') => {
    setLoading(outcome === 'success' ? 'pay' : 'cancel')
    setError(null)
    try {
      const res = await completeSandboxPaymentAction({
        reference,
        outcome,
        channel,
      })
      if (res.trackingNumber) {
        const suffix = outcome === 'success' ? '&payment=success' : '&payment=cancelled'
        router.push(`/track?ref=${encodeURIComponent(res.trackingNumber)}${suffix}`)
        return
      }
      setError('Could not process test transaction.')
    } catch {
      setError('Network error while simulating payment.')
    } finally {
      setLoading(null)
    }
  }

  return (
    <div className="waybill-sheet mx-auto max-w-lg overflow-hidden">
      {/* Sandbox Banner */}
      <div className="border-b border-amber-300 bg-amber-50 px-5 py-2.5 text-center font-mono text-[11px] font-bold uppercase tracking-wider text-amber-900">
        Sandbox Payment Simulator · Add PAYSTACK or POCKETFI keys for live charges
      </div>

      {/* Merchant Header */}
      <div className="bg-[#0C1829] px-6 py-6 text-[#F5F2EA]">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-wider text-[#9AA9BF]">
              FRAOGO LIMITED · CAC VERIFIED
            </p>
            <h1 className="mt-1 font-display text-xl font-bold text-white">
              Waybill {trackingNumber}
            </h1>
            <p className="mt-0.5 text-xs text-[#BCC8DA]">
              {studentName} · {universityName}
            </p>
          </div>
          <div className="text-right">
            <p className="font-mono text-[11px] uppercase tracking-wider text-[#9AA9BF]">
              Payable
            </p>
            <p className="mt-1 font-mono text-2xl font-bold text-white tabular-nums">
              {formatNaira(amountNaira)}
            </p>
          </div>
        </div>
      </div>

      {alreadyPaid ? (
        <div className="p-8 text-center">
          <CheckCircle2 className="mx-auto h-10 w-10 text-[#0D6E4F]" />
          <h2 className="mt-3 font-display text-xl font-bold text-[#0C1829]">
            Transaction already settled
          </h2>
          <p className="mt-1 text-sm text-[#475467]">
            Reference <span className="font-mono">{reference}</span> has been credited to waybill{' '}
            <span className="font-mono font-bold">{trackingNumber}</span>.
          </p>
          <button
            type="button"
            onClick={() => router.push(`/track?ref=${encodeURIComponent(trackingNumber)}`)}
            className="btn-ink mt-6 w-full py-3 text-sm"
          >
            Return to waybill ledger
          </button>
        </div>
      ) : (
        <div className="space-y-5 p-6 sm:p-7">
          {/* Channel Tabs */}
          <div className="grid grid-cols-2 gap-2 rounded-xl bg-[#F0ECE2] p-1">
            <button
              type="button"
              onClick={() => setChannel('bank_transfer')}
              className={cn(
                'flex items-center justify-center gap-2 rounded-lg py-2.5 text-xs font-bold transition',
                channel === 'bank_transfer'
                  ? 'bg-white text-[#0C1829] shadow-sm'
                  : 'text-[#526073] hover:text-[#0C1829]'
              )}
            >
              <Building2 className="h-3.5 w-3.5 text-[#C23B11]" />
              Transfer (Virtual Acct)
            </button>
            <button
              type="button"
              onClick={() => setChannel('card')}
              className={cn(
                'flex items-center justify-center gap-2 rounded-lg py-2.5 text-xs font-bold transition',
                channel === 'card'
                  ? 'bg-white text-[#0C1829] shadow-sm'
                  : 'text-[#526073] hover:text-[#0C1829]'
              )}
            >
              <CreditCard className="h-3.5 w-3.5 text-[#C23B11]" />
              Debit Card
            </button>
          </div>

          {channel === 'bank_transfer' ? (
            <div className="rounded-xl border border-[#DAD2C2] bg-[#FAF8F3] p-5 text-center">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#5C6675]">
                Dynamic Transfer Account (One-Time)
              </p>
              <p className="mt-2 font-mono text-2xl font-extrabold tracking-widest text-[#0C1829] tabular-nums">
                9048 219 043
              </p>
              <p className="mt-1 text-xs font-bold text-[#0C1829]">
                FRAOGO LOGISTICS LTD · Titan / SafeHaven Demo Bank
              </p>
              <p className="mt-3 text-xs text-[#526073]">
                Exact amount: <strong className="font-mono">{formatNaira(amountNaira)}</strong> ·
                Receipt sent to {payerEmail}
              </p>
            </div>
          ) : (
            <div className="space-y-3 rounded-xl border border-[#DAD2C2] bg-[#FAF8F3] p-5">
              <div>
                <p className="text-xs font-semibold text-[#526073]">Test Card (Pre-filled)</p>
                <p className="mt-1 rounded-lg border border-[#DAD2C2] bg-white px-3.5 py-2.5 font-mono text-sm font-bold text-[#0C1829]">
                  5061 •••• •••• 4081 (Verve / Mastercard NG)
                </p>
              </div>
              <div className="grid grid-cols-2 gap-3 font-mono text-xs text-[#526073]">
                <div className="rounded-lg border border-[#DAD2C2] bg-white px-3 py-2">
                  EXP: 09/29
                </div>
                <div className="rounded-lg border border-[#DAD2C2] bg-white px-3 py-2">
                  CVV: •••
                </div>
              </div>
            </div>
          )}

          {error && <p className="text-xs font-semibold text-red-600">{error}</p>}

          <div className="space-y-2.5 pt-1">
            <button
              type="button"
              disabled={loading !== null}
              onClick={() => handleOutcome('success')}
              className="btn-primary w-full py-3.5 text-sm disabled:opacity-60"
            >
              {loading === 'pay' ? (
                <span className="flex items-center justify-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Confirming payment...
                </span>
              ) : (
                <>
                  <ShieldCheck className="h-4 w-4" />
                  Confirm {formatNaira(amountNaira)} payment
                </>
              )}
            </button>

            <button
              type="button"
              disabled={loading !== null}
              onClick={() => handleOutcome('failed')}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-[#DAD2C2] bg-white py-3 text-xs font-semibold text-[#475467] transition hover:border-[#0C1829] hover:text-[#0C1829]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Cancel &amp; keep Pay on Delivery
            </button>
          </div>

          <p className="text-center font-mono text-[11px] text-[#667085]">
            REF: {reference}
          </p>
        </div>
      )}
    </div>
  )
}
