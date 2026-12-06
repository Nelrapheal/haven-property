'use client';

import { FormEvent, useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Building2,
  CalendarClock,
  Copy,
  Edit3,
  ExternalLink,
  Inbox,
  LayoutDashboard,
  Lock,
  LogOut,
  MapPin,
  Menu,
  MessageCircle,
  Plus,
  Search,
  Settings,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  buildWhatsAppUrl,
  computeDashboardMetrics,
  formatPriceLabel,
  formatShortDate,
} from '@/lib/property-logic';
import {
  AgentProfile,
  AVAILABILITY_LABELS,
  AvailabilityStatus,
  ENQUIRY_CATEGORY_LABELS,
  ENQUIRY_STATUS_LABELS,
  Enquiry,
  EnquiryStatus,
  INSPECTION_STATUS_LABELS,
  InspectionRequest,
  InspectionStatus,
  LocationArea,
  PROPERTY_CATEGORY_LABELS,
  Property,
} from '@/lib/types';
import { AdminPropertyForm } from './AdminPropertyForm';
import { SafeImage } from './SafeImage';

type AdminTab =
  | 'overview'
  | 'properties'
  | 'enquiries'
  | 'inspections'
  | 'locations'
  | 'settings';

export function AdminDashboardClient() {
  const reduced = useReducedMotion();

  // Bearer token held strictly in React state memory (never localStorage/sessionStorage)
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [authStatus, setAuthStatus] = useState<{
    loading: boolean;
    needsClaim: boolean;
    mode: 'env' | 'claimed' | 'unclaimed';
  }>({ loading: true, needsClaim: false, mode: 'unclaimed' });

  const [loginPassword, setLoginPassword] = useState('');
  const [claimConfirmPassword, setClaimConfirmPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [authSubmitting, setAuthSubmitting] = useState(false);

  // Dashboard state
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [loadingData, setLoadingData] = useState(false);
  const [dataError, setDataError] = useState('');

  const [properties, setProperties] = useState<Property[]>([]);
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [inspections, setInspections] = useState<InspectionRequest[]>([]);
  const [locations, setLocations] = useState<LocationArea[]>([]);
  const [agentProfile, setAgentProfile] = useState<AgentProfile | null>(null);

  // Property management UI state
  const [editingProperty, setEditingProperty] = useState<Property | null | undefined>(
    undefined
  );
  const [propSearch, setPropSearch] = useState('');
  const [propStatusFilter, setPropStatusFilter] = useState<string>('all');
  const [deleteTarget, setDeleteTarget] = useState<{
    type: 'property' | 'location';
    id: string;
    label: string;
  } | null>(null);

  // Inspection reschedule dialog state
  const [rescheduleTarget, setRescheduleTarget] = useState<InspectionRequest | null>(
    null
  );
  const [rescheduleDate, setRescheduleDate] = useState('');
  const [rescheduleTime, setRescheduleTime] = useState('');
  const [rescheduleNote, setRescheduleNote] = useState('');

  // Location creation state
  const [newLocName, setNewLocName] = useState('');
  const [newLocCity, setNewLocCity] = useState('Lagos');
  const [newLocState, setNewLocState] = useState('Lagos');
  const [newLocDesc, setNewLocDesc] = useState('');
  const [newLocImage, setNewLocImage] = useState('/images/haven/hero-residence.jpg');

  // Toast feedback
  const [toast, setToast] = useState<{
    message: string;
    type: 'success' | 'error';
  } | null>(null);

  const showToast = useCallback(
    (message: string, type: 'success' | 'error' = 'success') => {
      setToast({ message, type });
      setTimeout(() => {
        setToast((prev) => (prev?.message === message ? null : prev));
      }, 3200);
    },
    []
  );

  useEffect(() => {
    let active = true;
    fetch('/api/auth/status')
      .then((res) => res.json())
      .then((data: { needsClaim: boolean; mode: 'env' | 'claimed' | 'unclaimed' }) => {
        if (!active) return;
        setAuthStatus({
          loading: false,
          needsClaim: Boolean(data.needsClaim),
          mode: data.mode || 'unclaimed',
        });
      })
      .catch(() => {
        if (!active) return;
        setAuthStatus({ loading: false, needsClaim: false, mode: 'env' });
      });
    return () => {
      active = false;
    };
  }, []);

  const loadDashboardData = useCallback(async (token: string) => {
    setLoadingData(true);
    setDataError('');
    try {
      const res = await fetch('/api/admin/overview', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.status === 401) {
        setAuthToken(null);
        return;
      }
      const data = (await res.json()) as {
        properties: Property[];
        enquiries: Enquiry[];
        inspections: InspectionRequest[];
        locations: LocationArea[];
        agentProfile: AgentProfile;
        error?: string;
      };
      if (!res.ok) {
        setDataError(data.error || 'Unable to load dashboard data.');
        return;
      }
      setProperties(data.properties);
      setEnquiries(data.enquiries);
      setInspections(data.inspections);
      setLocations(data.locations);
      setAgentProfile(data.agentProfile);
    } catch {
      setDataError('Network error while loading dashboard.');
    } finally {
      setLoadingData(false);
    }
  }, []);

  const handleAuthSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError('');

    if (authStatus.needsClaim) {
      if (loginPassword.length < 8) {
        setAuthError('Please choose a password with at least 8 characters.');
        return;
      }
      if (loginPassword !== claimConfirmPassword) {
        setAuthError('Passwords do not match.');
        return;
      }
    }

    setAuthSubmitting(true);
    try {
      const endpoint = authStatus.needsClaim ? '/api/auth/setup' : '/api/auth/login';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: loginPassword }),
      });
      const data = (await res.json()) as { token?: string; error?: string };
      if (!res.ok || !data.token) {
        setAuthError(data.error || 'Authentication failed.');
        return;
      }
      setAuthStatus((prev) => ({ ...prev, needsClaim: false, mode: 'claimed' }));
      setLoginPassword('');
      setClaimConfirmPassword('');
      setAuthToken(data.token);
      void loadDashboardData(data.token);
    } catch {
      setAuthError('Network error during authentication.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const metrics = useMemo(
    () => computeDashboardMetrics(properties, enquiries, inspections),
    [properties, enquiries, inspections]
  );

  const filteredAdminProperties = useMemo(() => {
    const q = propSearch.trim().toLowerCase();
    return properties.filter((p) => {
      if (propStatusFilter !== 'all') {
        if (propStatusFilter === 'draft' && p.published) return false;
        else if (propStatusFilter !== 'draft' && p.availability !== propStatusFilter)
          return false;
      }
      if (q) {
        const text = `${p.title} ${p.area} ${p.neighbourhood} ${PROPERTY_CATEGORY_LABELS[p.category]}`.toLowerCase();
        if (!text.includes(q)) return false;
      }
      return true;
    });
  }, [properties, propSearch, propStatusFilter]);

  const handleQuickAvailability = async (
    propertyId: string,
    availability: AvailabilityStatus
  ) => {
    if (!authToken) return;
    try {
      const res = await fetch(`/api/properties/${propertyId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ availability }),
      });
      const data = (await res.json()) as { property?: Property; error?: string };
      if (!res.ok || !data.property) {
        showToast(data.error || 'Failed to update availability', 'error');
        return;
      }
      setProperties((prev) =>
        prev.map((p) => (p.id === propertyId ? data.property! : p))
      );
      showToast(`Status updated to ${AVAILABILITY_LABELS[availability]}`);
    } catch {
      showToast('Network error updating status', 'error');
    }
  };

  const handleTogglePublished = async (property: Property) => {
    if (!authToken) return;
    const nextPublished = !property.published;
    try {
      const res = await fetch(`/api/properties/${property.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ published: nextPublished }),
      });
      const data = (await res.json()) as { property?: Property };
      if (res.ok && data.property) {
        setProperties((prev) =>
          prev.map((p) => (p.id === property.id ? data.property! : p))
        );
        showToast(nextPublished ? 'Listing published' : 'Listing unpublished');
      }
    } catch {
      showToast('Failed to update publish state', 'error');
    }
  };

  const handleDuplicateProperty = async (property: Property) => {
    if (!authToken) return;
    try {
      const res = await fetch('/api/properties', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({
          ...property,
          id: undefined,
          slug: `${property.slug}-copy`,
          title: `${property.title} (Copy)`,
          published: false,
        }),
      });
      const data = (await res.json()) as { property?: Property };
      if (res.ok && data.property) {
        setProperties((prev) => [data.property!, ...prev]);
        showToast('Property duplicated as draft');
      }
    } catch {
      showToast('Failed to duplicate property', 'error');
    }
  };

  const handleConfirmDelete = async () => {
    if (!authToken || !deleteTarget) return;
    try {
      const endpoint =
        deleteTarget.type === 'property'
          ? `/api/properties/${deleteTarget.id}`
          : `/api/locations/${deleteTarget.id}`;
      const res = await fetch(endpoint, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${authToken}` },
      });
      if (res.ok) {
        if (deleteTarget.type === 'property') {
          setProperties((prev) => prev.filter((p) => p.id !== deleteTarget.id));
          showToast('Property deleted');
        } else {
          setLocations((prev) => prev.filter((l) => l.id !== deleteTarget.id));
          showToast('Location removed');
        }
      }
    } catch {
      showToast('Delete action failed', 'error');
    } finally {
      setDeleteTarget(null);
    }
  };

  const handleEnquiryStatus = async (id: string, status: EnquiryStatus) => {
    if (!authToken) return;
    try {
      const res = await fetch(`/api/enquiries/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ status }),
      });
      const data = (await res.json()) as { enquiry?: Enquiry };
      if (res.ok && data.enquiry) {
        setEnquiries((prev) => prev.map((e) => (e.id === id ? data.enquiry! : e)));
        showToast(`Enquiry marked ${ENQUIRY_STATUS_LABELS[status]}`);
      }
    } catch {
      showToast('Failed to update enquiry status', 'error');
    }
  };

  const handleInspectionStatus = async (
    id: string,
    status: InspectionStatus,
    extra?: { preferredDate?: string; preferredTime?: string; agentNote?: string }
  ) => {
    if (!authToken) return;
    try {
      const res = await fetch(`/api/inspections/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ status, ...extra }),
      });
      const data = (await res.json()) as { inspection?: InspectionRequest };
      if (res.ok && data.inspection) {
        setInspections((prev) =>
          prev.map((i) => (i.id === id ? data.inspection! : i))
        );
        showToast(`Inspection marked ${INSPECTION_STATUS_LABELS[status]}`);
      }
    } catch {
      showToast('Failed to update inspection', 'error');
    }
  };

  const handleCreateLocation = async (e: FormEvent) => {
    e.preventDefault();
    if (!authToken || !newLocName.trim()) return;
    try {
      const res = await fetch('/api/locations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({
          name: newLocName,
          city: newLocCity,
          state: newLocState,
          description: newLocDesc,
          imageUrl: newLocImage,
        }),
      });
      const data = (await res.json()) as { location?: LocationArea; error?: string };
      if (res.ok && data.location) {
        setLocations((prev) => [...prev, data.location!]);
        setNewLocName('');
        setNewLocDesc('');
        showToast('Location added');
      } else {
        showToast(data.error || 'Could not add location', 'error');
      }
    } catch {
      showToast('Failed to create location', 'error');
    }
  };

  const handleSaveSettings = async (e: FormEvent) => {
    e.preventDefault();
    if (!authToken || !agentProfile) return;
    try {
      const res = await fetch('/api/settings', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify(agentProfile),
      });
      const data = (await res.json()) as {
        agentProfile?: AgentProfile;
        error?: string;
      };
      if (res.ok && data.agentProfile) {
        setAgentProfile(data.agentProfile);
        showToast('Agent profile settings saved');
      } else {
        showToast(data.error || 'Failed to save settings', 'error');
      }
    } catch {
      showToast('Failed to save profile settings', 'error');
    }
  };

  const handleProfilePhotoUpload = async (file: File | undefined) => {
    if (!file || !authToken || !agentProfile) return;
    const fd = new FormData();
    fd.append('file', file);
    try {
      const res = await fetch('/api/upload', {
        method: 'POST',
        headers: { Authorization: `Bearer ${authToken}` },
        body: fd,
      });
      const data = (await res.json()) as { url?: string; error?: string };
      if (res.ok && data.url) {
        setAgentProfile({ ...agentProfile, profilePhotoUrl: data.url });
        showToast('Profile photo uploaded — save settings to apply');
      } else {
        showToast(data.error || 'Photo upload failed', 'error');
      }
    } catch {
      showToast('Error uploading photo', 'error');
    }
  };

  // Unauthenticated Screen
  if (!authToken) {
    return (
      <div className="flex min-h-screen flex-col justify-between bg-[#F5F5F1] px-4 py-10 text-[#252925]">
        <div className="mx-auto flex w-full max-w-[1320px] items-center justify-between">
          <Link
            href="/"
            className="text-sm font-semibold tracking-[0.16em] text-[#252925] uppercase"
          >
            HAVEN PROPERTY
          </Link>
          <Link
            href="/"
            className="text-xs font-semibold tracking-[0.08em] text-[#68716D] uppercase hover:text-[#252925]"
          >
            Return to Public Website
          </Link>
        </div>

        <div className="mx-auto my-12 w-full max-w-md border border-[#E6E6DF] bg-white p-7 sm:p-9">
          <div className="flex h-10 w-10 items-center justify-center border border-[#E6E6DF] bg-[#F5F5F1] text-[#252925]">
            <Lock className="h-4 w-4" />
          </div>

          <h1 className="mt-5 text-2xl font-semibold text-[#252925]">
            {authStatus.loading
              ? 'Agent Dashboard'
              : authStatus.needsClaim
                ? 'Set Up Agent Admin Access'
                : 'Agent Dashboard Sign In'}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#68716D]">
            {authStatus.loading
              ? 'Checking access configuration...'
              : authStatus.needsClaim
                ? 'Create your private admin password to secure listings, customer enquiries, and inspection requests.'
                : 'Sign in to manage Haven Property listings, availability, enquiries, and inspections.'}
          </p>

          {!authStatus.loading && (
            <form onSubmit={handleAuthSubmit} className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="admin-password"
                  className="mb-1.5 block text-xs font-semibold text-[#252925]"
                >
                  {authStatus.needsClaim ? 'Create admin password (min. 8 characters)' : 'Admin password'}
                </label>
                <input
                  id="admin-password"
                  type="password"
                  required
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="Enter password"
                  className="h-11 w-full border border-[#E6E6DF] bg-[#F5F5F1] px-3 text-sm text-[#252925] focus:border-[#78816D] focus:outline-none"
                />
              </div>

              {authStatus.needsClaim && (
                <div>
                  <label
                    htmlFor="admin-confirm-password"
                    className="mb-1.5 block text-xs font-semibold text-[#252925]"
                  >
                    Confirm password
                  </label>
                  <input
                    id="admin-confirm-password"
                    type="password"
                    required
                    value={claimConfirmPassword}
                    onChange={(e) => setClaimConfirmPassword(e.target.value)}
                    placeholder="Confirm password"
                    className="h-11 w-full border border-[#E6E6DF] bg-[#F5F5F1] px-3 text-sm text-[#252925] focus:border-[#78816D] focus:outline-none"
                  />
                </div>
              )}

              {authError && (
                <p role="alert" className="text-xs font-medium text-[#9E3F35]">
                  {authError}
                </p>
              )}

              <button
                type="submit"
                disabled={authSubmitting}
                className="inline-flex h-11 w-full items-center justify-center bg-[#252925] text-xs font-semibold tracking-[0.1em] text-white uppercase transition-colors hover:bg-[#3A403A] disabled:opacity-60"
              >
                {authSubmitting
                  ? 'Verifying...'
                  : authStatus.needsClaim
                    ? 'Claim Admin Access'
                    : 'Sign In to Dashboard'}
              </button>
            </form>
          )}
        </div>

        <p className="text-center text-xs text-[#68716D]">
          Private workspace · Haven Property
        </p>
      </div>
    );
  }

  const NAV_ITEMS: Array<{
    key: AdminTab;
    label: string;
    icon: typeof LayoutDashboard;
    badge?: number;
  }> = [
    { key: 'overview', label: 'Overview', icon: LayoutDashboard },
    { key: 'properties', label: 'Properties', icon: Building2, badge: properties.length },
    { key: 'enquiries', label: 'Enquiries', icon: Inbox, badge: metrics.newEnquiriesCount },
    {
      key: 'inspections',
      label: 'Inspections',
      icon: CalendarClock,
      badge: metrics.pendingInspectionsCount,
    },
    { key: 'locations', label: 'Locations', icon: MapPin },
    { key: 'settings', label: 'Agent Profile', icon: Settings },
  ];

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between p-5">
      <div>
        <div className="border-b border-[#E6E6DF] pb-4">
          <p className="text-xs font-semibold tracking-[0.16em] text-[#252925] uppercase">
            {agentProfile?.businessName || 'HAVEN PROPERTY'}
          </p>
          <p className="mt-1 text-xs text-[#68716D]">Private Agent Workspace</p>
        </div>

        <nav aria-label="Dashboard navigation" className="mt-5 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => {
                  setActiveTab(item.key);
                  setEditingProperty(undefined);
                  setMobileNavOpen(false);
                }}
                className={`flex h-11 w-full items-center justify-between px-3 text-left text-sm font-medium transition-colors ${
                  active
                    ? 'bg-[#252925] text-white'
                    : 'text-[#68716D] hover:bg-[#E6E6DF]/50 hover:text-[#252925]'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </span>
                {typeof item.badge === 'number' && item.badge > 0 && (
                  <span
                    className={`tabular-nums text-xs font-semibold ${
                      active ? 'text-[#E6E6DF]' : 'text-[#252925]'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      <div className="space-y-2 border-t border-[#E6E6DF] pt-4">
        <Link
          href="/"
          className="flex h-10 w-full items-center justify-between border border-[#E6E6DF] bg-white px-3 text-xs font-medium text-[#252925] hover:border-[#78816D]"
        >
          <span>View public website</span>
          <ExternalLink className="h-3.5 w-3.5" />
        </Link>
        <button
          type="button"
          onClick={() => setAuthToken(null)}
          className="flex h-10 w-full items-center justify-between border border-[#E6E6DF] bg-[#F5F5F1] px-3 text-xs font-medium text-[#68716D] hover:text-[#252925]"
        >
          <span>Sign out</span>
          <LogOut className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F5F5F1] text-[#252925] lg:grid lg:grid-cols-[260px_1fr]">
      {/* Desktop Sidebar */}
      <aside className="hidden border-r border-[#E6E6DF] bg-white lg:block">
        <div className="sticky top-0 h-screen overflow-y-auto">
          {sidebarContent}
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex min-w-0 flex-col">
        {/* Top bar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-[#E6E6DF] bg-white px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open dashboard menu"
              className="inline-flex h-10 w-10 items-center justify-center border border-[#E6E6DF] bg-[#F5F5F1] lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <h1 className="text-base font-semibold text-[#252925] sm:text-lg">
              {NAV_ITEMS.find((i) => i.key === activeTab)?.label}
            </h1>
          </div>

          <button
            type="button"
            onClick={() => {
              setActiveTab('properties');
              setEditingProperty(null);
            }}
            className="inline-flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap bg-[#78816D] px-4 text-xs font-semibold tracking-[0.06em] text-white uppercase hover:bg-[#666F5C]"
          >
            <Plus className="h-4 w-4" />
            Add Property
          </button>
        </header>

        <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">
          {loadingData && properties.length === 0 ? (
            <div className="space-y-4">
              <div className="h-24 animate-pulse border border-[#E6E6DF] bg-white" />
              <div className="h-64 animate-pulse border border-[#E6E6DF] bg-white" />
            </div>
          ) : dataError ? (
            <div className="border border-[#9E3F35]/40 bg-white p-6">
              <p className="text-sm font-medium text-[#9E3F35]">{dataError}</p>
              <button
                type="button"
                onClick={() => authToken && void loadDashboardData(authToken)}
                className="mt-4 bg-[#252925] px-4 py-2 text-xs font-semibold text-white uppercase"
              >
                Retry
              </button>
            </div>
          ) : (
            <>
              {/* OVERVIEW TAB */}
              {activeTab === 'overview' && (
                <div className="space-y-8">
                  <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
                    {[
                      { label: 'Active published', value: metrics.totalActiveListings },
                      { label: 'Available', value: metrics.availableCount },
                      { label: 'Reserved', value: metrics.reservedCount },
                      { label: 'Rented', value: metrics.rentedCount },
                      { label: 'Sold', value: metrics.soldCount },
                      { label: 'New enquiries', value: metrics.newEnquiriesCount },
                      {
                        label: 'Pending inspections',
                        value: metrics.pendingInspectionsCount,
                      },
                      { label: 'Total inventory', value: metrics.totalListings },
                    ].map((stat) => (
                      <div
                        key={stat.label}
                        className="border border-[#E6E6DF] bg-white p-5"
                      >
                        <p className="text-xs font-medium text-[#68716D]">
                          {stat.label}
                        </p>
                        <p className="tabular-nums mt-2 text-2xl font-semibold text-[#252925]">
                          {stat.value}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="grid gap-6 lg:grid-cols-2">
                    <section className="min-w-0 border border-[#E6E6DF] bg-white p-5 sm:p-6">
                      <div className="flex items-center justify-between border-b border-[#E6E6DF] pb-3">
                        <h2 className="text-sm font-semibold uppercase">
                          Recent inspection requests
                        </h2>
                        <button
                          type="button"
                          onClick={() => setActiveTab('inspections')}
                          className="shrink-0 text-xs font-semibold text-[#78816D] hover:underline"
                        >
                          Manage all
                        </button>
                      </div>
                      {inspections.length === 0 ? (
                        <p className="py-8 text-center text-sm text-[#68716D]">
                          No inspection requests yet.
                        </p>
                      ) : (
                        <ul className="divide-y divide-[#E6E6DF]">
                          {inspections.slice(0, 4).map((insp) => (
                            <li
                              key={insp.id}
                              className="flex items-start justify-between gap-3 py-3.5 text-sm"
                            >
                              <div className="min-w-0">
                                <p className="font-semibold text-[#252925]">
                                  {insp.customerName}
                                </p>
                                <p className="text-xs text-[#68716D]">
                                  {insp.propertyTitle}
                                </p>
                                <p className="tabular-nums mt-1 text-xs text-[#252925]">
                                  {insp.preferredDate} · {insp.preferredTime}
                                </p>
                              </div>
                              <span className="shrink-0 text-xs font-semibold text-[#78816D]">
                                {INSPECTION_STATUS_LABELS[insp.status]}
                              </span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </section>

                    <section className="min-w-0 border border-[#E6E6DF] bg-white p-5 sm:p-6">
                      <div className="flex items-center justify-between border-b border-[#E6E6DF] pb-3">
                        <h2 className="text-sm font-semibold uppercase">
                          Latest enquiries
                        </h2>
                        <button
                          type="button"
                          onClick={() => setActiveTab('enquiries')}
                          className="shrink-0 text-xs font-semibold text-[#78816D] hover:underline"
                        >
                          Open inbox
                        </button>
                      </div>
                      {enquiries.length === 0 ? (
                        <p className="py-8 text-center text-sm text-[#68716D]">
                          No customer enquiries yet.
                        </p>
                      ) : (
                        <ul className="divide-y divide-[#E6E6DF]">
                          {enquiries.slice(0, 4).map((enq) => (
                            <li
                              key={enq.id}
                              className="flex items-start justify-between gap-3 py-3.5 text-sm"
                            >
                              <div className="min-w-0">
                                <p className="font-semibold text-[#252925]">
                                  {enq.customerName}
                                </p>
                                <p className="truncate text-xs text-[#68716D]">
                                  {enq.message}
                                </p>
                              </div>
                              <span className="shrink-0 text-xs font-semibold text-[#252925]">
                                {ENQUIRY_STATUS_LABELS[enq.status]}
                              </span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </section>
                  </div>
                </div>
              )}

              {/* PROPERTIES TAB */}
              {activeTab === 'properties' &&
                (editingProperty !== undefined ? (
                  <AdminPropertyForm
                    initialProperty={editingProperty}
                    locations={locations}
                    authToken={authToken}
                    onCancel={() => setEditingProperty(undefined)}
                    onToast={showToast}
                    onSaved={(saved) => {
                      setProperties((prev) => {
                        const exists = prev.some((p) => p.id === saved.id);
                        return exists
                          ? prev.map((p) => (p.id === saved.id ? saved : p))
                          : [saved, ...prev];
                      });
                      setEditingProperty(undefined);
                    }}
                  />
                ) : (
                  <div className="space-y-5">
                    <div className="flex flex-col gap-3 border border-[#E6E6DF] bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
                      <div className="relative flex-1">
                        <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#68716D]" />
                        <input
                          type="search"
                          value={propSearch}
                          onChange={(e) => setPropSearch(e.target.value)}
                          placeholder="Search properties by title, area, or category..."
                          aria-label="Search agent properties"
                          className="h-10 w-full border border-[#E6E6DF] bg-[#F5F5F1] pr-3 pl-9 text-sm"
                        />
                      </div>
                      <select
                        value={propStatusFilter}
                        onChange={(e) => setPropStatusFilter(e.target.value)}
                        aria-label="Filter by status"
                        className="h-10 border border-[#E6E6DF] bg-[#F5F5F1] px-3 text-sm"
                      >
                        <option value="all">All statuses</option>
                        <option value="available">Available</option>
                        <option value="limited">Limited</option>
                        <option value="reserved">Reserved</option>
                        <option value="rented">Rented</option>
                        <option value="sold">Sold</option>
                        <option value="draft">Drafts only</option>
                      </select>
                    </div>

                    {filteredAdminProperties.length === 0 ? (
                      <div className="border border-[#E6E6DF] bg-white p-12 text-center">
                        <p className="text-base font-medium text-[#252925]">
                          No listings match your filter.
                        </p>
                        <button
                          type="button"
                          onClick={() => setEditingProperty(null)}
                          className="mt-4 bg-[#252925] px-5 py-2.5 text-xs font-semibold text-white uppercase"
                        >
                          Add first property
                        </button>
                      </div>
                    ) : (
                      <>
                        {/* Desktop Table */}
                        <div className="hidden overflow-x-auto border border-[#E6E6DF] bg-white md:block">
                          <table className="w-full text-left text-sm">
                            <thead className="border-b border-[#E6E6DF] bg-[#F5F5F1] text-xs font-semibold text-[#68716D] uppercase">
                              <tr>
                                <th className="px-4 py-3">Property</th>
                                <th className="px-4 py-3">Location</th>
                                <th className="px-4 py-3">Price</th>
                                <th className="px-4 py-3">Availability</th>
                                <th className="px-4 py-3">Visibility</th>
                                <th className="px-4 py-3 text-right">Actions</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-[#E6E6DF]">
                              {filteredAdminProperties.map((prop) => (
                                <tr key={prop.id} className="hover:bg-[#F5F5F1]/60">
                                  <td className="px-4 py-3">
                                    <p className="font-semibold text-[#252925]">
                                      {prop.title}
                                    </p>
                                    <p className="text-xs text-[#68716D]">
                                      {PROPERTY_CATEGORY_LABELS[prop.category]} ·{' '}
                                      {prop.transactionType === 'sale' ? 'Sale' : 'Rent'}
                                    </p>
                                  </td>
                                  <td className="px-4 py-3 text-xs text-[#68716D]">
                                    {prop.neighbourhood}, {prop.area}
                                  </td>
                                  <td className="tabular-nums px-4 py-3 font-medium text-[#252925]">
                                    {formatPriceLabel(prop)}
                                  </td>
                                  <td className="px-4 py-3">
                                    <select
                                      value={prop.availability}
                                      aria-label={`Change availability for ${prop.title}`}
                                      onChange={(e) =>
                                        void handleQuickAvailability(
                                          prop.id,
                                          e.target.value as AvailabilityStatus
                                        )
                                      }
                                      className="h-9 border border-[#E6E6DF] bg-white px-2 text-xs font-medium"
                                    >
                                      {(
                                        Object.keys(
                                          AVAILABILITY_LABELS
                                        ) as AvailabilityStatus[]
                                      ).map((st) => (
                                        <option key={st} value={st}>
                                          {AVAILABILITY_LABELS[st]}
                                        </option>
                                      ))}
                                    </select>
                                  </td>
                                  <td className="px-4 py-3">
                                    <button
                                      type="button"
                                      onClick={() => void handleTogglePublished(prop)}
                                      className={`h-8 border px-2.5 text-xs font-medium ${
                                        prop.published
                                          ? 'border-[#78816D] bg-[#F5F5F1] text-[#252925]'
                                          : 'border-[#E6E6DF] bg-white text-[#68716D]'
                                      }`}
                                    >
                                      {prop.published ? 'Published' : 'Draft'}
                                    </button>
                                  </td>
                                  <td className="px-4 py-3 text-right">
                                    <div className="inline-flex items-center gap-1">
                                      <Link
                                        href={`/properties/${prop.slug}`}
                                        target="_blank"
                                        aria-label={`Preview ${prop.title}`}
                                        className="inline-flex h-8 w-8 items-center justify-center border border-[#E6E6DF] bg-white hover:border-[#78816D]"
                                      >
                                        <ExternalLink className="h-3.5 w-3.5" />
                                      </Link>
                                      <button
                                        type="button"
                                        onClick={() => setEditingProperty(prop)}
                                        aria-label={`Edit ${prop.title}`}
                                        className="inline-flex h-8 w-8 items-center justify-center border border-[#E6E6DF] bg-white hover:border-[#78816D]"
                                      >
                                        <Edit3 className="h-3.5 w-3.5" />
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => void handleDuplicateProperty(prop)}
                                        aria-label={`Duplicate ${prop.title}`}
                                        className="inline-flex h-8 w-8 items-center justify-center border border-[#E6E6DF] bg-white hover:border-[#78816D]"
                                      >
                                        <Copy className="h-3.5 w-3.5" />
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() =>
                                          setDeleteTarget({
                                            type: 'property',
                                            id: prop.id,
                                            label: prop.title,
                                          })
                                        }
                                        aria-label={`Delete ${prop.title}`}
                                        className="inline-flex h-8 w-8 items-center justify-center border border-[#E6E6DF] bg-white text-[#9E3F35]"
                                      >
                                        <Trash2 className="h-3.5 w-3.5" />
                                      </button>
                                    </div>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>

                        {/* Mobile List Alternative */}
                        <div className="space-y-3 md:hidden">
                          {filteredAdminProperties.map((prop) => (
                            <div
                              key={prop.id}
                              className="border border-[#E6E6DF] bg-white p-4"
                            >
                              <div className="flex items-start justify-between gap-2">
                                <div>
                                  <p className="font-semibold text-[#252925]">
                                    {prop.title}
                                  </p>
                                  <p className="mt-0.5 text-xs text-[#68716D]">
                                    {prop.neighbourhood}, {prop.area}
                                  </p>
                                </div>
                                <span className="text-xs font-semibold text-[#78816D]">
                                  {prop.published ? 'Published' : 'Draft'}
                                </span>
                              </div>
                              <p className="tabular-nums mt-2 text-sm font-semibold">
                                {formatPriceLabel(prop)}
                              </p>
                              <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-[#E6E6DF] pt-3">
                                <select
                                  value={prop.availability}
                                  aria-label={`Availability for ${prop.title}`}
                                  onChange={(e) =>
                                    void handleQuickAvailability(
                                      prop.id,
                                      e.target.value as AvailabilityStatus
                                    )
                                  }
                                  className="h-9 flex-1 border border-[#E6E6DF] bg-[#F5F5F1] px-2 text-xs font-medium"
                                >
                                  {(
                                    Object.keys(
                                      AVAILABILITY_LABELS
                                    ) as AvailabilityStatus[]
                                  ).map((st) => (
                                    <option key={st} value={st}>
                                      {AVAILABILITY_LABELS[st]}
                                    </option>
                                  ))}
                                </select>
                                <button
                                  type="button"
                                  onClick={() => setEditingProperty(prop)}
                                  className="h-9 border border-[#E6E6DF] px-3 text-xs font-medium"
                                >
                                  Edit
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setDeleteTarget({
                                      type: 'property',
                                      id: prop.id,
                                      label: prop.title,
                                    })
                                  }
                                  className="h-9 border border-[#E6E6DF] px-3 text-xs font-medium text-[#9E3F35]"
                                >
                                  Delete
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </>
                    )}
                  </div>
                ))}

              {/* ENQUIRIES TAB */}
              {activeTab === 'enquiries' && (
                <div className="space-y-4">
                  {enquiries.length === 0 ? (
                    <div className="border border-[#E6E6DF] bg-white p-12 text-center">
                      <p className="text-base font-medium text-[#252925]">
                        No enquiries received yet
                      </p>
                      <p className="mt-1 text-sm text-[#68716D]">
                        Customer messages from the Contact page will appear here.
                      </p>
                    </div>
                  ) : (
                    enquiries.map((enq) => {
                      const waLink = buildWhatsAppUrl(
                        enq.phoneNumber,
                        `Hello ${enq.customerName}, thank you for contacting Haven Property regarding your enquiry.`
                      );
                      return (
                        <article
                          key={enq.id}
                          className="border border-[#E6E6DF] bg-white p-5 sm:p-6"
                        >
                          <div className="flex flex-col justify-between gap-4 border-b border-[#E6E6DF] pb-4 sm:flex-row sm:items-center">
                            <div>
                              <div className="flex flex-wrap items-center gap-2 text-xs text-[#68716D]">
                                <span className="font-semibold text-[#252925]">
                                  {ENQUIRY_CATEGORY_LABELS[enq.category]}
                                </span>
                                <span aria-hidden="true">·</span>
                                <span className="tabular-nums">
                                  {formatShortDate(enq.createdAt)}
                                </span>
                                {enq.propertyTitle && (
                                  <>
                                    <span aria-hidden="true">·</span>
                                    <span className="text-[#4A5842]">
                                      {enq.propertyTitle}
                                    </span>
                                  </>
                                )}
                              </div>
                              <h2 className="mt-1.5 text-lg font-semibold text-[#252925]">
                                {enq.customerName}
                              </h2>
                              <p className="tabular-nums text-xs text-[#68716D]">
                                {enq.phoneNumber}
                                {enq.email ? ` · ${enq.email}` : ''}
                              </p>
                            </div>

                            <div className="flex flex-wrap items-center gap-2.5">
                              <select
                                value={enq.status}
                                aria-label={`Update status for ${enq.customerName}`}
                                onChange={(e) =>
                                  void handleEnquiryStatus(
                                    enq.id,
                                    e.target.value as EnquiryStatus
                                  )
                                }
                                className="h-10 border border-[#E6E6DF] bg-[#F5F5F1] px-3 text-xs font-semibold"
                              >
                                {(
                                  Object.keys(
                                    ENQUIRY_STATUS_LABELS
                                  ) as EnquiryStatus[]
                                ).map((st) => (
                                  <option key={st} value={st}>
                                    {ENQUIRY_STATUS_LABELS[st]}
                                  </option>
                                ))}
                              </select>

                              <a
                                href={waLink}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex h-10 items-center gap-1.5 bg-[#78816D] px-4 text-xs font-semibold text-white uppercase hover:bg-[#666F5C]"
                              >
                                <MessageCircle className="h-3.5 w-3.5" />
                                WhatsApp
                              </a>
                            </div>
                          </div>

                          <p className="mt-4 text-sm leading-relaxed text-[#252925]/90">
                            {enq.message}
                          </p>
                        </article>
                      );
                    })
                  )}
                </div>
              )}

              {/* INSPECTIONS TAB */}
              {activeTab === 'inspections' && (
                <div className="space-y-4">
                  {inspections.length === 0 ? (
                    <div className="border border-[#E6E6DF] bg-white p-12 text-center">
                      <p className="text-base font-medium text-[#252925]">
                        No inspection requests yet
                      </p>
                    </div>
                  ) : (
                    inspections.map((insp) => {
                      const waLink = buildWhatsAppUrl(
                        insp.phoneNumber,
                        `Hello ${insp.customerName}, regarding your inspection request for ${insp.propertyTitle} (${insp.preferredDate} at ${insp.preferredTime}) on Haven Property:`
                      );
                      return (
                        <article
                          key={insp.id}
                          className="border border-[#E6E6DF] bg-white p-5 sm:p-6"
                        >
                          <div className="flex flex-col justify-between gap-4 border-b border-[#E6E6DF] pb-4 lg:flex-row lg:items-center">
                            <div>
                              <div className="flex flex-wrap items-center gap-2 text-xs text-[#68716D]">
                                <span className="font-semibold text-[#252925]">
                                  {INSPECTION_STATUS_LABELS[insp.status]}
                                </span>
                                <span aria-hidden="true">·</span>
                                <span className="tabular-nums">
                                  Requested {formatShortDate(insp.createdAt)}
                                </span>
                              </div>
                              <h2 className="mt-1.5 text-lg font-semibold text-[#252925]">
                                {insp.customerName}{' '}
                                <span className="tabular-nums text-sm font-normal text-[#68716D]">
                                  ({insp.phoneNumber})
                                </span>
                              </h2>
                              <p className="mt-1 text-sm text-[#68716D]">
                                Property:{' '}
                                <Link
                                  href={`/properties/${insp.propertySlug}`}
                                  target="_blank"
                                  className="font-medium text-[#252925] underline decoration-[#E6E6DF] underline-offset-4"
                                >
                                  {insp.propertyTitle}
                                </Link>{' '}
                                ({insp.propertyLocation})
                              </p>
                              <p className="tabular-nums mt-1.5 text-sm font-semibold text-[#252925]">
                                Preferred schedule: {insp.preferredDate} at{' '}
                                {insp.preferredTime}
                              </p>
                            </div>

                            <div className="flex flex-wrap items-center gap-2">
                              <button
                                type="button"
                                onClick={() =>
                                  void handleInspectionStatus(insp.id, 'approved')
                                }
                                className="h-9 bg-[#252925] px-3.5 text-xs font-semibold text-white uppercase hover:bg-[#3A403A]"
                              >
                                Approve
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setRescheduleTarget(insp);
                                  setRescheduleDate(insp.preferredDate);
                                  setRescheduleTime(insp.preferredTime);
                                  setRescheduleNote(insp.agentNote || '');
                                }}
                                className="h-9 border border-[#E6E6DF] bg-white px-3.5 text-xs font-semibold text-[#252925] uppercase hover:border-[#78816D]"
                              >
                                Reschedule
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  void handleInspectionStatus(insp.id, 'completed')
                                }
                                className="h-9 border border-[#E6E6DF] bg-[#F5F5F1] px-3 text-xs font-medium text-[#252925]"
                              >
                                Complete
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  void handleInspectionStatus(insp.id, 'cancelled')
                                }
                                className="h-9 border border-[#E6E6DF] bg-white px-3 text-xs font-medium text-[#9E3F35]"
                              >
                                Reject
                              </button>
                              <a
                                href={waLink}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex h-9 items-center gap-1.5 bg-[#78816D] px-3.5 text-xs font-semibold text-white uppercase"
                              >
                                <MessageCircle className="h-3.5 w-3.5" />
                                WhatsApp
                              </a>
                            </div>
                          </div>

                          {(insp.message || insp.agentNote) && (
                            <div className="mt-4 space-y-1.5 text-xs text-[#68716D]">
                              {insp.message && (
                                <p>
                                  <strong className="text-[#252925]">Customer note:</strong>{' '}
                                  {insp.message}
                                </p>
                              )}
                              {insp.agentNote && (
                                <p>
                                  <strong className="text-[#252925]">Agent note:</strong>{' '}
                                  {insp.agentNote}
                                </p>
                              )}
                            </div>
                          )}
                        </article>
                      );
                    })
                  )}
                </div>
              )}

              {/* LOCATIONS TAB */}
              {activeTab === 'locations' && (
                <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
                  <form
                    onSubmit={handleCreateLocation}
                    className="space-y-4 border border-[#E6E6DF] bg-white p-6 lg:col-span-5"
                  >
                    <h2 className="text-sm font-semibold uppercase">Add Location Area</h2>
                    <div>
                      <label htmlFor="loc-name" className="mb-1 block text-xs font-semibold">
                        Neighbourhood / Area name *
                      </label>
                      <input
                        id="loc-name"
                        type="text"
                        required
                        value={newLocName}
                        onChange={(e) => setNewLocName(e.target.value)}
                        placeholder="e.g. Ikoyi"
                        className="h-10 w-full border border-[#E6E6DF] bg-[#F5F5F1] px-3 text-sm"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label htmlFor="loc-city" className="mb-1 block text-xs font-semibold">
                          City
                        </label>
                        <input
                          id="loc-city"
                          type="text"
                          value={newLocCity}
                          onChange={(e) => setNewLocCity(e.target.value)}
                          className="h-10 w-full border border-[#E6E6DF] bg-[#F5F5F1] px-3 text-sm"
                        />
                      </div>
                      <div>
                        <label htmlFor="loc-state" className="mb-1 block text-xs font-semibold">
                          State
                        </label>
                        <input
                          id="loc-state"
                          type="text"
                          value={newLocState}
                          onChange={(e) => setNewLocState(e.target.value)}
                          className="h-10 w-full border border-[#E6E6DF] bg-[#F5F5F1] px-3 text-sm"
                        />
                      </div>
                    </div>
                    <div>
                      <label htmlFor="loc-desc" className="mb-1 block text-xs font-semibold">
                        Description
                      </label>
                      <textarea
                        id="loc-desc"
                        rows={3}
                        value={newLocDesc}
                        onChange={(e) => setNewLocDesc(e.target.value)}
                        placeholder="Short factual summary of properties in this area"
                        className="w-full border border-[#E6E6DF] bg-[#F5F5F1] p-3 text-sm"
                      />
                    </div>
                    <div>
                      <label htmlFor="loc-img" className="mb-1 block text-xs font-semibold">
                        Representative photograph
                      </label>
                      <select
                        id="loc-img"
                        value={newLocImage}
                        onChange={(e) => setNewLocImage(e.target.value)}
                        className="h-10 w-full border border-[#E6E6DF] bg-[#F5F5F1] px-3 text-sm"
                      >
                        <option value="/images/haven/hero-residence.jpg">Contemporary Residence</option>
                        <option value="/images/haven/living-room.jpg">Modern Apartment Living</option>
                        <option value="/images/haven/compact-studio.jpg">Studio Interior</option>
                        <option value="/images/haven/bedroom-suite.jpg">Bedroom Suite</option>
                        <option value="/images/haven/terrace-duplex.jpg">Terrace Duplex</option>
                      </select>
                    </div>
                    <button
                      type="submit"
                      className="h-11 w-full bg-[#252925] text-xs font-semibold text-white uppercase hover:bg-[#3A403A]"
                    >
                      Add Location
                    </button>
                  </form>

                  <div className="space-y-3 lg:col-span-7">
                    {locations.map((loc) => (
                      <div
                        key={loc.id}
                        className="flex items-center justify-between gap-4 border border-[#E6E6DF] bg-white p-4"
                      >
                        <div className="flex items-center gap-4">
                          <div className="relative h-14 w-20 shrink-0 overflow-hidden border border-[#E6E6DF]">
                            <SafeImage
                              src={loc.imageUrl}
                              alt={loc.imageAlt}
                              fill
                              sizes="80px"
                              className="object-cover"
                            />
                          </div>
                          <div>
                            <h3 className="font-semibold text-[#252925]">
                              {loc.name}
                            </h3>
                            <p className="text-xs text-[#68716D]">
                              {loc.city}, {loc.state}
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            setDeleteTarget({
                              type: 'location',
                              id: loc.id,
                              label: loc.name,
                            })
                          }
                          aria-label={`Delete ${loc.name}`}
                          className="inline-flex h-9 w-9 items-center justify-center border border-[#E6E6DF] text-[#9E3F35]"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* AGENT PROFILE SETTINGS TAB */}
              {activeTab === 'settings' && agentProfile && (
                <form
                  onSubmit={handleSaveSettings}
                  className="max-w-3xl space-y-6 border border-[#E6E6DF] bg-white p-6 sm:p-8"
                >
                  <div className="flex flex-wrap items-center gap-5 border-b border-[#E6E6DF] pb-6">
                    <div className="relative h-20 w-20 shrink-0 overflow-hidden border border-[#E6E6DF]">
                      <SafeImage
                        src={agentProfile.profilePhotoUrl}
                        alt={agentProfile.agentName}
                        fill
                        sizes="80px"
                        className="object-cover"
                      />
                    </div>
                    <div>
                      <label className="inline-flex h-10 cursor-pointer items-center gap-2 border border-[#E6E6DF] bg-[#F5F5F1] px-4 text-xs font-semibold text-[#252925] hover:border-[#78816D]">
                        <Upload className="h-3.5 w-3.5" />
                        Update profile photo
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          onChange={(e) =>
                            void handleProfilePhotoUpload(e.target.files?.[0])
                          }
                          className="sr-only"
                        />
                      </label>
                      <p className="mt-1.5 text-xs text-[#68716D]">
                        Changes reflect across About, Contact, Property Detail, and Footer.
                      </p>
                    </div>
                  </div>

                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label htmlFor="set-biz" className="mb-1 block text-xs font-semibold">
                        Business name
                      </label>
                      <input
                        id="set-biz"
                        type="text"
                        value={agentProfile.businessName}
                        onChange={(e) =>
                          setAgentProfile({
                            ...agentProfile,
                            businessName: e.target.value,
                          })
                        }
                        className="h-11 w-full border border-[#E6E6DF] bg-[#F5F5F1] px-3 text-sm"
                      />
                    </div>
                    <div>
                      <label htmlFor="set-agent" className="mb-1 block text-xs font-semibold">
                        Agent name
                      </label>
                      <input
                        id="set-agent"
                        type="text"
                        value={agentProfile.agentName}
                        onChange={(e) =>
                          setAgentProfile({
                            ...agentProfile,
                            agentName: e.target.value,
                          })
                        }
                        className="h-11 w-full border border-[#E6E6DF] bg-[#F5F5F1] px-3 text-sm"
                      />
                    </div>
                    <div>
                      <label htmlFor="set-phone" className="mb-1 block text-xs font-semibold">
                        Phone number
                      </label>
                      <input
                        id="set-phone"
                        type="text"
                        value={agentProfile.phoneNumber}
                        onChange={(e) =>
                          setAgentProfile({
                            ...agentProfile,
                            phoneNumber: e.target.value,
                          })
                        }
                        className="h-11 w-full tabular-nums border border-[#E6E6DF] bg-[#F5F5F1] px-3 text-sm"
                      />
                    </div>
                    <div>
                      <label htmlFor="set-wa" className="mb-1 block text-xs font-semibold">
                        WhatsApp number (central routing)
                      </label>
                      <input
                        id="set-wa"
                        type="text"
                        value={agentProfile.whatsappNumber}
                        onChange={(e) =>
                          setAgentProfile({
                            ...agentProfile,
                            whatsappNumber: e.target.value,
                          })
                        }
                        className="h-11 w-full tabular-nums border border-[#E6E6DF] bg-[#F5F5F1] px-3 text-sm"
                      />
                    </div>
                    <div>
                      <label htmlFor="set-email" className="mb-1 block text-xs font-semibold">
                        Contact email
                      </label>
                      <input
                        id="set-email"
                        type="email"
                        value={agentProfile.email}
                        onChange={(e) =>
                          setAgentProfile({ ...agentProfile, email: e.target.value })
                        }
                        className="h-11 w-full border border-[#E6E6DF] bg-[#F5F5F1] px-3 text-sm"
                      />
                    </div>
                    <div>
                      <label htmlFor="set-hours" className="mb-1 block text-xs font-semibold">
                        Business hours
                      </label>
                      <input
                        id="set-hours"
                        type="text"
                        value={agentProfile.businessHours}
                        onChange={(e) =>
                          setAgentProfile({
                            ...agentProfile,
                            businessHours: e.target.value,
                          })
                        }
                        className="h-11 w-full border border-[#E6E6DF] bg-[#F5F5F1] px-3 text-sm"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label htmlFor="set-address" className="mb-1 block text-xs font-semibold">
                        Office address
                      </label>
                      <input
                        id="set-address"
                        type="text"
                        value={agentProfile.officeAddress}
                        onChange={(e) =>
                          setAgentProfile({
                            ...agentProfile,
                            officeAddress: e.target.value,
                          })
                        }
                        className="h-11 w-full border border-[#E6E6DF] bg-[#F5F5F1] px-3 text-sm"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label htmlFor="set-desc" className="mb-1 block text-xs font-semibold">
                        Business description
                      </label>
                      <textarea
                        id="set-desc"
                        rows={3}
                        value={agentProfile.businessDescription}
                        onChange={(e) =>
                          setAgentProfile({
                            ...agentProfile,
                            businessDescription: e.target.value,
                          })
                        }
                        className="w-full border border-[#E6E6DF] bg-[#F5F5F1] p-3 text-sm"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label htmlFor="set-locs" className="mb-1 block text-xs font-semibold">
                        Service locations (comma-separated)
                      </label>
                      <input
                        id="set-locs"
                        type="text"
                        value={agentProfile.serviceLocations.join(', ')}
                        onChange={(e) =>
                          setAgentProfile({
                            ...agentProfile,
                            serviceLocations: e.target.value
                              .split(',')
                              .map((s) => s.trim())
                              .filter(Boolean),
                          })
                        }
                        className="h-11 w-full border border-[#E6E6DF] bg-[#F5F5F1] px-3 text-sm"
                      />
                    </div>
                    <div>
                      <label htmlFor="set-ig" className="mb-1 block text-xs font-semibold">
                        Instagram URL
                      </label>
                      <input
                        id="set-ig"
                        type="url"
                        value={agentProfile.socialLinks.instagram || ''}
                        onChange={(e) =>
                          setAgentProfile({
                            ...agentProfile,
                            socialLinks: {
                              ...agentProfile.socialLinks,
                              instagram: e.target.value,
                            },
                          })
                        }
                        className="h-11 w-full border border-[#E6E6DF] bg-[#F5F5F1] px-3 text-sm"
                      />
                    </div>
                    <div>
                      <label htmlFor="set-li" className="mb-1 block text-xs font-semibold">
                        LinkedIn URL
                      </label>
                      <input
                        id="set-li"
                        type="url"
                        value={agentProfile.socialLinks.linkedin || ''}
                        onChange={(e) =>
                          setAgentProfile({
                            ...agentProfile,
                            socialLinks: {
                              ...agentProfile.socialLinks,
                              linkedin: e.target.value,
                            },
                          })
                        }
                        className="h-11 w-full border border-[#E6E6DF] bg-[#F5F5F1] px-3 text-sm"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="inline-flex h-11 items-center justify-center bg-[#252925] px-6 text-xs font-semibold tracking-[0.08em] text-white uppercase hover:bg-[#3A403A]"
                  >
                    Save Profile Settings
                  </button>
                </form>
              )}
            </>
          )}
        </main>
      </div>

      {/* Mobile Sidebar Drawer */}
      <AnimatePresence>
        {mobileNavOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: reduced ? 0 : 0.2 }}
              onClick={() => setMobileNavOpen(false)}
              className="fixed inset-0 bg-[#252925]/45"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: reduced ? 0 : 0.25, ease: [0.16, 1, 0.3, 1] }}
              className="fixed top-0 bottom-0 left-0 w-72 border-r border-[#E6E6DF] bg-white"
            >
              <button
                type="button"
                onClick={() => setMobileNavOpen(false)}
                aria-label="Close menu"
                className="absolute top-3 right-3 inline-flex h-9 w-9 items-center justify-center border border-[#E6E6DF]"
              >
                <X className="h-4 w-4" />
              </button>
              {sidebarContent}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Delete Confirmation Dialog */}
      {deleteTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Confirm deletion"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#252925]/55 p-4"
        >
          <div className="w-full max-w-md border border-[#E6E6DF] bg-white p-6">
            <h3 className="text-lg font-semibold text-[#252925]">
              Confirm deletion
            </h3>
            <p className="mt-2 text-sm text-[#68716D]">
              Are you sure you want to remove <strong>{deleteTarget.label}</strong>? This action cannot be undone.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="h-10 border border-[#E6E6DF] px-4 text-xs font-semibold uppercase"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => void handleConfirmDelete()}
                className="h-10 bg-[#9E3F35] px-4 text-xs font-semibold text-white uppercase"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reschedule Inspection Dialog */}
      {rescheduleTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Reschedule inspection"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#252925]/55 p-4"
        >
          <div className="w-full max-w-md border border-[#E6E6DF] bg-white p-6">
            <h3 className="text-lg font-semibold text-[#252925]">
              Reschedule inspection
            </h3>
            <p className="mt-1 text-xs text-[#68716D]">
              {rescheduleTarget.customerName} · {rescheduleTarget.propertyTitle}
            </p>
            <div className="mt-4 space-y-3">
              <div>
                <label htmlFor="resched-date" className="mb-1 block text-xs font-semibold">
                  New date
                </label>
                <input
                  id="resched-date"
                  type="date"
                  value={rescheduleDate}
                  onChange={(e) => setRescheduleDate(e.target.value)}
                  className="h-10 w-full border border-[#E6E6DF] bg-[#F5F5F1] px-3 text-sm"
                />
              </div>
              <div>
                <label htmlFor="resched-time" className="mb-1 block text-xs font-semibold">
                  New time
                </label>
                <input
                  id="resched-time"
                  type="text"
                  value={rescheduleTime}
                  onChange={(e) => setRescheduleTime(e.target.value)}
                  className="h-10 w-full border border-[#E6E6DF] bg-[#F5F5F1] px-3 text-sm"
                />
              </div>
              <div>
                <label htmlFor="resched-note" className="mb-1 block text-xs font-semibold">
                  Agent note
                </label>
                <textarea
                  id="resched-note"
                  rows={2}
                  value={rescheduleNote}
                  onChange={(e) => setRescheduleNote(e.target.value)}
                  className="w-full border border-[#E6E6DF] bg-[#F5F5F1] p-2.5 text-sm"
                />
              </div>
            </div>
            <div className="mt-5 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setRescheduleTarget(null)}
                className="h-10 border border-[#E6E6DF] px-4 text-xs font-semibold uppercase"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  void handleInspectionStatus(rescheduleTarget.id, 'rescheduled', {
                    preferredDate: rescheduleDate,
                    preferredTime: rescheduleTime,
                    agentNote: rescheduleNote,
                  });
                  setRescheduleTarget(null);
                }}
                className="h-10 bg-[#252925] px-4 text-xs font-semibold text-white uppercase"
              >
                Save Schedule
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: reduced ? 0 : 0.2 }}
            role="status"
            className={`fixed right-5 bottom-5 z-50 border px-4 py-3 text-xs font-semibold text-white shadow-sm ${
              toast.type === 'error'
                ? 'border-[#9E3F35] bg-[#9E3F35]'
                : 'border-[#252925] bg-[#252925]'
            }`}
          >
            {toast.message}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
