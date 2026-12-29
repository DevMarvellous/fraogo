import type { Metadata } from 'next'
import CampusDeliveriesManager from '@/components/admin/CampusDeliveriesManager'
import {
  getCampusDeliveries,
  getCampusPricingConfig,
} from '@/app/actions/campusDelivery'
import { getActivePaymentProvider } from '@/lib/payments'

export const metadata: Metadata = { title: 'Campus Waybills' }
export const dynamic = 'force-dynamic'

export default async function AdminCampusDeliveriesPage() {
  const [requests, pricing] = await Promise.all([
    getCampusDeliveries(),
    getCampusPricingConfig(),
  ])

  return (
    <CampusDeliveriesManager
      initialRequests={requests}
      initialPricing={pricing}
      activeGateway={getActivePaymentProvider()}
    />
  )
}
