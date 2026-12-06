import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildPropertyWhatsAppMessage,
  buildWhatsAppUrl,
  calculateMoveInBreakdown,
  computeDashboardMetrics,
  ensureUniqueSlug,
  filterAndSortProperties,
  formatNaira,
  normalizeNigerianPhone,
  slugifyTitle,
  validateEnquiryInput,
  validateInspectionInput,
} from './property-logic';
import { Enquiry, InspectionRequest, Property } from './types';

function makeProperty(overrides: Partial<Property> = {}): Property {
  return {
    id: 'prop-1',
    slug: 'modern-self-con-yaba',
    title: 'Modern Self-Contained Studio',
    description: 'Bright unit with tiled floors and borehole water.',
    transactionType: 'rent',
    category: 'self-contained',
    locationSlug: 'yaba',
    area: 'Yaba',
    neighbourhood: 'Alagomeji',
    city: 'Lagos',
    state: 'Lagos',
    price: 950000,
    paymentPeriod: 'year',
    fees: {
      serviceCharge: 120000,
      cautionFee: 100000,
      agencyFee: 95000,
      legalFee: 95000,
      applicableFees: ['serviceCharge', 'cautionFee', 'agencyFee', 'legalFee'],
    },
    availability: 'available',
    showUnavailablePublicly: true,
    published: true,
    featured: true,
    bedrooms: 1,
    bathrooms: 1,
    toilets: 1,
    facilities: ['water-supply', 'tiled-floors', 'private-bathroom', 'prepaid-meter'],
    images: [{ id: 'img-1', url: '/images/haven/compact-studio.jpg', alt: 'Studio interior', isCover: true }],
    createdAt: '2026-11-01T10:00:00Z',
    updatedAt: '2026-11-01T10:00:00Z',
    ...overrides,
  };
}

test('formatNaira formats currency cleanly without decimals', () => {
  assert.equal(formatNaira(950000), '₦950,000');
  assert.equal(formatNaira(180000000), '₦180,000,000');
});

test('calculateMoveInBreakdown computes total when all applicable fees are provided', () => {
  const prop = makeProperty();
  const breakdown = calculateMoveInBreakdown(prop);
  assert.equal(breakdown.baseAmount, 950000);
  assert.equal(breakdown.additionalChargesTotal, 410000);
  assert.equal(breakdown.totalMoveInCost, 1360000);
  assert.equal(breakdown.hasMissingApplicableFee, false);
});

test('calculateMoveInBreakdown hides total when an applicable fee amount is missing', () => {
  const prop = makeProperty({
    fees: {
      serviceCharge: 120000,
      cautionFee: null,
      applicableFees: ['serviceCharge', 'cautionFee'],
    },
  });
  const breakdown = calculateMoveInBreakdown(prop);
  assert.equal(breakdown.additionalChargesTotal, null);
  assert.equal(breakdown.totalMoveInCost, null);
  assert.equal(breakdown.hasMissingApplicableFee, true);
});

test('filterAndSortProperties excludes rented/sold/unpublished from default search', () => {
  const props = [
    makeProperty({ id: '1', slug: 'a', price: 1500000, availability: 'available', locationSlug: 'yaba' }),
    makeProperty({ id: '2', slug: 'b', price: 800000, availability: 'rented', locationSlug: 'yaba' }),
    makeProperty({ id: '3', slug: 'c', price: 2200000, availability: 'available', published: false, locationSlug: 'yaba' }),
    makeProperty({
      id: '4',
      slug: 'd',
      price: 1100000,
      availability: 'limited',
      locationSlug: 'lekki-phase-1',
      area: 'Lekki Phase 1',
      neighbourhood: 'Admiralty',
    }),
  ];

  const defaultResults = filterAndSortProperties(props, { sort: 'price-asc' });
  assert.deepEqual(
    defaultResults.map((p) => p.id),
    ['4', '1']
  );

  const yabaResults = filterAndSortProperties(props, { location: 'yaba', maxBudget: 1600000 });
  assert.deepEqual(
    yabaResults.map((p) => p.id),
    ['1']
  );
});

