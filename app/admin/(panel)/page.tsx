import { prisma } from '@/lib/db'
import {
  Package,
  Truck,
  MoveRight,
  ShoppingBag,
  Users,
  UserCheck,
  Clock,
  TrendingUp,
  GraduationCap,
} from 'lucide-react'
import Link from 'next/link'
import { formatDateTime } from '@/lib/utils'
import { formatNaira } from '@/content/campus'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Admin Dashboard' }
export const dynamic = 'force-dynamic'

async function getDashboardStats() {
  const [
    campusDeliveries,
    pendingOrders,
    deliveries,
    relocations,
    supplyOrders,
    pendingVendors,
    activeVendors,
    vendorRequests,
  ] = await Promise.all([
    prisma.campusDeliveryRequest.count({ where: { status: 'pending' } }).catch(() => 0),
    prisma.procurementOrder.count({ where: { status: 'pending' } }),
    prisma.deliveryRequest.count({ where: { status: 'pending' } }),
    prisma.relocationRequest.count({ where: { status: 'pending' } }),
    prisma.supplyOrder.count({ where: { status: 'pending' } }),
    prisma.vendor.count({ where: { status: 'pending_review' } }),
    prisma.vendor.count({ where: { status: 'active' } }),
    prisma.vendorRequest.count({ where: { status: 'pending' } }),
  ])
  return {
    campusDeliveries,
    pendingOrders,
    deliveries,
    relocations,
    supplyOrders,
    pendingVendors,
    activeVendors,
    vendorRequests,
  }
}

async function getRecentActivity() {
  const [campus, orders, deliveries] = await Promise.all([
    prisma.campusDeliveryRequest
      .findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          trackingNumber: true,
          studentName: true,
          universityName: true,
          weightKg: true,
          estimatedPrice: true,
          status: true,
          createdAt: true,
        },
      })
      .catch(() => []),
    prisma.procurementOrder.findMany({
      take: 4,
      orderBy: { createdAt: 'desc' },
      select: { id: true, customerName: true, type: true, status: true, createdAt: true },
    }),
    prisma.deliveryRequest.findMany({
      take: 4,
      orderBy: { createdAt: 'desc' },
      select: { id: true, senderName: true, type: true, status: true, createdAt: true },
    }),
  ])
  return { campus, orders, deliveries }
}

