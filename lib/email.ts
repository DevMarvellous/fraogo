import { Resend } from 'resend'

const resend = new Resend(process.env.RESEND_API_KEY || 're_dummy_key_for_build')

const FROM = process.env.EMAIL_FROM ?? 'FRAOGO <hello@fraogo.com>'
const ADMIN_EMAIL = process.env.ADMIN_EMAIL ?? 'hello@fraogo.com'
const ADMIN_EMAIL_CC = process.env.ADMIN_EMAIL_CC

export function escapeHtml(value: string | number | null | undefined): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

interface SendEmailOptions {
  to: string | string[]
  subject: string
  html: string
  cc?: string
}

export async function sendEmail({ to, subject, html, cc }: SendEmailOptions) {
  if (!process.env.RESEND_API_KEY) {
    return { success: false, skipped: true }
  }
  try {
    const result = await resend.emails.send({
      from: FROM,
      to: Array.isArray(to) ? to : [to],
      cc: cc ? [cc] : undefined,
      subject,
      html,
    })
    return { success: true, data: result }
  } catch (error) {
    console.error('[Email Error]', error)
    return { success: false, error }
  }
}

// ─── Campus Delivery ──────────────────────────────────────────────────────────

export async function sendCampusDeliveryConfirmation(req: {
  trackingNumber: string
  collectionPin: string
  studentName: string
  studentEmail: string
  studentPhone: string
  universityName: string
  matricOrHostel?: string | null
  pickupOrigin: string
  senderName: string
  senderPhone: string
  packageCategory: string
  packageDescription: string
  isFragile?: boolean
  weightKg: number
  estimatedPrice: number
  paymentMethod: string
}) {
  const formattedPrice = `₦${req.estimatedPrice.toLocaleString('en-NG')}`
  const trackUrl = `${process.env.NEXTAUTH_URL ?? 'https://fraogo.com'}/track?ref=${encodeURIComponent(req.trackingNumber)}`
  const paymentLabel =
    req.paymentMethod === 'pay_online'
      ? 'Online Checkout (Card / Instant Transfer)'
      : 'Pay on Delivery (or pay online anytime via tracking page)'

  const html = emailLayout(`
    <h2 style="color:#0C1829;margin-bottom:8px">Campus Waybill Issued</h2>
    <p style="color:#374151;margin-bottom:20px">Hi <strong>${escapeHtml(req.studentName)}</strong>, your campus parcel waybill is active. Keep your 4-digit Release PIN private — you will present it with your student ID at collection.</p>

    <div style="background:#F6F4EE;border:1px solid #DDD6C7;padding:18px;margin-bottom:24px;border-radius:10px">
      <p style="margin:0;font-size:11px;color:#5C5549;text-transform:uppercase;letter-spacing:0.08em;font-weight:700">Waybill Reference &amp; Release PIN</p>
      <p style="margin:6px 0 4px;font-size:22px;font-family:monospace;font-weight:800;color:#0C1829">${escapeHtml(req.trackingNumber)} &nbsp;&middot;&nbsp; PIN: <span style="color:#C23B11">${escapeHtml(req.collectionPin)}</span></p>
      <a href="${trackUrl}" style="color:#C23B11;font-size:13px;font-weight:700;text-decoration:none">Open live waybill &amp; payment ledger &rarr;</a>
    </div>

    <table style="width:100%;border-collapse:collapse;font-size:14px;margin-bottom:20px">
      <tbody>
        ${detailRow('University', escapeHtml(req.universityName))}
        ${req.matricOrHostel ? detailRow('Campus Collection Point', escapeHtml(req.matricOrHostel)) : ''}
        ${detailRow('Pickup Origin', escapeHtml(req.pickupOrigin))}
        ${detailRow('Sender Contact', `${escapeHtml(req.senderName)} (${escapeHtml(req.senderPhone)})`)}
        ${detailRow('Package', `${escapeHtml(req.packageCategory)}${req.isFragile ? ' (FRAGILE)' : ''} — ${escapeHtml(req.packageDescription)}`)}
        ${detailRow('Declared Weight', `${escapeHtml(req.weightKg)} kg`)}
        ${detailRow('Estimated Fee', `${formattedPrice} (Subject to intake scale check)`)}
        ${detailRow('Payment Mode', escapeHtml(paymentLabel))}
      </tbody>
    </table>

    <p style="color:#6b7280;font-size:13px">Questions? Reply to <a href="mailto:hello@fraogo.com" style="color:#C23B11">hello@fraogo.com</a> with your waybill reference.</p>
  `)

  await sendEmail({
    to: req.studentEmail,
    subject: `FRAOGO Waybill ${req.trackingNumber} — ${req.universityName}`,
    html,
  })

  await sendEmail({
    to: ADMIN_EMAIL,
    cc: ADMIN_EMAIL_CC,
    subject: `[FRAOGO Campus] ${req.universityName} — ${req.studentName} (${req.trackingNumber})`,
    html: emailLayout(`
      <h2 style="color:#0C1829">New Campus Waybill Logged</h2>
      <table style="width:100%;border-collapse:collapse;font-size:14px">
        <tbody>
          ${detailRow('Waybill #', escapeHtml(req.trackingNumber))}
          ${detailRow('Release PIN', escapeHtml(req.collectionPin))}
          ${detailRow('Student', `${escapeHtml(req.studentName)} — ${escapeHtml(req.studentEmail)} — ${escapeHtml(req.studentPhone)}`)}
          ${detailRow('University', escapeHtml(req.universityName))}
          ${detailRow('Drop-off / Hostel', escapeHtml(req.matricOrHostel || 'Campus Gate'))}
          ${detailRow('Pickup Origin', escapeHtml(req.pickupOrigin))}
          ${detailRow('Sender', `${escapeHtml(req.senderName)} — ${escapeHtml(req.senderPhone)}`)}
          ${detailRow('Package', `${escapeHtml(req.packageCategory)}${req.isFragile ? ' [FRAGILE]' : ''}: ${escapeHtml(req.packageDescription)}`)}
          ${detailRow('Weight / Est. Price', `${escapeHtml(req.weightKg)} kg · ${formattedPrice}`)}
          ${detailRow('Payment Method', escapeHtml(paymentLabel))}
        </tbody>
      </table>
    `),
  })
}

