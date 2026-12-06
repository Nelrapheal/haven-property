'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  FACILITY_KEYS,
  filterAndSortProperties,
} from '@/lib/property-logic';
import {
  FACILITY_LABELS,
  FacilityKey,
  LocationArea,
  PROPERTY_CATEGORY_LABELS,
  Property,
  PropertyCategory,
  PropertyFilters,
  TransactionType,
} from '@/lib/types';
import { PropertyCard } from './PropertyCard';

const CATEGORY_OPTIONS: Array<{ value: PropertyFilters['category']; label: string }> = [
  { value: 'all', label: 'All property types' },
  { value: 'group-rooms', label: 'Rooms (Single & Shared)' },
  { value: 'group-flats', label: 'Flats & Apartments' },
  ...(Object.keys(PROPERTY_CATEGORY_LABELS) as PropertyCategory[]).map((key) => ({
    value: key,
    label: PROPERTY_CATEGORY_LABELS[key],
  })),
];

const FACILITY_FILTER_KEYS: FacilityKey[] = FACILITY_KEYS.slice(0, 10);

export function PropertyCatalogueClient({
  initialProperties,
  locations,
  whatsappNumber,
  initialFilters,
}: {
  initialProperties: Property[];
  locations: LocationArea[];
  whatsappNumber: string;
  initialFilters: PropertyFilters;
}) {
  const router = useRouter();
  const reduced = useReducedMotion();

  const [query, setQuery] = useState(initialFilters.query || '');
  const [location, setLocation] = useState(initialFilters.location || 'all');
  const [transactionType, setTransactionType] = useState<TransactionType | 'all'>(
    initialFilters.transactionType || 'all'
  );
  const [category, setCategory] = useState<PropertyFilters['category']>(
    initialFilters.category || 'all'
  );
  const [minBudget, setMinBudget] = useState(
    initialFilters.minBudget ? String(initialFilters.minBudget) : ''
  );
  const [maxBudget, setMaxBudget] = useState(
    initialFilters.maxBudget ? String(initialFilters.maxBudget) : ''
  );
  const [selectedFacilities, setSelectedFacilities] = useState<FacilityKey[]>(
    initialFilters.facilities || []
  );
  const [availability, setAvailability] = useState<
    'available-only' | 'available' | 'limited' | 'all'
  >(initialFilters.availability || 'available-only');
  const [sort, setSort] = useState<'recent' | 'price-asc' | 'price-desc'>(
    initialFilters.sort || 'recent'
  );
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  const filteredProperties = useMemo(() => {
    const minNum = minBudget.trim() ? Number(minBudget) : null;
    const maxNum = maxBudget.trim() ? Number(maxBudget) : null;

    return filterAndSortProperties(initialProperties, {
      query,
      location,
      transactionType,
      category,
      minBudget: Number.isFinite(minNum) ? minNum : null,
      maxBudget: Number.isFinite(maxNum) ? maxNum : null,
      facilities: selectedFacilities,
      availability,
      sort,
    });
  }, [
    initialProperties,
    query,
    location,
    transactionType,
    category,
    minBudget,
    maxBudget,
    selectedFacilities,
    availability,
    sort,
  ]);

  const toggleFacility = (key: FacilityKey) => {
    setSelectedFacilities((prev) =>
      prev.includes(key) ? prev.filter((item) => item !== key) : [...prev, key]
    );
  };

  const clearAll = () => {
    setQuery('');
    setLocation('all');
    setTransactionType('all');
    setCategory('all');
    setMinBudget('');
    setMaxBudget('');
    setSelectedFacilities([]);
    setAvailability('available-only');
    setSort('recent');
    router.replace('/properties');
  };

  const activeFilterTags: Array<{ label: string; onClear: () => void }> = [];
  if (query.trim()) {
    activeFilterTags.push({ label: `Search: "${query.trim()}"`, onClear: () => setQuery('') });
  }
  if (location !== 'all') {
    const locName = locations.find((l) => l.slug === location)?.name || location;
    activeFilterTags.push({ label: `Location: ${locName}`, onClear: () => setLocation('all') });
  }
  if (transactionType !== 'all') {
    activeFilterTags.push({
      label: transactionType === 'rent' ? 'For Rent' : 'For Sale',
      onClear: () => setTransactionType('all'),
    });
  }
  if (category && category !== 'all') {
    const label =
      CATEGORY_OPTIONS.find((c) => c.value === category)?.label || String(category);
    activeFilterTags.push({ label: `Type: ${label}`, onClear: () => setCategory('all') });
  }
  if (minBudget.trim()) {
    activeFilterTags.push({
      label: `Min ₦${Number(minBudget).toLocaleString('en-NG')}`,
      onClear: () => setMinBudget(''),
    });
  }
  if (maxBudget.trim()) {
    activeFilterTags.push({
      label: `Max ₦${Number(maxBudget).toLocaleString('en-NG')}`,
      onClear: () => setMaxBudget(''),
    });
  }
  if (availability !== 'available-only') {
    activeFilterTags.push({
      label:
        availability === 'available'
          ? 'Strictly Available'
          : availability === 'limited'
            ? 'Limited Availability'
            : 'Include Reserved / Rented / Sold',
      onClear: () => setAvailability('available-only'),
    });
  }
  for (const fac of selectedFacilities) {
    activeFilterTags.push({
      label: FACILITY_LABELS[fac],
      onClear: () => toggleFacility(fac),
    });
  }

  const filterFormBody = (
    <div className="space-y-6">
      <div>
        <label
          htmlFor="filter-transaction"
          className="mb-2 block text-xs font-semibold tracking-[0.08em] text-[#68716D] uppercase"
        >
          Transaction type
        </label>
        <div className="grid grid-cols-3 gap-1 bg-[#F5F5F1] p-1">
          {(['all', 'rent', 'sale'] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTransactionType(t)}
              className={`h-9 text-xs font-semibold uppercase transition-colors ${
                transactionType === t
                  ? 'bg-[#252925] text-white'
                  : 'text-[#68716D] hover:text-[#252925]'
              }`}
            >
              {t === 'all' ? 'All' : t === 'rent' ? 'Rent' : 'Sale'}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label
          htmlFor="filter-location"
          className="mb-2 block text-xs font-semibold tracking-[0.08em] text-[#68716D] uppercase"
        >
          Location
        </label>
        <select
          id="filter-location"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          className="h-11 w-full border border-[#E6E6DF] bg-[#F5F5F1] px-3 text-sm text-[#252925] focus:border-[#78816D] focus:outline-none"
        >
          <option value="all">All locations</option>
          {locations.map((loc) => (
            <option key={loc.id} value={loc.slug}>
              {loc.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label
          htmlFor="filter-category"
          className="mb-2 block text-xs font-semibold tracking-[0.08em] text-[#68716D] uppercase"
        >
          Property type
        </label>
        <select
          id="filter-category"
          value={category || 'all'}
          onChange={(e) => setCategory(e.target.value as PropertyFilters['category'])}
          className="h-11 w-full border border-[#E6E6DF] bg-[#F5F5F1] px-3 text-sm text-[#252925] focus:border-[#78816D] focus:outline-none"
        >
          {CATEGORY_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      <div>
        <span className="mb-2 block text-xs font-semibold tracking-[0.08em] text-[#68716D] uppercase">
          Budget range (₦)
        </span>
        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label htmlFor="filter-min-budget" className="sr-only">
              Minimum price
            </label>
            <input
              id="filter-min-budget"
              type="number"
              min="0"
              step="50000"
              placeholder="Min ₦"
              value={minBudget}
              onChange={(e) => setMinBudget(e.target.value)}
              className="h-11 w-full tabular-nums border border-[#E6E6DF] bg-[#F5F5F1] px-3 text-sm text-[#252925] focus:border-[#78816D] focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="filter-max-budget" className="sr-only">
              Maximum price
            </label>
            <input
              id="filter-max-budget"
              type="number"
              min="0"
              step="50000"
              placeholder="Max ₦"
              value={maxBudget}
              onChange={(e) => setMaxBudget(e.target.value)}
              className="h-11 w-full tabular-nums border border-[#E6E6DF] bg-[#F5F5F1] px-3 text-sm text-[#252925] focus:border-[#78816D] focus:outline-none"
            />
          </div>
        </div>
      </div>

      <div>
        <label
          htmlFor="filter-availability"
          className="mb-2 block text-xs font-semibold tracking-[0.08em] text-[#68716D] uppercase"
        >
          Availability
        </label>
        <select
          id="filter-availability"
          value={availability}
          onChange={(e) =>
            setAvailability(
              e.target.value as 'available-only' | 'available' | 'limited' | 'all'
            )
          }
          className="h-11 w-full border border-[#E6E6DF] bg-[#F5F5F1] px-3 text-sm text-[#252925] focus:border-[#78816D] focus:outline-none"
        >
          <option value="available-only">Available &amp; Limited</option>
          <option value="available">Available only</option>
          <option value="limited">Limited availability</option>
          <option value="all">Show all (incl. reserved / rented / sold)</option>
        </select>
      </div>

      <div>
        <span className="mb-2.5 block text-xs font-semibold tracking-[0.08em] text-[#68716D] uppercase">
          Facilities
        </span>
        <div className="space-y-2">
          {FACILITY_FILTER_KEYS.map((fac) => {
            const checked = selectedFacilities.includes(fac);
            return (
              <label
                key={fac}
                className="flex min-h-[36px] cursor-pointer items-center gap-2.5 text-sm text-[#252925]"
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggleFacility(fac)}
                  className="h-4 w-4 accent-[#78816D]"
                />
                <span>{FACILITY_LABELS[fac]}</span>
              </label>
            );
          })}
        </div>
      </div>

      {activeFilterTags.length > 0 && (
        <button
          type="button"
          onClick={clearAll}
          className="h-11 w-full border border-[#252925] bg-white text-xs font-semibold tracking-[0.08em] text-[#252925] uppercase transition-colors hover:bg-[#252925] hover:text-white"
        >
          Clear all filters
        </button>
      )}
    </div>
  );

  return (
    <div className="mx-auto max-w-[1320px] px-4 py-10 sm:px-6 lg:px-10 lg:py-14">
      <div className="border-b border-[#E6E6DF] pb-8">
        <p className="text-xs font-semibold tracking-[0.14em] text-[#A58B69] uppercase">
          Property catalogue
        </p>
        <div className="mt-2 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <h1 className="text-balance text-3xl font-semibold tracking-[-0.02em] text-[#252925] sm:text-4xl">
            Available spaces across Lagos.
          </h1>
          <p className="tabular-nums text-sm text-[#68716D]">
            Showing <strong className="font-semibold text-[#252925]">{filteredProperties.length}</strong>{' '}
            {filteredProperties.length === 1 ? 'listing' : 'listings'}
          </p>
        </div>

        {/* Search & Sort bar */}
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#68716D]" />
            <label htmlFor="catalogue-keyword-search" className="sr-only">
              Search properties by keyword, neighbourhood, or type
            </label>
            <input
              id="catalogue-keyword-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by neighbourhood, property name, type, or keyword..."
              className="h-12 w-full border border-[#E6E6DF] bg-white pr-4 pl-10 text-sm text-[#252925] placeholder:text-[#68716D]/80 focus:border-[#78816D] focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileDrawerOpen(true)}
              className="inline-flex h-12 items-center justify-center gap-2 border border-[#E6E6DF] bg-white px-4 text-xs font-semibold tracking-[0.08em] text-[#252925] uppercase lg:hidden"
            >
              <SlidersHorizontal className="h-4 w-4" />
              Filters
              {activeFilterTags.length > 0 && (
                <span className="tabular-nums text-[#78816D]">({activeFilterTags.length})</span>
              )}
            </button>

            <div className="flex items-center gap-2">
              <label
                htmlFor="catalogue-sort"
                className="hidden text-xs font-semibold tracking-[0.08em] text-[#68716D] uppercase sm:inline"
              >
                Sort
              </label>
              <select
                id="catalogue-sort"
                value={sort}
                onChange={(e) =>
                  setSort(e.target.value as 'recent' | 'price-asc' | 'price-desc')
                }
                className="h-12 border border-[#E6E6DF] bg-white px-3.5 text-sm text-[#252925] focus:border-[#78816D] focus:outline-none"
              >
                <option value="recent">Recently added</option>
                <option value="price-asc">Lowest price</option>
                <option value="price-desc">Highest price</option>
              </select>
            </div>
          </div>
        </div>

        {/* Active filter indicators */}
        {activeFilterTags.length > 0 && (
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-[#68716D]">Active filters:</span>
            {activeFilterTags.map((tag) => (
              <button
                key={tag.label}
                type="button"
                onClick={tag.onClear}
                className="inline-flex h-8 items-center gap-1.5 border border-[#E6E6DF] bg-white px-3 text-xs font-medium text-[#252925] transition-colors hover:border-[#78816D]"
              >
                <span>{tag.label}</span>
                <X className="h-3 w-3 text-[#68716D]" />
              </button>
            ))}
            <button
              type="button"
              onClick={clearAll}
              className="ml-1 text-xs font-semibold text-[#78816D] underline underline-offset-4 hover:text-[#252925]"
            >
              Clear all filters
            </button>
          </div>
        )}
      </div>

      {/* Main grid + desktop sidebar */}
      <div className="mt-8 grid gap-8 lg:grid-cols-12 lg:items-start">
        <aside
          aria-label="Property filters"
          className="hidden border border-[#E6E6DF] bg-white p-6 lg:col-span-3 lg:block"
        >
          <div className="mb-5 flex items-center justify-between border-b border-[#E6E6DF] pb-3">
            <h2 className="text-xs font-semibold tracking-[0.12em] text-[#252925] uppercase">
              Refine search
            </h2>
            {activeFilterTags.length > 0 && (
              <button
                type="button"
                onClick={clearAll}
                className="text-xs font-medium text-[#78816D] hover:text-[#252925]"
              >
                Reset
              </button>
            )}
          </div>
          {filterFormBody}
        </aside>

        <div className="lg:col-span-9">
          {filteredProperties.length === 0 ? (
            <div className="border border-[#E6E6DF] bg-white px-6 py-16 text-center">
              <h2 className="text-xl font-semibold text-[#252925]">
                No matching properties found
              </h2>
              <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[#68716D]">
                Try broadening your budget range, clearing selected facilities, or including
                all availability states.
              </p>
              <button
                type="button"
                onClick={clearAll}
                className="mt-6 inline-flex h-11 items-center justify-center bg-[#252925] px-6 text-xs font-semibold tracking-[0.08em] text-white uppercase transition-colors hover:bg-[#3A403A]"
              >
                Clear all filters
              </button>
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2">
              {filteredProperties.map((property) => (
                <PropertyCard
                  key={property.id}
                  property={property}
                  whatsappNumber={whatsappNumber}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Mobile filter drawer */}
      <AnimatePresence>
        {mobileDrawerOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: reduced ? 0 : 0.2 }}
              onClick={() => setMobileDrawerOpen(false)}
              className="fixed inset-0 bg-[#252925]/45"
            />
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: reduced ? 0 : 0.25, ease: [0.16, 1, 0.3, 1] }}
              role="dialog"
              aria-label="Filter properties"
              className="fixed top-0 bottom-0 left-0 flex w-full max-w-sm flex-col bg-white"
            >
              <div className="flex items-center justify-between border-b border-[#E6E6DF] px-5 py-4">
                <h2 className="text-sm font-semibold tracking-[0.1em] text-[#252925] uppercase">
                  Filters
                </h2>
                <button
                  type="button"
                  onClick={() => setMobileDrawerOpen(false)}
                  aria-label="Close filters"
                  className="inline-flex h-10 w-10 items-center justify-center border border-[#E6E6DF] text-[#252925]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto p-5">{filterFormBody}</div>
              <div className="border-t border-[#E6E6DF] p-4">
                <button
                  type="button"
                  onClick={() => setMobileDrawerOpen(false)}
                  className="h-11 w-full bg-[#252925] text-xs font-semibold tracking-[0.08em] text-white uppercase"
                >
                  View {filteredProperties.length}{' '}
                  {filteredProperties.length === 1 ? 'result' : 'results'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