export default async function AdminDashboardPage() {
  const stats = await getDashboardStats()
  const recent = await getRecentActivity()

  const statCards = [
    {
      label: 'Campus Deliveries',
      value: stats.campusDeliveries,
      badge: 'Pending',
      icon: GraduationCap,
      href: '/admin/campus-deliveries',
      color: '#1B4AD4',
      bg: '#EEF2FF',
    },
    {
      label: 'Procurement Orders',
      value: stats.pendingOrders,
      badge: 'Pending',
      icon: Package,
      href: '/admin/orders',
      color: '#0E2A82',
      bg: '#EEF2FF',
    },
    {
      label: 'Logistics Requests',
      value: stats.deliveries,
      badge: 'Pending',
      icon: Truck,
      href: '/admin/deliveries',
      color: '#1B4AD4',
      bg: '#EEF2FF',
    },
    {
      label: 'Relocations',
      value: stats.relocations,
      badge: 'Pending',
      icon: MoveRight,
      href: '/admin/relocations',
      color: '#2A5EE8',
      bg: '#EEF2FF',
    },
    {
      label: 'Supply Orders',
      value: stats.supplyOrders,
      badge: 'Pending',
      icon: ShoppingBag,
      href: '/admin/supply-orders',
      color: '#1B4AD4',
      bg: '#EEF2FF',
    },
    {
      label: 'Vendor Applications',
      value: stats.pendingVendors,
      badge: 'Review',
      icon: Users,
      href: '/admin/vendors',
      color: '#dc2626',
      bg: '#fef2f2',
    },
    {
      label: 'Active Vendors',
      value: stats.activeVendors,
      badge: 'Live',
      icon: UserCheck,
      href: '/admin/vendors',
      color: '#059669',
      bg: '#f0fdf4',
    },
    {
      label: 'Vendor Requests',
      value: stats.vendorRequests,
      badge: 'Pending',
      icon: TrendingUp,
      href: '/admin/vendor-requests',
      color: '#0891b2',
      bg: '#ecfeff',
    },
  ]

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Operations Overview</h1>
        <p className="mt-1 text-sm text-gray-500">
          Live queue across campus deliveries, procurement, and freight requests.
        </p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {statCards.map((stat) => (
          <Link
            key={stat.label}
            href={stat.href}
            className="card-hover rounded-2xl border border-border bg-white p-5 shadow-soft"
          >
            <div className="mb-3 flex items-start justify-between">
              <div
                className="flex h-10 w-10 items-center justify-center rounded-xl"
                style={{ background: stat.bg }}
              >
                <stat.icon className="h-5 w-5" style={{ color: stat.color }} />
              </div>
              <span className="text-xs font-semibold text-gray-400">{stat.badge}</span>
            </div>
            <div className="mb-1 text-3xl font-bold text-gray-900 tabular-nums">{stat.value}</div>
            <div className="text-xs font-semibold text-gray-500">{stat.label}</div>
          </Link>
        ))}
      </div>

      {/* Recent Campus Deliveries */}
      <div className="overflow-hidden rounded-2xl border border-border bg-white shadow-soft">
        <div className="flex items-center justify-between border-b border-border p-5">
          <h2 className="flex items-center gap-2 font-bold text-gray-900">
            <GraduationCap className="h-4 w-4 text-[#1B4AD4]" />
            Recent Student Campus Deliveries
          </h2>
          <Link
            href="/admin/campus-deliveries"
            className="text-xs font-semibold text-[#1B4AD4] hover:underline"
          >
            Manage all & configure rates
          </Link>
        </div>
        {recent.campus.length === 0 ? (
          <div className="p-8 text-center text-sm text-gray-400">
            No student campus deliveries logged yet.
          </div>
        ) : (
          <div className="divide-y divide-border">
            {recent.campus.map((item) => (
              <div
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-3 p-4 transition-colors hover:bg-gray-50"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-[#0E2A82] tabular-nums">
                      {item.trackingNumber}
                    </span>
                    <span className="text-sm font-semibold text-gray-900">{item.studentName}</span>
                  </div>
                  <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-gray-500">
                    <span>{item.universityName}</span>
                    <span>·</span>
                    <span className="tabular-nums">{item.weightKg} kg</span>
                    <span>·</span>
                    <span className="font-semibold text-gray-700 tabular-nums">
                      {formatNaira(item.estimatedPrice)}
                    </span>
                    <span>·</span>
                    <span>{formatDateTime(item.createdAt)}</span>
                  </div>
                </div>
                <span
                  className={`status-badge capitalize ${
                    item.status === 'pending'
                      ? 'bg-amber-100 text-amber-800'
                      : 'bg-blue-100 text-blue-800'
                  }`}
                >
                  {item.status.replace(/_/g, ' ')}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Recent Procurement & Logistics */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="overflow-hidden rounded-2xl border border-border bg-white shadow-soft">
          <div className="flex items-center justify-between border-b border-border p-5">
            <h2 className="flex items-center gap-2 font-bold text-gray-900">
              <Package className="h-4 w-4 text-[#0E2A82]" />
              Recent Procurement Orders
            </h2>
            <Link
              href="/admin/orders"
              className="text-xs font-semibold text-[#0E2A82] hover:underline"
            >
              View all
            </Link>
          </div>
          {recent.orders.length === 0 ? (
            <div className="p-8 text-center text-sm text-gray-400">No orders yet</div>
          ) : (
            <div className="divide-y divide-border">
              {recent.orders.map((order) => (
                <div
                  key={order.id}
                  className="flex items-center justify-between p-4 transition-colors hover:bg-gray-50"
                >
                  <div>
                    <div className="text-sm font-semibold text-gray-900">{order.customerName}</div>
                    <div className="mt-0.5 flex items-center gap-1 text-xs text-gray-500">
                      <Clock className="h-3 w-3" />
                      {formatDateTime(order.createdAt)}
                      <span className="mx-1">·</span>
                      <span className="capitalize">{order.type}</span>
                    </div>
                  </div>
                  <span
                    className={`status-badge capitalize ${
                      order.status === 'pending'
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-blue-100 text-blue-800'
                    }`}
                  >
                    {order.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="overflow-hidden rounded-2xl border border-border bg-white shadow-soft">
          <div className="flex items-center justify-between border-b border-border p-5">
            <h2 className="flex items-center gap-2 font-bold text-gray-900">
              <Truck className="h-4 w-4 text-[#1B4AD4]" />
              Recent Logistics Deliveries
            </h2>
            <Link
              href="/admin/deliveries"
              className="text-xs font-semibold text-[#1B4AD4] hover:underline"
            >
              View all
            </Link>
          </div>
          {recent.deliveries.length === 0 ? (
            <div className="p-8 text-center text-sm text-gray-400">No deliveries yet</div>
          ) : (
            <div className="divide-y divide-border">
              {recent.deliveries.map((delivery) => (
                <div
                  key={delivery.id}
                  className="flex items-center justify-between p-4 hover:bg-gray-50"
                >
                  <div>
                    <div className="text-sm font-semibold text-gray-900">
                      {delivery.senderName}
                    </div>
                    <div className="mt-0.5 flex items-center gap-1 text-xs text-gray-500">
                      <Clock className="h-3 w-3" />
                      {formatDateTime(delivery.createdAt)}
                      <span className="mx-1">·</span>
                      <span className="capitalize">{delivery.type}</span>
                    </div>
                  </div>
                  <span
                    className={`status-badge capitalize ${
                      delivery.status === 'pending'
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-blue-100 text-blue-800'
                    }`}
                  >
                    {delivery.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