// ─── Procurement ──────────────────────────────────────────────────────────────

export async function sendProcurementConfirmation(order: {
  customerName: string
  customerEmail: string
  customerPhone: string
  type: string
  items: Array<{
    name: string
    specification: string
    quantity: number
    deliveryMode: string
    deliveryAddress?: string
  }>
}) {
  const itemRows = order.items
    .map(
      (item, i) => `
      <tr style="background:${i % 2 === 0 ? '#f9fafb' : '#ffffff'}">
        <td style="padding:10px 12px;border:1px solid #e5e7eb">${escapeHtml(item.name)}</td>
        <td style="padding:10px 12px;border:1px solid #e5e7eb">${escapeHtml(item.specification)}</td>
        <td style="padding:10px 12px;border:1px solid #e5e7eb;text-align:center">${escapeHtml(item.quantity)}</td>
        <td style="padding:10px 12px;border:1px solid #e5e7eb">${escapeHtml(item.deliveryMode)}${item.deliveryAddress ? ` — ${escapeHtml(item.deliveryAddress)}` : ''}</td>
      </tr>`
    )
    .join('')

  const html = emailLayout(`
    <h2 style="color:#0E2A82;margin-bottom:8px">We've received your order!</h2>
    <p style="color:#374151;margin-bottom:24px">Hi <strong>${escapeHtml(order.customerName)}</strong>, thank you for placing an order with FRAOGO. Our team will review your request and contact you within <strong>24–48 hours</strong> to discuss next steps.</p>
    
    <div style="background:#EEF2FF;border:1px solid #C7D7FE;padding:16px;margin-bottom:24px;border-radius:6px">
      <p style="margin:0;font-size:14px;color:#0E2A82"><strong>Order Type:</strong> ${order.type === 'nigeria' ? 'Nigeria Order' : 'International Order'}</p>
      <p style="margin:4px 0 0;font-size:14px;color:#0E2A82"><strong>Contact:</strong> ${escapeHtml(order.customerPhone)}</p>
    </div>

    <h3 style="color:#0E2A82;margin-bottom:12px">Order Summary</h3>
    <table style="width:100%;border-collapse:collapse;font-size:14px;margin-bottom:24px">
      <thead>
        <tr style="background:#0E2A82;color:#ffffff">
          <th style="padding:10px 12px;text-align:left;border:1px solid #0E2A82">Item Name</th>
          <th style="padding:10px 12px;text-align:left;border:1px solid #0E2A82">Specification</th>
          <th style="padding:10px 12px;text-align:center;border:1px solid #0E2A82">Qty</th>
          <th style="padding:10px 12px;text-align:left;border:1px solid #0E2A82">Delivery Mode</th>
        </tr>
      </thead>
      <tbody>${itemRows}</tbody>
    </table>

    <p style="color:#6b7280;font-size:14px">If you have any questions, reply to this email or call us at ${escapeHtml(process.env.FRAOGO_PHONE ?? 'our contact number')}.</p>
  `)

  await sendEmail({
    to: order.customerEmail,
    subject: 'FRAOGO — We\'ve received your order',
    html,
  })

  const adminHtml = emailLayout(`
    <h2 style="color:#0E2A82">New Procurement Order</h2>
    <p><strong>Customer:</strong> ${escapeHtml(order.customerName)}<br>
    <strong>Email:</strong> ${escapeHtml(order.customerEmail)}<br>
    <strong>Phone:</strong> ${escapeHtml(order.customerPhone)}<br>
    <strong>Type:</strong> ${escapeHtml(order.type)}</p>
    <h3 style="color:#0E2A82">Items</h3>
    <table style="width:100%;border-collapse:collapse;font-size:14px">
      <thead>
        <tr style="background:#0E2A82;color:#fff">
          <th style="padding:8px;border:1px solid #0E2A82;text-align:left">Item</th>
          <th style="padding:8px;border:1px solid #0E2A82;text-align:left">Spec</th>
          <th style="padding:8px;border:1px solid #0E2A82">Qty</th>
          <th style="padding:8px;border:1px solid #0E2A82;text-align:left">Delivery</th>
        </tr>
      </thead>
      <tbody>${itemRows}</tbody>
    </table>
  `)

  await sendEmail({
    to: ADMIN_EMAIL,
    cc: ADMIN_EMAIL_CC,
    subject: `[FRAOGO] New Procurement Order — ${order.customerName}`,
    html: adminHtml,
  })
}

