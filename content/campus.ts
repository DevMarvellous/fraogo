export interface UniversityConfig {
  id: string
  shortName: string
  name: string
  city: string
  state: string
  region: 'Lagos' | 'South-West' | 'Abuja (FCT)' | 'South-South' | 'South-East'
  dropoffPoint: string
  dispatchDays: string
  baseFee: number
  ratePerKg: number
  active: boolean
}

export interface CampusPricingConfig {
  useUniformRates: boolean
  defaultBaseFee: number
  defaultRatePerKg: number
  minWeightKg: number
  maxWeightKg: number
  universityOverrides?: Record<string, { baseFee?: number; ratePerKg?: number; active?: boolean }>
}

export const DEFAULT_CAMPUS_PRICING: CampusPricingConfig = {
  useUniformRates: false,
  defaultBaseFee: 2500,
  defaultRatePerKg: 850,
  minWeightKg: 0.5,
  maxWeightKg: 50,
}

export const CAMPUS_UNIVERSITIES: UniversityConfig[] = [
  {
    id: 'unilag',
    shortName: 'UNILAG',
    name: 'University of Lagos',
    city: 'Akoka, Yaba',
    state: 'Lagos',
    region: 'Lagos',
    dropoffPoint: 'UNILAG Main Gate / New Hall Cab Park',
    dispatchDays: 'Tue, Thu & Sat',
    baseFee: 1800,
    ratePerKg: 650,
    active: true,
  },
  {
    id: 'covenant',
    shortName: 'Covenant',
    name: 'Covenant University',
    city: 'Ota',
    state: 'Ogun',
    region: 'South-West',
    dropoffPoint: 'Canaanland Main Gate Parcel Desk',
    dispatchDays: 'Wed & Sat',
    baseFee: 2500,
    ratePerKg: 800,
    active: true,
  },
  {
    id: 'babcock',
    shortName: 'Babcock',
    name: 'Babcock University',
    city: 'Ilishan-Remo',
    state: 'Ogun',
    region: 'South-West',
    dropoffPoint: 'Babcock Main Gate Security Desk',
    dispatchDays: 'Wed & Sat',
    baseFee: 2500,
    ratePerKg: 800,
    active: true,
  },
  {
    id: 'pau',
    shortName: 'PAU',
    name: 'Pan-Atlantic University',
    city: 'Ibeju-Lekki',
    state: 'Lagos',
    region: 'Lagos',
    dropoffPoint: 'PAU Main Campus Gate',
    dispatchDays: 'Tue & Fri',
    baseFee: 2200,
    ratePerKg: 700,
    active: true,
  },
  {
    id: 'lasu',
    shortName: 'LASU',
    name: 'Lagos State University',
    city: 'Ojo',
    state: 'Lagos',
    region: 'Lagos',
    dropoffPoint: 'LASU Ojo Main Gate',
    dispatchDays: 'Tue, Thu & Sat',
    baseFee: 1800,
    ratePerKg: 650,
    active: true,
  },
  {
    id: 'ui',
    shortName: 'UI',
    name: 'University of Ibadan',
    city: 'Ibadan',
    state: 'Oyo',
    region: 'South-West',
    dropoffPoint: 'UI Main Gate',
    dispatchDays: 'Wed & Sat',
    baseFee: 2800,
    ratePerKg: 850,
    active: true,
  },
  {
    id: 'oau',
    shortName: 'OAU',
    name: 'Obafemi Awolowo University',
    city: 'Ile-Ife',
    state: 'Osun',
    region: 'South-West',
    dropoffPoint: 'OAU Main Campus Gate',
    dispatchDays: 'Thu & Sat',
    baseFee: 3200,
    ratePerKg: 950,
    active: true,
  },
  {
    id: 'redeemers',
    shortName: "Redeemer's",
    name: "Redeemer's University",
    city: 'Ede',
    state: 'Osun',
    region: 'South-West',
    dropoffPoint: 'RUN Main Gate Reception',
    dispatchDays: 'Thu & Sat',
    baseFee: 3200,
    ratePerKg: 950,
    active: true,
  },
  {
    id: 'bowen',
    shortName: 'Bowen',
    name: 'Bowen University',
    city: 'Iwo',
    state: 'Osun',
    region: 'South-West',
    dropoffPoint: 'Bowen Main Gate',
    dispatchDays: 'Thu & Sat',
    baseFee: 3200,
    ratePerKg: 950,
    active: true,
  },
  {
    id: 'abuad',
    shortName: 'ABUAD',
    name: 'Afe Babalola University',
    city: 'Ado-Ekiti',
    state: 'Ekiti',
    region: 'South-West',
    dropoffPoint: 'ABUAD Main Gate Parcel Desk',
    dispatchDays: 'Fri & Sat',
    baseFee: 3500,
    ratePerKg: 1050,
    active: true,
  },
  {
    id: 'nile',
    shortName: 'Nile',
    name: 'Nile University of Nigeria',
    city: 'Jabi',
    state: 'Abuja (FCT)',
    region: 'Abuja (FCT)',
    dropoffPoint: 'Nile University Main Gate',
    dispatchDays: 'Wed & Sat',
    baseFee: 3000,
    ratePerKg: 900,
    active: true,
  },
  {
    id: 'baze',
    shortName: 'Baze',
    name: 'Baze University',
    city: 'Jabi',
    state: 'Abuja (FCT)',
    region: 'Abuja (FCT)',
    dropoffPoint: 'Baze University Main Gate',
    dispatchDays: 'Wed & Sat',
    baseFee: 3000,
    ratePerKg: 900,
    active: true,
  },
  {
    id: 'uniben',
    shortName: 'UNIBEN',
    name: 'University of Benin',
    city: 'Ugbowo',
    state: 'Edo',
    region: 'South-South',
    dropoffPoint: 'UNIBEN Ugbowo Main Gate',
    dispatchDays: 'Fri',
    baseFee: 3500,
    ratePerKg: 1050,
    active: true,
  },
  {
    id: 'unn',
    shortName: 'UNN',
    name: 'University of Nigeria, Nsukka',
    city: 'Nsukka',
    state: 'Enugu',
    region: 'South-East',
    dropoffPoint: 'UNN Main Gate',
    dispatchDays: 'Fri',
    baseFee: 3800,
    ratePerKg: 1150,
    active: true,
  },
]

