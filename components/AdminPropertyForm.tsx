'use client';

import { FormEvent, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Eye,
  Star,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  calculateMoveInBreakdown,
  FACILITY_KEYS,
  formatNaira,
  formatPriceLabel,
} from '@/lib/property-logic';
import {
  AVAILABILITY_LABELS,
  AvailabilityStatus,
  FACILITY_LABELS,
  FacilityKey,
  FurnishingStatus,
  LocationArea,
  PAYMENT_PERIOD_LABELS,
  PaymentPeriod,
  PROPERTY_CATEGORY_LABELS,
  Property,
  PropertyCategory,
  PropertyFees,
  PropertyImage,
  TransactionType,
} from '@/lib/types';
import { SafeImage } from './SafeImage';

const CATEGORY_OPTIONS = Object.keys(PROPERTY_CATEGORY_LABELS) as PropertyCategory[];
const AVAILABILITY_OPTIONS = Object.keys(AVAILABILITY_LABELS) as AvailabilityStatus[];

const PRESET_GALLERY = [
  { url: '/images/haven/hero-residence.jpg', label: 'Exterior Residence' },
  { url: '/images/haven/living-room.jpg', label: 'Living Lounge' },
  { url: '/images/haven/compact-studio.jpg', label: 'Studio Kitchenette' },
  { url: '/images/haven/bedroom-suite.jpg', label: 'Bedroom Suite' },
  { url: '/images/haven/terrace-duplex.jpg', label: 'Terrace Duplex' },
];