// ─── Delivery ─────────────────────────────────────────────────────────────────

export async function sendDeliveryConfirmation(req: {
  senderName: string
  senderEmail: string
  senderPhone: string
  type: string
  itemDescription: string
  itemWeight: number
  weightUnit: string
  destination: string
  receiverName: string
  receiverContact: string
}) {
  const html = emailLayout(`
    <h2 style="color:#0E2A82">Delivery Request Received</h2>
    <p>Hi <strong>${escapeHtml(req.senderName)}</strong>, we've received your delivery request. Our team will reach out shortly.</p>
    <table style="width:100%;border-collapse:collapse;font-size:14px;margin-top:16px">
      <tbody>
        ${detailRow('Type', req.type === 'local' ? 'Local Delivery' : 'International Delivery')}
        ${detailRow('Item Description', escapeHtml(req.itemDescription))}
        ${detailRow('Weight', `${escapeHtml(req.itemWeight)} ${escapeHtml(req.weightUnit)}`)}
        ${detailRow('Destination', escapeHtml(req.destination))}
        ${detailRow('Receiver', escapeHtml(req.receiverName))}
        ${detailRow('Receiver Contact', escapeHtml(req.receiverContact))}
      </tbody>
    </table>
    <div style="background:#fef3c7;border:1px solid #fde68a;padding:12px;margin-top:20px;border-radius:6px">
      <p style="margin:0;font-size:13px;color:#92400e">Receiver must come with a valid means of identification upon collection.</p>
    </div>
  `)

  await sendEmail({ to: req.senderEmail, subject: 'FRAOGO — Delivery Request Received', html })
  await sendEmail({
    to: ADMIN_EMAIL,
    cc: ADMIN_EMAIL_CC,
    subject: `[FRAOGO] New Delivery Request — ${req.senderName}`,
    html: emailLayout(`
      <h2 style="color:#0E2A82">New Delivery Request</h2>
      <table style="width:100%;border-collapse:collapse;font-size:14px">
        <tbody>
          ${detailRow('Sender', `${escapeHtml(req.senderName)} — ${escapeHtml(req.senderEmail)} — ${escapeHtml(req.senderPhone)}`)}
          ${detailRow('Type', escapeHtml(req.type))}
          ${detailRow('Item', escapeHtml(req.itemDescription))}
          ${detailRow('Weight', `${escapeHtml(req.itemWeight)} ${escapeHtml(req.weightUnit)}`)}
          ${detailRow('Destination', escapeHtml(req.destination))}
          ${detailRow('Receiver', `${escapeHtml(req.receiverName)} — ${escapeHtml(req.receiverContact)}`)}
        </tbody>
      </table>
    `),
  })
}

