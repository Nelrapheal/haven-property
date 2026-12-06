import {
  AVAILABILITY_LABELS,
  Enquiry,
  FacilityKey,
  InspectionRequest,
  PAYMENT_PERIOD_LABELS,
  Property,
  PROPERTY_CATEGORY_LABELS,
  PropertyFilters,
} from './types';

export function formatNaira(amount: number): string {
  if (!Number.isFinite(amount)) return '₦0';
  return `₦${Math.round(amount).toLocaleString('en-NG')}`;
}

export function formatPriceLabel(property: Pick<Property, 'price' | 'transactionType' | 'paymentPeriod'>): string {
  const formatted = formatNaira(property.price);
  if (property.transactionType === 'sale') {
    return formatted;
  }
  const period = property.paymentPeriod || 'year';
  return `${formatted} / ${period === '6-months' ? '6 months' : period}`;
}

export interface FeeLineItem {
  key: 'serviceCharge' | 'cautionFee' | 'agencyFee' | 'legalFee' | 'other';
  label: string;
  amount: number | null;
  applicable: boolean;
}

export interface MoveInBreakdown {
  baseLabel: string;
  baseAmount: number;
  periodLabel: string;
  items: FeeLineItem[];
  additionalChargesTotal: number | null;
  totalMoveInCost: number | null;
  hasMissingApplicableFee: boolean;
}

export function calculateMoveInBreakdown(property: Property): MoveInBreakdown {
  const fees = property.fees || {};
  const applicable = new Set(fees.applicableFees ?? []);

  const candidates: Array<{
    key: FeeLineItem['key'];
    label: string;
    value: number | null | undefined;
  }> = [
    { key: 'serviceCharge', label: 'Service charge', value: fees.serviceCharge },
    { key: 'cautionFee', label: 'Caution fee (refundable)', value: fees.cautionFee },
    { key: 'agencyFee', label: 'Agency fee', value: fees.agencyFee },
    { key: 'legalFee', label: 'Legal / agreement fee', value: fees.legalFee },
    {
      key: 'other',
      label: fees.otherFeeLabel?.trim() || 'Other applicable charges',
      value: fees.otherFeeAmount,
    },
  ];

  const items: FeeLineItem[] = [];
  let hasMissingApplicableFee = false;
  let runningAdditional = 0;

  for (const item of candidates) {
    const hasNumericValue = typeof item.value === 'number' && Number.isFinite(item.value) && item.value >= 0;
    const isApplicable = applicable.has(item.key) || hasNumericValue;

    if (!isApplicable) continue;

    if (!hasNumericValue) {
      hasMissingApplicableFee = true;
      items.push({
        key: item.key,
        label: item.label,
        amount: null,
        applicable: true,
      });
    } else {
      const num = item.value as number;
      runningAdditional += num;
      items.push({
        key: item.key,
        label: item.label,
        amount: num,
        applicable: true,
      });
    }
  }

  const additionalChargesTotal = hasMissingApplicableFee ? null : runningAdditional;
  const totalMoveInCost =
    hasMissingApplicableFee || !Number.isFinite(property.price)
      ? null
      : property.price + runningAdditional;

  return {
    baseLabel: property.transactionType === 'sale' ? 'Asking price' : 'Base rent',
    baseAmount: property.price,
    periodLabel:
      property.transactionType === 'sale'
        ? 'Outright purchase'
        : PAYMENT_PERIOD_LABELS[property.paymentPeriod || 'year'],
    items,
    additionalChargesTotal,
    totalMoveInCost,
    hasMissingApplicableFee,
  };
}