test('WhatsApp phone normalization and prefilled message formatting', () => {
  assert.equal(normalizeNigerianPhone('0803 123 4567'), '2348031234567');
  assert.equal(normalizeNigerianPhone('+234 809 555 0199'), '2348095550199');
  const prop = makeProperty();
  const msg = buildPropertyWhatsAppMessage(prop, 'https://havenproperty.ng');
  assert.match(msg, /Modern Self-Contained Studio/);
  assert.match(msg, /Alagomeji, Lagos/);
  assert.match(msg, /https:\/\/havenproperty\.ng\/properties\/modern-self-con-yaba/);
  const url = buildWhatsAppUrl('0803 123 4567', msg);
  assert.ok(url.startsWith('https://wa.me/2348031234567?text='));
});

test('slugifyTitle and ensureUniqueSlug generate clean unique slugs', () => {
  assert.equal(slugifyTitle('2 Bedroom Flat in Lekki Phase 1!'), '2-bedroom-flat-in-lekki-phase-1');
  assert.equal(
    ensureUniqueSlug('modern-flat-yaba', ['modern-flat-yaba', 'modern-flat-yaba-2']),
    'modern-flat-yaba-3'
  );
});

test('validateInspectionInput and validateEnquiryInput reject invalid data and pass valid data', () => {
  const badInspection = validateInspectionInput({ customerName: 'A', phoneNumber: '123', preferredDate: '', preferredTime: '' });
  assert.equal(badInspection.valid, false);
  assert.ok(badInspection.errors.customerName);
  assert.ok(badInspection.errors.phoneNumber);
  assert.ok(badInspection.errors.preferredDate);

  const goodInspection = validateInspectionInput({
    customerName: 'Tunde Bakare',
    phoneNumber: '08031234567',
    email: 'tunde@example.com',
    preferredDate: '2026-12-10',
    preferredTime: '11:00 AM',
  });
  assert.equal(goodInspection.valid, true);

  const badEnquiry = validateEnquiryInput({ customerName: 'B', phoneNumber: '080', message: 'Hi' });
  assert.equal(badEnquiry.valid, false);
});

test('computeDashboardMetrics computes real counts from records', () => {
  const props = [
    makeProperty({ id: '1', availability: 'available', published: true }),
    makeProperty({ id: '2', availability: 'reserved', published: true }),
    makeProperty({ id: '3', availability: 'rented', published: false }),
    makeProperty({ id: '4', availability: 'sold', published: false }),
  ];
  const enquiries: Enquiry[] = [
    {
      id: 'e1',
      customerName: 'Ada',
      phoneNumber: '08031112222',
      category: 'property-enquiry',
      message: 'Checking availability',
      status: 'new',
      createdAt: '2026-12-01T10:00:00Z',
    },
  ];
  const inspections: InspectionRequest[] = [
    {
      id: 'i1',
      propertyId: '1',
      propertyTitle: 'Studio',
      propertySlug: 'studio',
      propertyLocation: 'Yaba, Lagos',
      customerName: 'Chidi',
      phoneNumber: '08023334444',
      preferredDate: '2026-12-12',
      preferredTime: '10:00 AM',
      status: 'pending',
      createdAt: '2026-12-01T10:00:00Z',
    },
  ];

  const metrics = computeDashboardMetrics(props, enquiries, inspections);
  assert.equal(metrics.totalActiveListings, 2);
  assert.equal(metrics.availableCount, 1);
  assert.equal(metrics.reservedCount, 1);
  assert.equal(metrics.rentedCount, 1);
  assert.equal(metrics.soldCount, 1);
  assert.equal(metrics.newEnquiriesCount, 1);
  assert.equal(metrics.pendingInspectionsCount, 1);
});