// ─── Relocation ───────────────────────────────────────────────────────────────

export async function sendRelocationConfirmation(req: {
  customerName: string
  customerEmail: string
  customerPhone: string
  pickupLocation: string
  destination: string
  itemsList: string
  itemDescription: string
  transportBy: string
}) {
  const html = emailLayout(`
    <h2 style="color:#0E2A82">Relocation Request Received</h2>
    <p>Hi <strong>${escapeHtml(req.customerName)}</strong>, we've received your relocation request.</p>
    <table style="width:100%;border-collapse:collapse;font-size:14px;margin-top:16px">
      <tbody>
        ${detailRow('Pick-up Location', escapeHtml(req.pickupLocation))}
        ${detailRow('Destination', escapeHtml(req.destination))}
        ${detailRow('Items to Move', escapeHtml(req.itemsList))}
        ${detailRow('Description', escapeHtml(req.itemDescription))}
        ${detailRow('Transport', req.transportBy === 'fraogo' ? 'FRAOGO provides transport' : 'Customer arranges transport')}
      </tbody>
    </table>
    <p style="margin-top:16px;color:#6b7280;font-size:14px">Our team will contact you within 24–48 hours to confirm details and provide a quote.</p>
  `)

  await sendEmail({ to: req.customerEmail, subject: 'FRAOGO — Relocation Request Received', html })
  await sendEmail({
    to: ADMIN_EMAIL,
    cc: ADMIN_EMAIL_CC,
    subject: `[FRAOGO] New Relocation Request — ${req.customerName}`,
    html: emailLayout(`
      <h2 style="color:#0E2A82">New Relocation Request</h2>
      <table style="width:100%;border-collapse:collapse;font-size:14px">
        <tbody>
          ${detailRow('Customer', `${escapeHtml(req.customerName)} — ${escapeHtml(req.customerEmail)} — ${escapeHtml(req.customerPhone)}`)}
          ${detailRow('Pick-up', escapeHtml(req.pickupLocation))}
          ${detailRow('Destination', escapeHtml(req.destination))}
          ${detailRow('Items', escapeHtml(req.itemsList))}
          ${detailRow('Description', escapeHtml(req.itemDescription))}
          ${detailRow('Transport', escapeHtml(req.transportBy))}
        </tbody>
      </table>
    `),
  })
}

// ─── Vendor Registration ──────────────────────────────────────────────────────