export function filterAndSortProperties(
  properties: Property[],
  filters: PropertyFilters,
  options: { includeUnpublished?: boolean } = {}
): Property[] {
  const query = (filters.query || '').trim().toLowerCase();
  const availabilityMode = filters.availability ?? 'available-only';

  const filtered = properties.filter((item) => {
    if (!options.includeUnpublished && !item.published) return false;

    // Availability filtering: default active search only shows available or limited availability
    if (availabilityMode === 'available-only') {
      if (item.availability !== 'available' && item.availability !== 'limited') {
        return false;
      }
    } else if (availabilityMode === 'available') {
      if (item.availability !== 'available') return false;
    } else if (availabilityMode === 'limited') {
      if (item.availability !== 'limited') return false;
    }

    if (filters.transactionType && filters.transactionType !== 'all') {
      if (item.transactionType !== filters.transactionType) return false;
    }

    if (filters.location && filters.location !== 'all') {
      const locTarget = filters.location.toLowerCase();
      const matchesSlug = item.locationSlug.toLowerCase() === locTarget;
      const matchesArea = item.area.toLowerCase().includes(locTarget);
      const matchesCity = item.city.toLowerCase().includes(locTarget);
      if (!matchesSlug && !matchesArea && !matchesCity) return false;
    }

    if (filters.category && filters.category !== 'all') {
      if (filters.category === 'group-rooms') {
        if (item.category !== 'single-room' && item.category !== 'shared-room') return false;
      } else if (filters.category === 'group-flats') {
        if (
          item.category !== 'mini-flat' &&
          item.category !== 'one-bedroom' &&
          item.category !== 'two-bedroom' &&
          item.category !== 'three-bedroom'
        ) {
          return false;
        }
      } else if (item.category !== filters.category) {
        return false;
      }
    }

    if (typeof filters.minBudget === 'number' && Number.isFinite(filters.minBudget)) {
      if (item.price < filters.minBudget) return false;
    }

    if (typeof filters.maxBudget === 'number' && Number.isFinite(filters.maxBudget)) {
      if (item.price > filters.maxBudget) return false;
    }

    if (filters.facilities && filters.facilities.length > 0) {
      const hasAll = filters.facilities.every((f) => item.facilities.includes(f));
      if (!hasAll) return false;
    }

    if (query) {
      const categoryLabel = PROPERTY_CATEGORY_LABELS[item.category].toLowerCase();
      const haystack = [
        item.title,
        item.description,
        item.area,
        item.neighbourhood,
        item.city,
        item.state,
        categoryLabel,
        item.nearbyLandmarks || '',
        ...(item.otherFacilities || []),
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(query)) return false;
    }

    return true;
  });

  const sortBy = filters.sort ?? 'recent';
  return [...filtered].sort((a, b) => {
    if (sortBy === 'price-asc') return a.price - b.price;
    if (sortBy === 'price-desc') return b.price - a.price;
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });
}

export function normalizeNigerianPhone(rawPhone: string): string {
  const digits = rawPhone.replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('0') && digits.length === 11) {
    return `234${digits.slice(1)}`;
  }
  if (digits.startsWith('234')) {
    return digits;
  }
  if (digits.length === 10) {
    return `234${digits}`;
  }
  return digits;
}

export function buildWhatsAppUrl(phoneNumber: string, message: string): string {
  const normalized = normalizeNigerianPhone(phoneNumber);
  const encoded = encodeURIComponent(message.trim());
  if (!normalized) {
    return `https://wa.me/?text=${encoded}`;
  }
  return `https://wa.me/${normalized}?text=${encoded}`;
}

export function buildPropertyWhatsAppMessage(
  property: Pick<Property, 'title' | 'neighbourhood' | 'city' | 'slug' | 'price' | 'transactionType' | 'paymentPeriod'>,
  originUrl?: string
): string {
  const locationText = `${property.neighbourhood}, ${property.city}`;
  const priceText = formatPriceLabel(property);
  const propertyUrl = originUrl
    ? `${originUrl.replace(/\/$/, '')}/properties/${property.slug}`
    : `/properties/${property.slug}`;

  return `Hello, I saw your listing on Haven Property and would like to enquire about ${property.title} in ${locationText} (${priceText}). Is it still available? Link: ${propertyUrl}`;
}

export function buildInspectionWhatsAppMessage(
  property: Pick<Property, 'title' | 'neighbourhood' | 'city' | 'slug'>,
  originUrl?: string
): string {
  const locationText = `${property.neighbourhood}, ${property.city}`;
  const propertyUrl = originUrl
    ? `${originUrl.replace(/\/$/, '')}/properties/${property.slug}`
    : `/properties/${property.slug}`;

  return `Hello, I would like to request a physical inspection for ${property.title} in ${locationText} listed on Haven Property. Link: ${propertyUrl}`;
}

export function buildGeneralWhatsAppMessage(context?: 'general' | 'list-property' | 'agent-profile'): string {
  if (context === 'list-property') {
    return 'Hello Haven Property, I have a property I would like to discuss listing with your agency.';
  }
  if (context === 'agent-profile') {
    return 'Hello, I visited your agent profile on Haven Property and would like to discuss available properties.';
  }
  return 'Hello Haven Property, I am looking for a property and would like to speak with the agent about available options.';
}

