export type TransactionType = 'rent' | 'sale';

export type PropertyCategory =
  | 'single-room'
  | 'shared-room'
  | 'self-contained'
  | 'mini-flat'
  | 'one-bedroom'
  | 'two-bedroom'
  | 'three-bedroom'
  | 'full-house'
  | 'commercial';

export type AvailabilityStatus =
  | 'available'
  | 'limited'
  | 'reserved'
  | 'rented'
  | 'sold'
  | 'unavailable';

export type PaymentPeriod = 'year' | 'month' | '6-months' | 'total';

export type FurnishingStatus = 'furnished' | 'semi-furnished' | 'unfurnished';

export type FacilityKey =
  | 'water-supply'
  | 'electricity'
  | 'security'
  | 'parking'
  | 'fitted-kitchen'
  | 'private-bathroom'
  | 'wardrobe'
  | 'air-conditioning'
  | 'tiled-floors'
  | 'generator'
  | 'balcony'
  | 'borehole'
  | 'prepaid-meter'
  | 'gated-compound';

export interface PropertyImage {
  id: string;
  url: string;
  alt: string;
  caption?: string;
  isCover?: boolean;
}

export interface PropertyFees {
  serviceCharge?: number | null;
  cautionFee?: number | null;
  agencyFee?: number | null;
  legalFee?: number | null;
  otherFeeLabel?: string;
  otherFeeAmount?: number | null;
  // Marks which fee categories apply to this specific property so total is only shown when all applicable amounts exist
  applicableFees?: Array<'serviceCharge' | 'cautionFee' | 'agencyFee' | 'legalFee' | 'other'>;
}

export interface Property {
  id: string;
  slug: string;
  title: string;
  description: string;
  transactionType: TransactionType;
  category: PropertyCategory;
  locationSlug: string;
  area: string;
  neighbourhood: string;
  city: string;
  state: string;
  nearbyLandmarks?: string;
  locationDescription?: string;
  mapEmbedUrl?: string;
  price: number;
  paymentPeriod?: PaymentPeriod;
  fees: PropertyFees;
  availability: AvailabilityStatus;
  showUnavailablePublicly: boolean;
  published: boolean;
  featured: boolean;
  bedrooms?: number | null;
  bathrooms?: number | null;
  toilets?: number | null;
  parkingSpaces?: number | null;
  furnishing?: FurnishingStatus;
  sizeSqm?: number | null;
  facilities: FacilityKey[];
  otherFacilities?: string[];
  images: PropertyImage[];
  videoUrl?: string;
  isDemoSample?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface LocationArea {
  id: string;
  slug: string;
  name: string;
  city: string;
  state: string;
  description: string;
  imageUrl: string;
  imageAlt: string;
  featured: boolean;
}

export interface AgentProfile {
  businessName: string;
  tagline: string;
  agentName: string;
  roleTitle: string;
  profilePhotoUrl: string;
  phoneNumber: string;
  whatsappNumber: string;
  email: string;
  officeAddress: string;
  businessDescription: string;
  servicesOffered: string[];
  serviceLocations: string[];
  businessHours: string;
  socialLinks: {
    instagram?: string;
    facebook?: string;
    linkedin?: string;
    x?: string;
  };
}

export type EnquiryCategory =
  | 'property-enquiry'
  | 'inspection-request'
  | 'property-availability'
  | 'general-question'
  | 'list-property';

export type EnquiryStatus = 'new' | 'contacted' | 'follow-up' | 'resolved';

export interface Enquiry {
  id: string;
  customerName: string;
  phoneNumber: string;
  email?: string;
  category: EnquiryCategory;
  propertyId?: string;
  propertyTitle?: string;
  propertySlug?: string;
  message: string;
  status: EnquiryStatus;
  createdAt: string;
}

export type InspectionStatus =
  | 'pending'
  | 'approved'
  | 'rescheduled'
  | 'completed'
  | 'cancelled';

export interface InspectionRequest {
  id: string;
  propertyId: string;
  propertyTitle: string;
  propertySlug: string;
  propertyLocation: string;
  customerName: string;
  phoneNumber: string;
  email?: string;
  preferredDate: string;
  preferredTime: string;
  message?: string;
  agentNote?: string;
  status: InspectionStatus;
  createdAt: string;
}

export interface PropertyFilters {
  query?: string;
  location?: string;
  transactionType?: TransactionType | 'all';
  category?: PropertyCategory | 'all' | 'group-rooms' | 'group-flats';
  minBudget?: number | null;
  maxBudget?: number | null;
  facilities?: FacilityKey[];
  availability?: 'available-only' | 'available' | 'limited' | 'all';
  sort?: 'recent' | 'price-asc' | 'price-desc';
}

export const PROPERTY_CATEGORY_LABELS: Record<PropertyCategory, string> = {
  'single-room': 'Single Room',
  'shared-room': 'Shared Room',
  'self-contained': 'Self-Contained',
  'mini-flat': 'Mini Flat',
  'one-bedroom': 'One-Bedroom Apartment',
  'two-bedroom': 'Two-Bedroom Apartment',
  'three-bedroom': 'Three-Bedroom Apartment',
  'full-house': 'Full House',
  'commercial': 'Commercial Property',
};

export const AVAILABILITY_LABELS: Record<AvailabilityStatus, string> = {
  available: 'Available',
  limited: 'Limited Availability',
  reserved: 'Reserved',
  rented: 'Rented',
  sold: 'Sold',
  unavailable: 'Unavailable',
};

export const PAYMENT_PERIOD_LABELS: Record<PaymentPeriod, string> = {
  year: 'per year',
  month: 'per month',
  '6-months': 'per 6 months',
  total: 'outright',
};

export const FACILITY_LABELS: Record<FacilityKey, string> = {
  'water-supply': 'Water supply',
  electricity: 'Electricity',
  security: '24/7 Security',
  parking: 'Parking space',
  'fitted-kitchen': 'Fitted kitchen',
  'private-bathroom': 'Private bathroom',
  wardrobe: 'Built-in wardrobe',
  'air-conditioning': 'Air conditioning',
  'tiled-floors': 'Tiled floors',
  generator: 'Generator / alternative power',
  balcony: 'Private balcony',
  borehole: 'Borehole water',
  'prepaid-meter': 'Prepaid meter',
  'gated-compound': 'Gated compound',
};

export const ENQUIRY_CATEGORY_LABELS: Record<EnquiryCategory, string> = {
  'property-enquiry': 'Property enquiry',
  'inspection-request': 'Inspection request',
  'property-availability': 'Property availability',
  'general-question': 'General question',
  'list-property': 'Property owner wanting to list',
};

export const ENQUIRY_STATUS_LABELS: Record<EnquiryStatus, string> = {
  new: 'New',
  contacted: 'Contacted',
  'follow-up': 'Follow-up required',
  resolved: 'Resolved',
};

export const INSPECTION_STATUS_LABELS: Record<InspectionStatus, string> = {
  pending: 'Pending review',
  approved: 'Approved',
  rescheduled: 'Rescheduled',
  completed: 'Completed',
  cancelled: 'Cancelled',
};