export async function sendVendorRegistrationConfirmation(vendor: {
  businessName: string
  email: string
  businessType: string
  location: string
}) {
  const html = emailLayout(`
    <h2 style="color:#0E2A82">Vendor Application Received</h2>
    <p>Hi <strong>${escapeHtml(vendor.businessName)}</strong>, thank you for applying to join the FRAOGO vendor network.</p>
    <p>Your application is currently <strong>under review</strong>. We'll notify you once it's been approved, which typically takes 1–3 business days.</p>
    <table style="width:100%;border-collapse:collapse;font-size:14px;margin-top:16px">
      <tbody>
        ${detailRow('Business Name', escapeHtml(vendor.businessName))}
        ${detailRow('Service Type', escapeHtml(vendor.businessType))}
        ${detailRow('Location', escapeHtml(vendor.location))}
      </tbody>
    </table>
    <div style="background:#EEF2FF;border:1px solid #C7D7FE;padding:16px;margin-top:20px;border-radius:6px">
      <p style="margin:0;font-size:13px;color:#0E2A82">By joining FRAOGO, you agreed that FRAOGO takes 10% of the total bargain as a service fee, and that you will not negotiate with customers directly outside the FRAOGO platform.</p>
    </div>
  `)

  await sendEmail({
    to: vendor.email,
    subject: 'FRAOGO — Vendor Application Received',
    html,
  })
}

export async function sendVendorAdminNotification(vendor: {
  businessName: string
  email: string
  businessType: string
  location: string
  phone: string
  ninDocumentUrl: string
}) {
  const html = emailLayout(`
    <h2 style="color:#0E2A82">New Vendor Application</h2>
    <table style="width:100%;border-collapse:collapse;font-size:14px">
      <tbody>
        ${detailRow('Business Name', escapeHtml(vendor.businessName))}
        ${detailRow('Email', escapeHtml(vendor.email))}
        ${detailRow('Phone', escapeHtml(vendor.phone))}
        ${detailRow('Service Type', escapeHtml(vendor.businessType))}
        ${detailRow('Location', escapeHtml(vendor.location))}
        ${detailRow('NIN Document', escapeHtml(vendor.ninDocumentUrl))}
      </tbody>
    </table>
    <p style="margin-top:16px"><a href="${process.env.NEXTAUTH_URL ?? ''}/admin/vendors" style="background:#1B4AD4;color:#fff;padding:10px 20px;text-decoration:none;border-radius:6px;display:inline-block">Review in Admin Panel</a></p>
  `)

  await sendEmail({
    to: ADMIN_EMAIL,
    cc: ADMIN_EMAIL_CC,
    subject: `[FRAOGO] New Vendor Application — ${vendor.businessName}`,
    html,
  })
}

export async function sendVendorApprovalWithMagicLink(vendor: {
  businessName: string
  email: string
  magicLinkUrl: string
}) {
  const html = emailLayout(`
    <h2 style="color:#0E2A82">Your Application Has Been Approved</h2>
    <p>Hi <strong>${escapeHtml(vendor.businessName)}</strong>, congratulations! Your vendor application has been approved by FRAOGO.</p>
    <p>You can now access your vendor dashboard to upload portfolio images that customers will see when browsing vendors.</p>
    <p style="margin:24px 0;text-align:center">
      <a href="${escapeHtml(vendor.magicLinkUrl)}" style="background:#1B4AD4;color:#fff;padding:14px 32px;text-decoration:none;border-radius:8px;display:inline-block;font-size:16px;font-weight:600">Access My Dashboard</a>
    </p>
    <div style="background:#fef3c7;border:1px solid #fde68a;padding:12px;border-radius:6px">
      <p style="margin:0;font-size:13px;color:#92400e">This link expires in 7 days. If it expires, contact us to get a new link.</p>
    </div>
  `)

  await sendEmail({
    to: vendor.email,
    subject: 'FRAOGO — Your Vendor Application is Approved',
    html,
  })
}

