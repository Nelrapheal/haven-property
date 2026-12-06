'use client';

import { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search } from 'lucide-react';
import {
  LocationArea,
  PROPERTY_CATEGORY_LABELS,
  PropertyCategory,
  TransactionType,
} from '@/lib/types';

const CATEGORY_ORDER: PropertyCategory[] = [
  'single-room',
  'shared-room',
  'self-contained',
  'mini-flat',
  'one-bedroom',
  'two-bedroom',
  'three-bedroom',
  'full-house',
  'commercial',
];

export function SearchPanel({ locations }: { locations: LocationArea[] }) {
  const router = useRouter();
  const [location, setLocation] = useState('all');
  const [category, setCategory] = useState('all');
  const [transactionType, setTransactionType] = useState<TransactionType | 'all'>('all');
  const [minBudget, setMinBudget] = useState('');
  const [maxBudget, setMaxBudget] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (location !== 'all') params.set('location', location);
    if (category !== 'all') params.set('category', category);
    if (transactionType !== 'all') params.set('transactionType', transactionType);
    if (minBudget.trim()) params.set('minBudget', minBudget.trim());
    if (maxBudget.trim()) params.set('maxBudget', maxBudget.trim());
    const qs = params.toString();
    router.push(qs ? `/properties?${qs}` : '/properties');
  };

  return (
    <form
      onSubmit={handleSubmit}
      aria-label="Property search"
      className="border border-[#E6E6DF] bg-white p-5 sm:p-6 lg:p-7"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-[#E6E6DF] pb-4">
        <div className="flex items-center gap-1 bg-[#F5F5F1] p-1">
          {(['all', 'rent', 'sale'] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setTransactionType(mode)}
              className={`h-9 whitespace-nowrap px-4 text-xs font-semibold tracking-[0.06em] uppercase transition-colors ${
                transactionType === mode
                  ? 'bg-[#252925] text-white'
                  : 'text-[#68716D] hover:text-[#252925]'
              }`}
            >
              {mode === 'all' ? 'Rent & Sale' : mode === 'rent' ? 'For Rent' : 'For Sale'}
            </button>
          ))}
        </div>
        <p className="text-xs text-[#68716D]">
          Search across available residential and commercial listings
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-3">
          <label
            htmlFor="hero-location"
            className="mb-1.5 block text-xs font-semibold tracking-[0.08em] text-[#68716D] uppercase"
          >
            Location
          </label>
          <select
            id="hero-location"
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

        <div className="lg:col-span-3">
          <label
            htmlFor="hero-category"
            className="mb-1.5 block text-xs font-semibold tracking-[0.08em] text-[#68716D] uppercase"
          >
            Property category
          </label>
          <select
            id="hero-category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="h-11 w-full border border-[#E6E6DF] bg-[#F5F5F1] px-3 text-sm text-[#252925] focus:border-[#78816D] focus:outline-none"
          >
            <option value="all">All categories</option>
            {CATEGORY_ORDER.map((cat) => (
              <option key={cat} value={cat}>
                {PROPERTY_CATEGORY_LABELS[cat]}
              </option>
            ))}
          </select>
        </div>

        <div className="lg:col-span-2">
          <label
            htmlFor="hero-min-budget"
            className="mb-1.5 block text-xs font-semibold tracking-[0.08em] text-[#68716D] uppercase"
          >
            Min budget (₦)
          </label>
          <input
            id="hero-min-budget"
            type="number"
            min="0"
            step="50000"
            placeholder="e.g. 500000"
            value={minBudget}
            onChange={(e) => setMinBudget(e.target.value)}
            className="h-11 w-full tabular-nums border border-[#E6E6DF] bg-[#F5F5F1] px-3 text-sm text-[#252925] placeholder:text-[#68716D]/70 focus:border-[#78816D] focus:outline-none"
          />
        </div>

        <div className="lg:col-span-2">
          <label
            htmlFor="hero-max-budget"
            className="mb-1.5 block text-xs font-semibold tracking-[0.08em] text-[#68716D] uppercase"
          >
            Max budget (₦)
          </label>
          <input
            id="hero-max-budget"
            type="number"
            min="0"
            step="50000"
            placeholder="e.g. 6000000"
            value={maxBudget}
            onChange={(e) => setMaxBudget(e.target.value)}
            className="h-11 w-full tabular-nums border border-[#E6E6DF] bg-[#F5F5F1] px-3 text-sm text-[#252925] placeholder:text-[#68716D]/70 focus:border-[#78816D] focus:outline-none"
          />
        </div>

        <div className="sm:col-span-2 lg:col-span-2">
          <button
            type="submit"
            className="inline-flex h-11 w-full items-center justify-center gap-2 whitespace-nowrap bg-[#78816D] px-4 text-xs font-semibold tracking-[0.08em] text-white uppercase transition-colors hover:bg-[#666F5C]"
          >
            <Search className="h-4 w-4" />
            Search Properties
          </button>
        </div>
      </div>
    </form>
  );
}