export function slugifyTitle(title: string): string {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

export function ensureUniqueSlug(baseSlug: string, existingSlugs: string[]): string {
  const clean = baseSlug || 'property-listing';
  if (!existingSlugs.includes(clean)) return clean;
  let counter = 2;
  while (existingSlugs.includes(`${clean}-${counter}`)) {
    counter += 1;
  }
  return `${clean}-${counter}`;
}

export interface ValidationResult {
  valid: boolean;
  errors: Record<string, string>;
}

export function validateInspectionInput(input: {
  customerName?: string;
  phoneNumber?: string;
  email?: string;
  preferredDate?: string;
  preferredTime?: string;
}): ValidationResult {
  const errors: Record<string, string> = {};
  if (!input.customerName || input.customerName.trim().length < 2) {
    errors.customerName = 'Please enter your full name.';
  }
  const phoneDigits = (input.phoneNumber || '').replace(/\D/g, '');
  if (phoneDigits.length < 10 || phoneDigits.length > 15) {
    errors.phoneNumber = 'Please enter a valid Nigerian or international phone number.';
  }
  if (input.email && input.email.trim().length > 0) {
    const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email.trim());
    if (!emailValid) {
      errors.email = 'Please enter a valid email address.';
    }
  }
  if (!input.preferredDate || !/^\d{4}-\d{2}-\d{2}$/.test(input.preferredDate)) {
    errors.preferredDate = 'Please select a preferred inspection date.';
  }
  if (!input.preferredTime || input.preferredTime.trim().length < 2) {
    errors.preferredTime = 'Please select a preferred inspection time.';
  }
  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function validateEnquiryInput(input: {
  customerName?: string;
  phoneNumber?: string;
  email?: string;
  category?: string;
  message?: string;
}): ValidationResult {
  const errors: Record<string, string> = {};
  if (!input.customerName || input.customerName.trim().length < 2) {
    errors.customerName = 'Please enter your full name.';
  }
  const phoneDigits = (input.phoneNumber || '').replace(/\D/g, '');
  if (phoneDigits.length < 10 || phoneDigits.length > 15) {
    errors.phoneNumber = 'Please enter a valid phone number.';
  }
  if (input.email && input.email.trim().length > 0) {
    const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email.trim());
    if (!emailValid) {
      errors.email = 'Please enter a valid email address.';
    }
  }
  if (!input.message || input.message.trim().length < 10) {
    errors.message = 'Please share a brief message (at least 10 characters).';
  }
  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function computeDashboardMetrics(
  properties: Property[],
  enquiries: Enquiry[],
  inspections: InspectionRequest[]
) {
  const activeListings = properties.filter((p) => p.published);
  return {
    totalActiveListings: activeListings.length,
    totalListings: properties.length,
    availableCount: properties.filter((p) => p.availability === 'available' || p.availability === 'limited').length,
    reservedCount: properties.filter((p) => p.availability === 'reserved').length,
    rentedCount: properties.filter((p) => p.availability === 'rented').length,
    soldCount: properties.filter((p) => p.availability === 'sold').length,
    newEnquiriesCount: enquiries.filter((e) => e.status === 'new').length,
    pendingInspectionsCount: inspections.filter((i) => i.status === 'pending').length,
  };
}

export function getLocationStats(properties: Property[], locationSlug: string) {
  const active = properties.filter(
    (p) =>
      p.published &&
      p.locationSlug === locationSlug &&
      (p.availability === 'available' || p.availability === 'limited')
  );
  const prices = active.map((p) => p.price).filter((n) => Number.isFinite(n));
  const categories = Array.from(new Set(active.map((p) => PROPERTY_CATEGORY_LABELS[p.category])));
  return {
    activeCount: active.length,
    minPrice: prices.length > 0 ? Math.min(...prices) : null,
    maxPrice: prices.length > 0 ? Math.max(...prices) : null,
    categories,
  };
}

export function getAvailabilityDisplay(status: Property['availability']) {
  return AVAILABILITY_LABELS[status];
}

export function isValidHttpUrl(value: string | undefined | null): boolean {
  if (!value) return false;
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function getCoverImage(property: Pick<Property, 'images' | 'title'>): { url: string; alt: string } {
  const cover = property.images.find((img) => img.isCover) || property.images[0];
  if (!cover) {
    return {
      url: '/images/haven/living-room.jpg',
      alt: property.title,
    };
  }
  return { url: cover.url, alt: cover.alt || property.title };
}

export function formatShortDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString('en-NG', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export const FACILITY_KEYS: FacilityKey[] = [
  'water-supply',
  'electricity',
  'security',
  'parking',
  'fitted-kitchen',
  'private-bathroom',
  'wardrobe',
  'air-conditioning',
  'tiled-floors',
  'generator',
  'balcony',
  'borehole',
  'prepaid-meter',
  'gated-compound',
];