export function AdminPropertyForm({
  initialProperty,
  locations,
  authToken,
  onSaved,
  onCancel,
  onToast,
}: {
  initialProperty?: Property | null;
  locations: LocationArea[];
  authToken: string;
  onSaved: (saved: Property) => void;
  onCancel: () => void;
  onToast: (msg: string, type?: 'success' | 'error') => void;
}) {
  const isEditing = Boolean(initialProperty?.id);

  const [title, setTitle] = useState(initialProperty?.title || '');
  const [description, setDescription] = useState(initialProperty?.description || '');
  const [transactionType, setTransactionType] = useState<TransactionType>(
    initialProperty?.transactionType || 'rent'
  );
  const [category, setCategory] = useState<PropertyCategory>(
    initialProperty?.category || 'two-bedroom'
  );
  const [locationSlug, setLocationSlug] = useState(
    initialProperty?.locationSlug || locations[0]?.slug || 'lekki-phase-1'
  );
  const [neighbourhood, setNeighbourhood] = useState(
    initialProperty?.neighbourhood || ''
  );
  const [city, setCity] = useState(initialProperty?.city || 'Lagos');
  const [stateName, setStateName] = useState(initialProperty?.state || 'Lagos');
  const [nearbyLandmarks, setNearbyLandmarks] = useState(
    initialProperty?.nearbyLandmarks || ''
  );
  const [locationDescription, setLocationDescription] = useState(
    initialProperty?.locationDescription || ''
  );
  const [mapEmbedUrl, setMapEmbedUrl] = useState(initialProperty?.mapEmbedUrl || '');

  const [bedrooms, setBedrooms] = useState(
    initialProperty?.bedrooms !== null && initialProperty?.bedrooms !== undefined
      ? String(initialProperty.bedrooms)
      : ''
  );
  const [bathrooms, setBathrooms] = useState(
    initialProperty?.bathrooms !== null && initialProperty?.bathrooms !== undefined
      ? String(initialProperty.bathrooms)
      : ''
  );
  const [toilets, setToilets] = useState(
    initialProperty?.toilets !== null && initialProperty?.toilets !== undefined
      ? String(initialProperty.toilets)
      : ''
  );
  const [parkingSpaces, setParkingSpaces] = useState(
    initialProperty?.parkingSpaces !== null && initialProperty?.parkingSpaces !== undefined
      ? String(initialProperty.parkingSpaces)
      : ''
  );
  const [furnishing, setFurnishing] = useState<FurnishingStatus>(
    initialProperty?.furnishing || 'unfurnished'
  );
  const [sizeSqm, setSizeSqm] = useState(
    initialProperty?.sizeSqm !== null && initialProperty?.sizeSqm !== undefined
      ? String(initialProperty.sizeSqm)
      : ''
  );

  const [price, setPrice] = useState(
    initialProperty?.price ? String(initialProperty.price) : ''
  );
  const [paymentPeriod, setPaymentPeriod] = useState<PaymentPeriod>(
    initialProperty?.paymentPeriod || 'year'
  );

  const [serviceCharge, setServiceCharge] = useState(
    initialProperty?.fees?.serviceCharge != null
      ? String(initialProperty.fees.serviceCharge)
      : ''
  );
  const [cautionFee, setCautionFee] = useState(
    initialProperty?.fees?.cautionFee != null
      ? String(initialProperty.fees.cautionFee)
      : ''
  );
  const [agencyFee, setAgencyFee] = useState(
    initialProperty?.fees?.agencyFee != null
      ? String(initialProperty.fees.agencyFee)
      : ''
  );
  const [legalFee, setLegalFee] = useState(
    initialProperty?.fees?.legalFee != null
      ? String(initialProperty.fees.legalFee)
      : ''
  );
  const [otherFeeLabel, setOtherFeeLabel] = useState(
    initialProperty?.fees?.otherFeeLabel || ''
  );
  const [otherFeeAmount, setOtherFeeAmount] = useState(
    initialProperty?.fees?.otherFeeAmount != null
      ? String(initialProperty.fees.otherFeeAmount)
      : ''
  );
  const [applicableFees, setApplicableFees] = useState<
    NonNullable<PropertyFees['applicableFees']>
  >(initialProperty?.fees?.applicableFees || []);

  const [facilities, setFacilities] = useState<FacilityKey[]>(
    initialProperty?.facilities || []
  );
  const [otherFacilitiesText, setOtherFacilitiesText] = useState(
    initialProperty?.otherFacilities?.join(', ') || ''
  );

  const [images, setImages] = useState<PropertyImage[]>(
    initialProperty?.images || []
  );
  const [videoUrl, setVideoUrl] = useState(initialProperty?.videoUrl || '');
  const [availability, setAvailability] = useState<AvailabilityStatus>(
    initialProperty?.availability || 'available'
  );
  const [featured, setFeatured] = useState(initialProperty?.featured ?? false);
  const [showUnavailablePublicly, setShowUnavailablePublicly] = useState(
    initialProperty?.showUnavailablePublicly ?? true
  );

  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const toggleFacility = (key: FacilityKey) => {
    setFacilities((prev) =>
      prev.includes(key) ? prev.filter((item) => item !== key) : [...prev, key]
    );
  };

  const toggleApplicableFee = (
    key: NonNullable<PropertyFees['applicableFees']>[number]
  ) => {
    setApplicableFees((prev) =>
      prev.includes(key) ? prev.filter((item) => item !== key) : [...prev, key]
    );
  };

  const handleFileUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploading(true);
    setErrorMsg('');

    try {
      const uploaded: PropertyImage[] = [];
      for (const file of Array.from(files)) {
        const fd = new FormData();
        fd.append('file', file);
        const res = await fetch('/api/upload', {
          method: 'POST',
          headers: { Authorization: `Bearer ${authToken}` },
          body: fd,
        });
        const data = (await res.json()) as { url?: string; error?: string };
        if (!res.ok || !data.url) {
          onToast(data.error || `Failed to upload ${file.name}`, 'error');
          continue;
        }
        uploaded.push({
          id: `img-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          url: data.url,
          alt: title.trim() || file.name.replace(/\.[^.]+$/, ''),
          isCover: images.length === 0 && uploaded.length === 0,
        });
      }

      if (uploaded.length > 0) {
        setImages((prev) => [...prev, ...uploaded]);
        onToast(`Uploaded ${uploaded.length} photograph(s)`);
      }
    } catch {
      onToast('Error uploading photographs', 'error');
    } finally {
      setUploading(false);
    }
  };

  const addPresetImage = (url: string, label: string) => {
    setImages((prev) => [
      ...prev,
      {
        id: `img-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        url,
        alt: title.trim() ? `${title.trim()} — ${label}` : label,
        caption: label,
        isCover: prev.length === 0,
      },
    ]);
  };

  const setCoverImage = (id: string) => {
    setImages((prev) => prev.map((img) => ({ ...img, isCover: img.id === id })));
  };

  const moveImage = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= images.length) return;
    setImages((prev) => {
      const next = [...prev];
      const [moved] = next.splice(index, 1);
      next.splice(target, 0, moved);
      return next;
    });
  };

  const updateImageMeta = (
    id: string,
    field: 'alt' | 'caption',
    value: string
  ) => {
    setImages((prev) =>
      prev.map((img) => (img.id === id ? { ...img, [field]: value } : img))
    );
  };

  const removeImage = (id: string) => {
    setImages((prev) => {
      const filtered = prev.filter((img) => img.id !== id);
      if (filtered.length > 0 && !filtered.some((i) => i.isCover)) {
        filtered[0] = { ...filtered[0], isCover: true };
      }
      return filtered;
    });
  };

  const buildPayload = (publishState: boolean): Partial<Property> => {
    const selectedLoc = locations.find((l) => l.slug === locationSlug);
    const numOrNull = (val: string) => {
      if (!val.trim()) return null;
      const n = Number(val);
      return Number.isFinite(n) && n >= 0 ? n : null;
    };

    return {
      title: title.trim(),
      description: description.trim(),
      transactionType,
      category,
      locationSlug,
      area: selectedLoc?.name || locationSlug,
      neighbourhood: neighbourhood.trim() || selectedLoc?.name || 'Lagos',
      city: city.trim() || selectedLoc?.city || 'Lagos',
      state: stateName.trim() || selectedLoc?.state || 'Lagos',
      nearbyLandmarks: nearbyLandmarks.trim() || undefined,
      locationDescription: locationDescription.trim() || undefined,
      mapEmbedUrl: mapEmbedUrl.trim() || undefined,
      bedrooms: numOrNull(bedrooms),
      bathrooms: numOrNull(bathrooms),
      toilets: numOrNull(toilets),
      parkingSpaces: numOrNull(parkingSpaces),
      furnishing,
      sizeSqm: numOrNull(sizeSqm),
      price: Number(price),
      paymentPeriod: transactionType === 'sale' ? 'total' : paymentPeriod,
      fees: {
        serviceCharge: numOrNull(serviceCharge),
        cautionFee: numOrNull(cautionFee),
        agencyFee: numOrNull(agencyFee),
        legalFee: numOrNull(legalFee),
        otherFeeLabel: otherFeeLabel.trim() || undefined,
        otherFeeAmount: numOrNull(otherFeeAmount),
        applicableFees,
      },
      facilities,
      otherFacilities: otherFacilitiesText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      images,
      videoUrl: videoUrl.trim() || undefined,
      availability,
      featured,
      showUnavailablePublicly,
      published: publishState,
    };
  };

  const handleSave = async (publishState: boolean) => {
    setErrorMsg('');
    if (title.trim().length < 3) {
      setErrorMsg('Please enter a property title (at least 3 characters).');
      return;
    }
    if (description.trim().length < 10) {
      setErrorMsg('Please enter a property description (at least 10 characters).');
      return;
    }
    const numericPrice = Number(price);
    if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
      setErrorMsg('Please enter a valid positive price in Nigerian Naira.');
      return;
    }

    setSaving(true);
    try {
      const payload = buildPayload(publishState);
      const endpoint = isEditing
        ? `/api/properties/${initialProperty!.id}`
        : '/api/properties';
      const method = isEditing ? 'PATCH' : 'POST';

      const res = await fetch(endpoint, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify(payload),
      });

      const data = (await res.json()) as { property?: Property; error?: string };
      if (!res.ok || !data.property) {
        setErrorMsg(data.error || 'Could not save property listing.');
        return;
      }

      onToast(
        publishState
          ? 'Property published to public site'
          : 'Property saved as draft'
      );
      onSaved(data.property);
    } catch {
      setErrorMsg('Network error while saving listing.');
    } finally {
      setSaving(false);
    }
  };

  const handleFormSubmit = (e: FormEvent) => {
    e.preventDefault();
    void handleSave(true);
  };

  const previewProperty: Property = {
    ...(buildPayload(true) as Property),
    id: initialProperty?.id || 'preview',
    slug: initialProperty?.slug || 'preview',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  const previewBreakdown = calculateMoveInBreakdown(previewProperty);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E6E6DF] pb-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex h-10 items-center gap-1.5 border border-[#E6E6DF] bg-white px-3 text-xs font-medium text-[#252925] hover:border-[#78816D]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to listings
          </button>
          <h2 className="text-xl font-semibold text-[#252925]">
            {isEditing ? 'Edit property listing' : 'Add new property listing'}
          </h2>
        </div>

        <button
          type="button"
          onClick={() => setPreviewOpen(true)}
          className="inline-flex h-10 items-center gap-1.5 border border-[#E6E6DF] bg-white px-4 text-xs font-semibold tracking-[0.06em] text-[#252925] uppercase hover:border-[#78816D]"
        >
          <Eye className="h-4 w-4" />
          Preview listing
        </button>
      </div>

      <form onSubmit={handleFormSubmit} className="space-y-8">
        {/* Basic information */}
        <section className="border border-[#E6E6DF] bg-white p-5 sm:p-6">
          <h3 className="text-sm font-semibold tracking-[0.08em] text-[#252925] uppercase">
            01. Basic information &amp; location
          </h3>

          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label
                htmlFor="prop-title"
                className="mb-1.5 block text-xs font-semibold text-[#252925]"
              >
                Property title *
              </label>
              <input
                id="prop-title"
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Modern Self-Contained Studio in Alagomeji"
                className="h-11 w-full border border-[#E6E6DF] bg-[#F5F5F1] px-3 text-sm text-[#252925] focus:border-[#78816D] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="prop-transaction"
                className="mb-1.5 block text-xs font-semibold text-[#252925]"
              >
                Transaction type *
              </label>
              <select
                id="prop-transaction"
                value={transactionType}
                onChange={(e) =>
                  setTransactionType(e.target.value as TransactionType)
                }
                className="h-11 w-full border border-[#E6E6DF] bg-[#F5F5F1] px-3 text-sm text-[#252925]"
              >
                <option value="rent">For Rent</option>
                <option value="sale">For Sale</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="prop-category"
                className="mb-1.5 block text-xs font-semibold text-[#252925]"
              >
                Property category *
              </label>
              <select
                id="prop-category"
                value={category}
                onChange={(e) =>
                  setCategory(e.target.value as PropertyCategory)
                }
                className="h-11 w-full border border-[#E6E6DF] bg-[#F5F5F1] px-3 text-sm text-[#252925]"
              >
                {CATEGORY_OPTIONS.map((cat) => (
                  <option key={cat} value={cat}>
                    {PROPERTY_CATEGORY_LABELS[cat]}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="prop-location-area"
                className="mb-1.5 block text-xs font-semibold text-[#252925]"
              >
                Primary location *
              </label>
              <select
                id="prop-location-area"
                value={locationSlug}
                onChange={(e) => setLocationSlug(e.target.value)}
                className="h-11 w-full border border-[#E6E6DF] bg-[#F5F5F1] px-3 text-sm text-[#252925]"
              >
                {locations.map((loc) => (
                  <option key={loc.id} value={loc.slug}>
                    {loc.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="prop-neighbourhood"
                className="mb-1.5 block text-xs font-semibold text-[#252925]"
              >
                Neighbourhood / Street axis *
              </label>
              <input
                id="prop-neighbourhood"
                type="text"
                value={neighbourhood}
                onChange={(e) => setNeighbourhood(e.target.value)}
                placeholder="e.g. Off Admiralty Way"
                className="h-11 w-full border border-[#E6E6DF] bg-[#F5F5F1] px-3 text-sm text-[#252925]"
              />
            </div>

            <div>
              <label
                htmlFor="prop-city"
                className="mb-1.5 block text-xs font-semibold text-[#252925]"
              >
                City
              </label>
              <input
                id="prop-city"
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="h-11 w-full border border-[#E6E6DF] bg-[#F5F5F1] px-3 text-sm text-[#252925]"
              />
            </div>

            <div>
              <label
                htmlFor="prop-state"
                className="mb-1.5 block text-xs font-semibold text-[#252925]"
              >
                State
              </label>
              <input
                id="prop-state"
                type="text"
                value={stateName}
                onChange={(e) => setStateName(e.target.value)}
                className="h-11 w-full border border-[#E6E6DF] bg-[#F5F5F1] px-3 text-sm text-[#252925]"
              />
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="prop-description"
                className="mb-1.5 block text-xs font-semibold text-[#252925]"
              >
                Property description *
              </label>
              <textarea
                id="prop-description"
                rows={4}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe layout, natural lighting, finishes, water/power setup, and compound notes..."
                className="w-full border border-[#E6E6DF] bg-[#F5F5F1] p-3 text-sm text-[#252925]"
              />
            </div>

            <div>
              <label
                htmlFor="prop-landmarks"
                className="mb-1.5 block text-xs font-semibold text-[#252925]"
              >
                Nearby landmarks (optional)
              </label>
              <input
                id="prop-landmarks"
                type="text"
                value={nearbyLandmarks}
                onChange={(e) => setNearbyLandmarks(e.target.value)}
                placeholder="e.g. Herbert Macaulay Way"
                className="h-11 w-full border border-[#E6E6DF] bg-[#F5F5F1] px-3 text-sm text-[#252925]"
              />
            </div>

            <div>
              <label
                htmlFor="prop-map-url"
                className="mb-1.5 block text-xs font-semibold text-[#252925]"
              >
                Verified map embed URL (optional)
              </label>
              <input
                id="prop-map-url"
                type="url"
                value={mapEmbedUrl}
                onChange={(e) => setMapEmbedUrl(e.target.value)}
                placeholder="https://..."
                className="h-11 w-full border border-[#E6E6DF] bg-[#F5F5F1] px-3 text-sm text-[#252925]"
              />
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="prop-loc-desc"
                className="mb-1.5 block text-xs font-semibold text-[#252925]"
              >
                Location notes (optional)
              </label>
              <input
                id="prop-loc-desc"
                type="text"
                value={locationDescription}
                onChange={(e) => setLocationDescription(e.target.value)}
                placeholder="Brief factual description of the street or estate setting"
                className="h-11 w-full border border-[#E6E6DF] bg-[#F5F5F1] px-3 text-sm text-[#252925]"
              />
            </div>
          </div>
        </section>

        {/* Specifications */}
        <section className="border border-[#E6E6DF] bg-white p-5 sm:p-6">
          <h3 className="text-sm font-semibold tracking-[0.08em] text-[#252925] uppercase">
            02. Property specifications (leave blank if not applicable)
          </h3>

          <div className="mt-5 grid gap-4 sm:grid-cols-3 lg:grid-cols-6">
            <div>
              <label htmlFor="prop-beds" className="mb-1 block text-xs font-semibold text-[#252925]">
                Bedrooms
              </label>
              <input
                id="prop-beds"
                type="number"
                min="0"
                value={bedrooms}
                onChange={(e) => setBedrooms(e.target.value)}
                className="h-11 w-full tabular-nums border border-[#E6E6DF] bg-[#F5F5F1] px-3 text-sm"
              />
            </div>
            <div>
              <label htmlFor="prop-baths" className="mb-1 block text-xs font-semibold text-[#252925]">
                Bathrooms
              </label>
              <input
                id="prop-baths"
                type="number"
                min="0"
                value={bathrooms}
                onChange={(e) => setBathrooms(e.target.value)}
                className="h-11 w-full tabular-nums border border-[#E6E6DF] bg-[#F5F5F1] px-3 text-sm"
              />
            </div>
            <div>
              <label htmlFor="prop-toilets" className="mb-1 block text-xs font-semibold text-[#252925]">
                Toilets
              </label>
              <input
                id="prop-toilets"
                type="number"
                min="0"
                value={toilets}
                onChange={(e) => setToilets(e.target.value)}
                className="h-11 w-full tabular-nums border border-[#E6E6DF] bg-[#F5F5F1] px-3 text-sm"
              />
            </div>
            <div>
              <label htmlFor="prop-parking" className="mb-1 block text-xs font-semibold text-[#252925]">
                Parking spaces
              </label>
              <input
                id="prop-parking"
                type="number"
                min="0"
                value={parkingSpaces}
                onChange={(e) => setParkingSpaces(e.target.value)}
                className="h-11 w-full tabular-nums border border-[#E6E6DF] bg-[#F5F5F1] px-3 text-sm"
              />
            </div>
            <div>
              <label htmlFor="prop-furnishing" className="mb-1 block text-xs font-semibold text-[#252925]">
                Furnishing
              </label>
              <select
                id="prop-furnishing"
                value={furnishing}
                onChange={(e) => setFurnishing(e.target.value as FurnishingStatus)}
                className="h-11 w-full border border-[#E6E6DF] bg-[#F5F5F1] px-3 text-sm"
              >
                <option value="unfurnished">Unfurnished</option>
                <option value="semi-furnished">Semi-furnished</option>
                <option value="furnished">Furnished</option>
              </select>
            </div>
            <div>
              <label htmlFor="prop-size" className="mb-1 block text-xs font-semibold text-[#252925]">
                Size (sqm)
              </label>
              <input
                id="prop-size"
                type="number"
                min="0"
                value={sizeSqm}
                onChange={(e) => setSizeSqm(e.target.value)}
                className="h-11 w-full tabular-nums border border-[#E6E6DF] bg-[#F5F5F1] px-3 text-sm"
              />
            </div>
          </div>
        </section>

        {/* Pricing & Fees */}
        <section className="border border-[#E6E6DF] bg-white p-5 sm:p-6">
          <h3 className="text-sm font-semibold tracking-[0.08em] text-[#252925] uppercase">
            03. Pricing &amp; Nigerian fee breakdown (₦)
          </h3>

          <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label htmlFor="prop-price" className="mb-1.5 block text-xs font-semibold text-[#252925]">
                {transactionType === 'sale' ? 'Sale price (₦) *' : 'Base rent amount (₦) *'}
              </label>
              <input
                id="prop-price"
                type="number"
                min="1"
                required
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="e.g. 2500000"
                className="h-11 w-full tabular-nums border border-[#E6E6DF] bg-[#F5F5F1] px-3 text-sm"
              />
            </div>

            {transactionType === 'rent' && (
              <div>
                <label htmlFor="prop-period" className="mb-1.5 block text-xs font-semibold text-[#252925]">
                  Payment period
                </label>
                <select
                  id="prop-period"
                  value={paymentPeriod}
                  onChange={(e) => setPaymentPeriod(e.target.value as PaymentPeriod)}
                  className="h-11 w-full border border-[#E6E6DF] bg-[#F5F5F1] px-3 text-sm"
                >
                  <option value="year">{PAYMENT_PERIOD_LABELS.year}</option>
                  <option value="6-months">{PAYMENT_PERIOD_LABELS['6-months']}</option>
                  <option value="month">{PAYMENT_PERIOD_LABELS.month}</option>
                </select>
              </div>
            )}
          </div>

          <div className="mt-6 border-t border-[#E6E6DF] pt-5">
            <p className="mb-3 text-xs text-[#68716D]">
              Enter applicable charges below. Check &quot;Applies&quot; if a fee applies even when the exact amount is still pending confirmation.
            </p>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {transactionType === 'rent' && (
                <>
                  <div className="border border-[#E6E6DF] p-3">
                    <div className="mb-2 flex items-center justify-between">
                      <label htmlFor="fee-service" className="text-xs font-semibold">
                        Service charge (₦)
                      </label>
                      <label className="flex items-center gap-1 text-[11px] text-[#68716D]">
                        <input
                          type="checkbox"
                          checked={applicableFees.includes('serviceCharge')}
                          onChange={() => toggleApplicableFee('serviceCharge')}
                        />
                        Applies
                      </label>
                    </div>
                    <input
                      id="fee-service"
                      type="number"
                      min="0"
                      value={serviceCharge}
                      onChange={(e) => setServiceCharge(e.target.value)}
                      className="h-10 w-full tabular-nums border border-[#E6E6DF] bg-[#F5F5F1] px-2.5 text-sm"
                    />
                  </div>

                  <div className="border border-[#E6E6DF] p-3">
                    <div className="mb-2 flex items-center justify-between">
                      <label htmlFor="fee-caution" className="text-xs font-semibold">
                        Caution fee (₦)
                      </label>
                      <label className="flex items-center gap-1 text-[11px] text-[#68716D]">
                        <input
                          type="checkbox"
                          checked={applicableFees.includes('cautionFee')}
                          onChange={() => toggleApplicableFee('cautionFee')}
                        />
                        Applies
                      </label>
                    </div>
                    <input
                      id="fee-caution"
                      type="number"
                      min="0"
                      value={cautionFee}
                      onChange={(e) => setCautionFee(e.target.value)}
                      className="h-10 w-full tabular-nums border border-[#E6E6DF] bg-[#F5F5F1] px-2.5 text-sm"
                    />
                  </div>
                </>
              )}

              <div className="border border-[#E6E6DF] p-3">
                <div className="mb-2 flex items-center justify-between">
                  <label htmlFor="fee-agency" className="text-xs font-semibold">
                    Agency fee (₦)
                  </label>
                  <label className="flex items-center gap-1 text-[11px] text-[#68716D]">
                    <input
                      type="checkbox"
                      checked={applicableFees.includes('agencyFee')}
                      onChange={() => toggleApplicableFee('agencyFee')}
                    />
                    Applies
                  </label>
                </div>
                <input
                  id="fee-agency"
                  type="number"
                  min="0"
                  value={agencyFee}
                  onChange={(e) => setAgencyFee(e.target.value)}
                  className="h-10 w-full tabular-nums border border-[#E6E6DF] bg-[#F5F5F1] px-2.5 text-sm"
                />
              </div>

              <div className="border border-[#E6E6DF] p-3">
                <div className="mb-2 flex items-center justify-between">
                  <label htmlFor="fee-legal" className="text-xs font-semibold">
                    Legal fee (₦)
                  </label>
                  <label className="flex items-center gap-1 text-[11px] text-[#68716D]">
                    <input
                      type="checkbox"
                      checked={applicableFees.includes('legalFee')}
                      onChange={() => toggleApplicableFee('legalFee')}
                    />
                    Applies
                  </label>
                </div>
                <input
                  id="fee-legal"
                  type="number"
                  min="0"
                  value={legalFee}
                  onChange={(e) => setLegalFee(e.target.value)}
                  className="h-10 w-full tabular-nums border border-[#E6E6DF] bg-[#F5F5F1] px-2.5 text-sm"
                />
              </div>
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="fee-other-label" className="mb-1 block text-xs font-semibold">
                  Other charge description (optional)
                </label>
                <input
                  id="fee-other-label"
                  type="text"
                  value={otherFeeLabel}
                  onChange={(e) => setOtherFeeLabel(e.target.value)}
                  placeholder="e.g. Diesel deposit or Deed fee"
                  className="h-10 w-full border border-[#E6E6DF] bg-[#F5F5F1] px-3 text-sm"
                />
              </div>
              <div>
                <label htmlFor="fee-other-amount" className="mb-1 block text-xs font-semibold">
                  Other charge amount (₦)
                </label>
                <input
                  id="fee-other-amount"
                  type="number"
                  min="0"
                  value={otherFeeAmount}
                  onChange={(e) => setOtherFeeAmount(e.target.value)}
                  className="h-10 w-full tabular-nums border border-[#E6E6DF] bg-[#F5F5F1] px-3 text-sm"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Facilities */}
        <section className="border border-[#E6E6DF] bg-white p-5 sm:p-6">
          <h3 className="text-sm font-semibold tracking-[0.08em] text-[#252925] uppercase">
            04. Available facilities
          </h3>
          <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4">
            {FACILITY_KEYS.map((fac) => (
              <label
                key={fac}
                className="flex min-h-[38px] cursor-pointer items-center gap-2 border border-[#E6E6DF] bg-[#F5F5F1] px-3 text-xs font-medium text-[#252925]"
              >
                <input
                  type="checkbox"
                  checked={facilities.includes(fac)}
                  onChange={() => toggleFacility(fac)}
                  className="h-4 w-4 accent-[#78816D]"
                />
                <span>{FACILITY_LABELS[fac]}</span>
              </label>
            ))}
          </div>
          <div className="mt-4">
            <label htmlFor="prop-other-fac" className="mb-1 block text-xs font-semibold">
              Other facilities (comma-separated, optional)
            </label>
            <input
              id="prop-other-fac"
              type="text"
              value={otherFacilitiesText}
              onChange={(e) => setOtherFacilitiesText(e.target.value)}
              placeholder="e.g. Intercom, Water treatment plant, Boy's quarters"
              className="h-10 w-full border border-[#E6E6DF] bg-[#F5F5F1] px-3 text-sm"
            />
          </div>
        </section>

        {/* Media & Photos */}
        <section className="border border-[#E6E6DF] bg-white p-5 sm:p-6">
          <h3 className="text-sm font-semibold tracking-[0.08em] text-[#252925] uppercase">
            05. Photographs &amp; video
          </h3>

          <div className="mt-4 flex flex-wrap items-center gap-3">
            <label className="inline-flex h-11 cursor-pointer items-center gap-2 bg-[#78816D] px-5 text-xs font-semibold tracking-[0.08em] text-white uppercase hover:bg-[#666F5C]">
              <Upload className="h-4 w-4" />
              {uploading ? 'Uploading...' : 'Upload photographs'}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                onChange={(e) => handleFileUpload(e.target.files)}
                className="sr-only"
              />
            </label>
            <span className="text-xs text-[#68716D]">
              JPEG, PNG, or WebP up to 5 MB per photo.
            </span>
          </div>

          <div className="mt-4">
            <p className="mb-2 text-xs font-medium text-[#68716D]">
              Or add from agency architectural media library:
            </p>
            <div className="flex flex-wrap gap-2">
              {PRESET_GALLERY.map((item) => (
                <button
                  key={item.url}
                  type="button"
                  onClick={() => addPresetImage(item.url, item.label)}
                  className="h-9 border border-[#E6E6DF] bg-[#F5F5F1] px-3 text-xs font-medium text-[#252925] hover:border-[#78816D]"
                >
                  + {item.label}
                </button>
              ))}
            </div>
          </div>

          {images.length > 0 && (
            <div className="mt-6 space-y-3">
              {images.map((img, idx) => (
                <div
                  key={img.id}
                  className="grid gap-3 border border-[#E6E6DF] bg-[#F5F5F1] p-3 sm:grid-cols-12 sm:items-center"
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden border border-[#E6E6DF] bg-white sm:col-span-2">
                    <SafeImage
                      src={img.url}
                      alt={img.alt || 'Property image'}
                      fill
                      sizes="160px"
                      className="object-cover"
                    />
                  </div>
                  <div className="space-y-2 sm:col-span-6">
                    <input
                      type="text"
                      value={img.alt}
                      onChange={(e) => updateImageMeta(img.id, 'alt', e.target.value)}
                      placeholder="Image alt description"
                      aria-label={`Alt text for image ${idx + 1}`}
                      className="h-9 w-full border border-[#E6E6DF] bg-white px-2.5 text-xs"
                    />
                    <input
                      type="text"
                      value={img.caption || ''}
                      onChange={(e) => updateImageMeta(img.id, 'caption', e.target.value)}
                      placeholder="Optional caption"
                      aria-label={`Caption for image ${idx + 1}`}
                      className="h-9 w-full border border-[#E6E6DF] bg-white px-2.5 text-xs"
                    />
                  </div>
                  <div className="flex flex-wrap items-center justify-end gap-1.5 sm:col-span-4">
                    <button
                      type="button"
                      onClick={() => setCoverImage(img.id)}
                      className={`inline-flex h-9 items-center gap-1 border px-2.5 text-xs font-medium ${
                        img.isCover
                          ? 'border-[#252925] bg-[#252925] text-white'
                          : 'border-[#E6E6DF] bg-white text-[#252925]'
                      }`}
                    >
                      <Star className="h-3.5 w-3.5" />
                      {img.isCover ? 'Cover' : 'Set cover'}
                    </button>
                    <button
                      type="button"
                      onClick={() => moveImage(idx, -1)}
                      disabled={idx === 0}
                      aria-label="Move image up"
                      className="inline-flex h-9 w-9 items-center justify-center border border-[#E6E6DF] bg-white disabled:opacity-40"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveImage(idx, 1)}
                      disabled={idx === images.length - 1}
                      aria-label="Move image down"
                      className="inline-flex h-9 w-9 items-center justify-center border border-[#E6E6DF] bg-white disabled:opacity-40"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeImage(img.id)}
                      aria-label="Remove image"
                      className="inline-flex h-9 w-9 items-center justify-center border border-[#E6E6DF] bg-white text-[#9E3F35]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="mt-5">
            <label htmlFor="prop-video" className="mb-1 block text-xs font-semibold">
              Video walkthrough URL (optional)
            </label>
            <input
              id="prop-video"
              type="url"
              value={videoUrl}
              onChange={(e) => setVideoUrl(e.target.value)}
              placeholder="https://..."
              className="h-10 w-full border border-[#E6E6DF] bg-[#F5F5F1] px-3 text-sm"
            />
          </div>
        </section>

        {/* Availability & Publishing */}
        <section className="border border-[#E6E6DF] bg-white p-5 sm:p-6">
          <h3 className="text-sm font-semibold tracking-[0.08em] text-[#252925] uppercase">
            06. Availability &amp; publishing
          </h3>

          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="prop-availability" className="mb-1 block text-xs font-semibold">
                Availability status
              </label>
              <select
                id="prop-availability"
                value={availability}
                onChange={(e) => setAvailability(e.target.value as AvailabilityStatus)}
                className="h-11 w-full border border-[#E6E6DF] bg-[#F5F5F1] px-3 text-sm"
              >
                {AVAILABILITY_OPTIONS.map((st) => (
                  <option key={st} value={st}>
                    {AVAILABILITY_LABELS[st]}
                  </option>
                ))}
              </select>
            </div>

            <label className="flex cursor-pointer items-center gap-2.5 border border-[#E6E6DF] bg-[#F5F5F1] px-4 py-3 text-xs font-medium">
              <input
                type="checkbox"
                checked={featured}
                onChange={(e) => setFeatured(e.target.checked)}
                className="h-4 w-4 accent-[#78816D]"
              />
              <span>Feature on homepage</span>
            </label>

            <label className="flex cursor-pointer items-center gap-2.5 border border-[#E6E6DF] bg-[#F5F5F1] px-4 py-3 text-xs font-medium">
              <input
                type="checkbox"
                checked={showUnavailablePublicly}
                onChange={(e) => setShowUnavailablePublicly(e.target.checked)}
                className="h-4 w-4 accent-[#78816D]"
              />
              <span>Keep direct URL visible when rented/sold</span>
            </label>
          </div>

          {errorMsg && (
            <p role="alert" className="mt-4 text-sm font-medium text-[#9E3F35]">
              {errorMsg}
            </p>
          )}

          <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-[#E6E6DF] pt-5">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex h-11 items-center justify-center bg-[#252925] px-6 text-xs font-semibold tracking-[0.08em] text-white uppercase hover:bg-[#3A403A] disabled:opacity-60"
            >
              {saving ? 'Saving...' : 'Publish Listing'}
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={() => void handleSave(false)}
              className="inline-flex h-11 items-center justify-center border border-[#252925] bg-white px-5 text-xs font-semibold tracking-[0.08em] text-[#252925] uppercase hover:bg-[#F5F5F1] disabled:opacity-60"
            >
              Save as Draft
            </button>
            <button
              type="button"
              onClick={() => setPreviewOpen(true)}
              className="inline-flex h-11 items-center justify-center border border-[#E6E6DF] bg-white px-4 text-xs font-semibold tracking-[0.08em] text-[#68716D] uppercase hover:text-[#252925]"
            >
              Preview
            </button>
          </div>
        </section>
      </form>

      {/* Listing Preview Modal */}
      {previewOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Property listing preview"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#252925]/60 p-4"
        >
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto border border-[#E6E6DF] bg-white p-6">
            <div className="flex items-center justify-between border-b border-[#E6E6DF] pb-3">
              <h3 className="text-sm font-semibold tracking-[0.08em] uppercase">
                Public Listing Preview
              </h3>
              <button
                type="button"
                onClick={() => setPreviewOpen(false)}
                className="border border-[#E6E6DF] px-3 py-1.5 text-xs font-medium"
              >
                Close preview
              </button>
            </div>

            <div className="mt-5 space-y-4">
              {images[0] && (
                <div className="relative aspect-[16/9] w-full overflow-hidden border border-[#E6E6DF]">
                  <SafeImage
                    src={(images.find((i) => i.isCover) || images[0]).url}
                    alt={title || 'Preview'}
                    fill
                    className="object-cover"
                  />
                </div>
              )}
              <p className="text-xs text-[#68716D]">
                {PROPERTY_CATEGORY_LABELS[category]} ·{' '}
                {transactionType === 'sale' ? 'For Sale' : 'For Rent'} ·{' '}
                {AVAILABILITY_LABELS[availability]}
              </p>
              <h4 className="text-2xl font-semibold text-[#252925]">
                {title || 'Untitled Property'}
              </h4>
              <p className="text-sm text-[#68716D]">
                {neighbourhood || 'Neighbourhood'}, {city}, {stateName}
              </p>
              <p className="tabular-nums text-xl font-semibold text-[#252925]">
                {Number(price) > 0 ? formatPriceLabel(previewProperty) : 'Price not set'}
              </p>
              <p className="text-sm leading-relaxed text-[#252925]/85">
                {description || 'No description provided yet.'}
              </p>

              {previewBreakdown.items.length > 0 && (
                <div className="border-t border-[#E6E6DF] pt-3 text-xs">
                  <p className="mb-2 font-semibold uppercase">Fee breakdown</p>
                  {previewBreakdown.items.map((item) => (
                    <div key={item.key} className="flex justify-between py-1">
                      <span className="text-[#68716D]">{item.label}</span>
                      <span className="tabular-nums font-medium">
                        {item.amount !== null ? formatNaira(item.amount) : 'Pending'}
                      </span>
                    </div>
                  ))}
                  {previewBreakdown.totalMoveInCost !== null && (
                    <div className="mt-2 flex justify-between border-t border-[#E6E6DF] pt-2 font-semibold">
                      <span>Total estimated cost</span>
                      <span className="tabular-nums">
                        {formatNaira(previewBreakdown.totalMoveInCost)}
                      </span>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