// ─── Vendor Request ───────────────────────────────────────────────────────────

export async function sendVendorRequestNotification(data: {
  vendorEmail: string
  vendorBusinessName: string
  customerName: string
  customerEmail: string
  customerPhone: string
  eventDate?: Date
  description: string
  budget?: string
}) {
  const html = emailLayout(`
    <h2 style="color:#0E2A82">New Customer Request</h2>
    <p>Hi <strong>${escapeHtml(data.vendorBusinessName)}</strong>, a customer has requested your services through FRAOGO.</p>
    <table style="width:100%;border-collapse:collapse;font-size:14px;margin-top:16px">
      <tbody>
        ${detailRow('Customer Name', escapeHtml(data.customerName))}
        ${detailRow('Customer Email', escapeHtml(data.customerEmail))}
        ${detailRow('Customer Phone', escapeHtml(data.customerPhone))}
        ${data.eventDate ? detailRow('Event Date', escapeHtml(new Date(data.eventDate).toLocaleDateString('en-NG', { dateStyle: 'full' }))) : ''}
        ${detailRow('Description', escapeHtml(data.description))}
        ${data.budget ? detailRow('Budget', escapeHtml(data.budget)) : ''}
      </tbody>
    </table>
    <div style="background:#EEF2FF;border:1px solid #C7D7FE;padding:16px;margin-top:20px;border-radius:6px">
      <p style="margin:0;font-size:13px;color:#0E2A82">FRAOGO will facilitate the connection. Please do not negotiate directly with the customer outside the FRAOGO platform.</p>
    </div>
  `)

  await sendEmail({
    to: data.vendorEmail,
    subject: `FRAOGO — New Customer Request from ${data.customerName}`,
    html,
  })
}

export async function sendVendorRequestCustomerAck(data: {
  customerName: string
  customerEmail: string
  vendorBusinessName: string
}) {
  const html = emailLayout(`
    <h2 style="color:#0E2A82">Request Sent Successfully</h2>
    <p>Hi <strong>${escapeHtml(data.customerName)}</strong>, your request has been sent to <strong>${escapeHtml(data.vendorBusinessName)}</strong>.</p>
    <p>FRAOGO will facilitate the connection and our team will reach out to you shortly to confirm the arrangement.</p>
    <div style="background:#fef3c7;border:1px solid #fde68a;padding:12px;border-radius:6px;margin-top:16px">
      <p style="margin:0;font-size:13px;color:#92400e">Remember: All transactions are mediated through FRAOGO. Do not make direct payments to vendors outside the FRAOGO platform.</p>
    </div>
  `)

  await sendEmail({
    to: data.customerEmail,
    subject: `FRAOGO — Your Request to ${data.vendorBusinessName} Has Been Sent`,
    html,
  })
}

// ─── Supply Order ─────────────────────────────────────────────────────────────