export const PICKUP_SOURCE_OPTIONS = [
  {
    value: 'home_sender',
    label: 'From Parent / Home',
    hint: 'Pickup from a family home or drop-off at our city hub',
    originPlaceholder: 'e.g. 14 Admiralty Way, Lekki Phase 1, Lagos',
  },
  {
    value: 'park_waybill',
    label: 'Motor Park Waybill',
    hint: 'Collect a waybill already sent to GIGM, Peace Mass, Jibowu, Utako, etc.',
    originPlaceholder: 'e.g. GIGM Terminal Jibowu, Lagos (include waybill ref if ready)',
  },
  {
    value: 'online_vendor',
    label: 'Online / IG Vendor',
    hint: 'Receive an order from a store or vendor and deliver to campus',
    originPlaceholder: 'e.g. Vendor pickup in Ikeja, Lagos',
  },
] as const

export const PACKAGE_CATEGORIES = [
  { value: 'foodstuff', label: 'Foodstuff & Provisions', detail: 'Dry groceries, cereal, sealed items' },
  { value: 'clothes_personal', label: 'Clothes & Personal Items', detail: 'Clothing, shoes, bedding, toiletries' },
  { value: 'books_documents', label: 'Books & Documents', detail: 'Textbooks, printed materials, files' },
  { value: 'electronics', label: 'Gadgets & Accessories', detail: 'Laptops, phones, accessories (cushioned)' },
  { value: 'mixed_care_pack', label: 'Mixed Student Care Box', detail: 'Combined carton from home or store' },
] as const

export const WEIGHT_PRESETS = [
  { kg: 1, label: '1 kg', example: 'Envelope / small gadget' },
  { kg: 3, label: '3 kg', example: 'Shoebox / backpack' },
  { kg: 5, label: '5 kg', example: 'Provision bag' },
  { kg: 10, label: '10 kg', example: 'Medium carton' },
  { kg: 20, label: '20 kg', example: 'Full semester box' },
] as const

export function resolveUniversityRates(
  university: UniversityConfig,
  pricing: CampusPricingConfig = DEFAULT_CAMPUS_PRICING
): { baseFee: number; ratePerKg: number; active: boolean } {
  const override = pricing.universityOverrides?.[university.id]
  const active = override?.active ?? university.active

  if (pricing.useUniformRates) {
    return {
      baseFee: pricing.defaultBaseFee,
      ratePerKg: pricing.defaultRatePerKg,
      active,
    }
  }

  return {
    baseFee: override?.baseFee ?? university.baseFee,
    ratePerKg: override?.ratePerKg ?? university.ratePerKg,
    active,
  }
}

export function calculateCampusEstimate(
  weightKg: number,
  baseFee: number,
  ratePerKg: number
): { billableWeightKg: number; weightCharge: number; total: number } {
  const safeWeight = Number.isFinite(weightKg) && weightKg > 0 ? Math.max(0.5, weightKg) : 0.5
  const billableWeightKg = Math.round(safeWeight * 10) / 10
  const weightCharge = Math.round(billableWeightKg * ratePerKg)
  const total = Math.round(baseFee + weightCharge)
  return { billableWeightKg, weightCharge, total }
}

export function formatNaira(amount: number): string {
  return `₦${Math.round(amount).toLocaleString('en-NG')}`
}
