'use client'

import { useState } from 'react'
import { CreditCard, Loader2 } from 'lucide-react'
import { startCampusBalanceCheckout } from '@/app/actions/campusDelivery'
import { formatNaira } from '@/content/campus'

export default function TrackPayBalanceButton({
  trackingNumber,
  balanceDue,
}: {
  trackingNumber: string
  balanceDue: number
}) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handlePay = async () => {
    setLoading(true)
    setError(null)
    try {
      const originUrl =
        typeof window !== 'undefined' ? window.location.origin : undefined
      const res = await startCampusBalanceCheckout(trackingNumber, originUrl)
      if (res.success && res.checkoutUrl) {
        window.location.assign(res.checkoutUrl)
        return
      }
      if (!res.success) {
        setError(res.error)
      }
    } catch {
      setError('Could not launch online payment right now.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <button
        type="button"
        disabled={loading}
        onClick={handlePay}
        className="btn-primary w-full justify-center py-3 text-sm disabled:opacity-60 sm:w-auto"
      >
        {loading ? (
          <span className="flex items-center gap-2">
            <Loader2 className="h-4 w-4 animate-spin" />
            Opening checkout...
          </span>
        ) : (
          <>
            <CreditCard className="h-4 w-4" />
            Pay {formatNaira(balanceDue)} online now
          </>
        )}
      </button>
      {error && <p className="mt-2 text-xs text-red-700">{error}</p>}
    </div>
  )
}