export async function sendSupplyOrderConfirmation(order: {
  customerName: string
  customerEmail: string
  customerPhone: string
  destination: string
  preferredDate: Date
  items: Array<{ name: string; quantity: number; unit: string }>
}) {
  const itemRows = order.items
    .map(
      (item) => `
    <tr>
      <td style="padding:8px 12px;border:1px solid #e5e7eb">${escapeHtml(item.name)}</td>
      <td style="padding:8px 12px;border:1px solid #e5e7eb;text-align:center">${escapeHtml(item.quantity)}</td>
      <td style="padding:8px 12px;border:1px solid #e5e7eb">${escapeHtml(item.unit)}</td>
    </tr>`
    )
    .join('')

  const html = emailLayout(`
    <h2 style="color:#0E2A82">Supply Order Received</h2>
    <p>Hi <strong>${escapeHtml(order.customerName)}</strong>, we've received your supply order.</p>
    <table style="width:100%;border-collapse:collapse;font-size:14px;margin-top:16px;margin-bottom:16px">
      <thead>
        <tr style="background:#0E2A82;color:#fff">
          <th style="padding:8px 12px;text-align:left;border:1px solid #0E2A82">Item</th>
          <th style="padding:8px 12px;text-align:center;border:1px solid #0E2A82">Qty</th>
          <th style="padding:8px 12px;text-align:left;border:1px solid #0E2A82">Unit</th>
        </tr>
      </thead>
      <tbody>${itemRows}</tbody>
    </table>
    <table style="width:100%;border-collapse:collapse;font-size:14px">
      <tbody>
        ${detailRow('Delivery Address', escapeHtml(order.destination))}
        ${detailRow('Preferred Date', escapeHtml(new Date(order.preferredDate).toLocaleDateString('en-NG', { dateStyle: 'full' })))}
      </tbody>
    </table>
    <p style="margin-top:16px;color:#6b7280;font-size:14px">Our team will contact you to confirm your order and arrange payment.</p>
  `)

  await sendEmail({ to: order.customerEmail, subject: 'FRAOGO — Supply Order Received', html })
  await sendEmail({
    to: ADMIN_EMAIL,
    cc: ADMIN_EMAIL_CC,
    subject: `[FRAOGO] New Supply Order — ${order.customerName}`,
    html: emailLayout(`
      <h2 style="color:#0E2A82">New Supply Order</h2>
      <p><strong>Customer:</strong> ${escapeHtml(order.customerName)} — ${escapeHtml(order.customerEmail)} — ${escapeHtml(order.customerPhone)}</p>
      <p><strong>Destination:</strong> ${escapeHtml(order.destination)}</p>
      <p><strong>Preferred Date:</strong> ${escapeHtml(new Date(order.preferredDate).toLocaleDateString('en-NG', { dateStyle: 'full' }))}</p>
      <table style="width:100%;border-collapse:collapse;font-size:14px">
        <thead>
          <tr style="background:#0E2A82;color:#fff">
            <th style="padding:8px;text-align:left;border:1px solid #0E2A82">Item</th>
            <th style="padding:8px;text-align:center;border:1px solid #0E2A82">Qty</th>
            <th style="padding:8px;text-align:left;border:1px solid #0E2A82">Unit</th>
          </tr>
        </thead>
        <tbody>${itemRows}</tbody>
      </table>
    `),
  })
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function detailRow(label: string, value: string) {
  return `
  <tr>
    <td style="padding:8px 12px;border:1px solid #e5e7eb;font-weight:600;background:#f9fafb;width:35%;color:#374151;white-space:nowrap">${label}</td>
    <td style="padding:8px 12px;border:1px solid #e5e7eb;color:#111827">${value}</td>
  </tr>`
}

function emailLayout(content: string) {
  return `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#f3f4f6;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f3f4f6;padding:40px 0">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 4px 6px rgba(0,0,0,0.05)">
          <tr>
            <td style="background:linear-gradient(135deg,#0E2A82 0%,#1B4AD4 100%);padding:32px 40px;text-align:center">
              <h1 style="margin:0;color:#ffffff;font-size:28px;font-weight:800;letter-spacing:-0.5px">FRAOGO</h1>
              <p style="margin:6px 0 0;color:#BFDBFE;font-size:13px">Campus Delivery · Procurement · Logistics</p>
            </td>
          </tr>
          <tr>
            <td style="padding:40px">
              ${content}
            </td>
          </tr>
          <tr>
            <td style="background:#f9fafb;padding:24px 40px;border-top:1px solid #e5e7eb">
              <p style="margin:0;font-size:12px;color:#9ca3af;text-align:center">
                FRAOGO · ${escapeHtml(process.env.FRAOGO_ADDRESS ?? 'Nigeria')} ${process.env.FRAOGO_PHONE ? `· ${escapeHtml(process.env.FRAOGO_PHONE)}` : ''}<br>
                ${process.env.FRAOGO_RC_NUMBER ? `RC: ${escapeHtml(process.env.FRAOGO_RC_NUMBER)}` : ''}
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`
}
