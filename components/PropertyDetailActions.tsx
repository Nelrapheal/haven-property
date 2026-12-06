'use client';

import { FormEvent, useState, useSyncExternalStore } from 'react';
import {
  Calendar,
  Check,
  Copy,
  MessageCircle,
  Phone,
  Share2,
} from 'lucide-react';
import {
  buildInspectionWhatsAppMessage,
  buildPropertyWhatsAppMessage,
  buildWhatsAppUrl,
  formatPriceLabel,
  validateInspectionInput,
} from '@/lib/property-logic';
import { AgentProfile, Property } from '@/lib/types';
import { SafeImage } from './SafeImage';

const emptySubscribe = () => () => {};

export function PropertyDetailActions({
  property,
  agentProfile,
}: {
  property: Property;
  agentProfile: AgentProfile;
}) {
  const origin = useSyncExternalStore(
    emptySubscribe,
    () => window.location.origin,
    () => ''
  );
  const supportsNativeShare = useSyncExternalStore(
    emptySubscribe,
    () => typeof navigator !== 'undefined' && typeof navigator.share === 'function',
    () => false
  );
  const [copied, setCopied] = useState(false);

  // Inspection request form state
  const [customerName, setCustomerName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [email, setEmail] = useState('');
  const [preferredDate, setPreferredDate] = useState('');
  const [preferredTime, setPreferredTime] = useState('11:00 AM');
  const [message, setMessage] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submittedRequest, setSubmittedRequest] = useState<{
    id: string;
    preferredDate: string;
    preferredTime: string;
  } | null>(null);

  const shareUrl = origin
    ? `${origin}/properties/${property.slug}`
    : `/properties/${property.slug}`;

  const whatsappEnquiryUrl = buildWhatsAppUrl(
    agentProfile.whatsappNumber,
    buildPropertyWhatsAppMessage(property, origin || undefined)
  );

  const whatsappInspectionUrl = buildWhatsAppUrl(
    agentProfile.whatsappNumber,
    buildInspectionWhatsAppMessage(property, origin || undefined)
  );

  const shareWhatsAppUrl = buildWhatsAppUrl(
    '',
    `Take a look at ${property.title} in ${property.neighbourhood}, ${property.city} (${formatPriceLabel(property)}) on Haven Property: ${shareUrl}`
  );

  const handleCopyLink = async () => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(shareUrl);
      } else {
        throw new Error('Clipboard API unavailable');
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    } catch {
      try {
        const el = document.createElement('textarea');
        el.value = shareUrl;
        el.setAttribute('readonly', '');
        el.style.position = 'fixed';
        el.style.opacity = '0';
        document.body.appendChild(el);
        el.select();
        const ok = document.execCommand('copy');
        document.body.removeChild(el);
        if (ok) {
          setCopied(true);
          setTimeout(() => setCopied(false), 2400);
          return;
        }
      } catch {
        // Ignore fallback failure
      }
      setCopied(false);
    }
  };

  const handleNativeShare = async () => {
    if (!navigator.share) return;
    try {
      await navigator.share({
        title: `${property.title} — Haven Property`,
        text: `${property.title} in ${property.neighbourhood}, ${property.city} · ${formatPriceLabel(property)}`,
        url: shareUrl,
      });
    } catch {
      // User dismissed share sheet
    }
  };

  const handleInspectionSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError('');

    const validation = validateInspectionInput({
      customerName,
      phoneNumber,
      email,
      preferredDate,
      preferredTime,
    });
    if (!validation.valid) {
      setFieldErrors(validation.errors);
      return;
    }

    setFieldErrors({});
    setSubmitting(true);

    try {
      const res = await fetch('/api/inspections', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          propertyId: property.id,
          customerName,
          phoneNumber,
          email,
          preferredDate,
          preferredTime,
          message,
        }),
      });
      const data = (await res.json()) as {
        error?: string;
        errors?: Record<string, string>;
        inspection?: { id: string; preferredDate: string; preferredTime: string };
      };

      if (!res.ok) {
        if (data.errors) setFieldErrors(data.errors);
        setSubmitError(data.error || 'Could not submit your inspection request.');
        return;
      }

      if (data.inspection) {
        setSubmittedRequest(data.inspection);
        setCustomerName('');
        setPhoneNumber('');
        setEmail('');
        setMessage('');
      }
    } catch {
      setSubmitError('Network error while sending your inspection request.');
    } finally {
      setSubmitting(false);
    }
  };

  const scrollToInspection = () => {
    const el = document.getElementById('inspection-request-form');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="space-y-6 lg:sticky lg:top-24">
      {/* Primary Actions Box */}
      <div className="border border-[#E6E6DF] bg-white p-6">
        <p className="text-xs font-semibold tracking-[0.14em] text-[#A58B69] uppercase">
          Direct enquiry
        </p>
        <p className="tabular-nums mt-2 text-2xl font-semibold text-[#252925]">
          {formatPriceLabel(property)}
        </p>
        <p className="mt-1 text-xs text-[#68716D]">
          {property.neighbourhood}, {property.area}, {property.city}
        </p>

        <div className="mt-6 flex flex-col gap-3">
          <a
            href={whatsappEnquiryUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-12 w-full items-center justify-center gap-2 bg-[#78816D] px-5 text-xs font-semibold tracking-[0.1em] text-white uppercase transition-colors hover:bg-[#666F5C]"
          >
            <MessageCircle className="h-4 w-4" />
            Enquire via WhatsApp
          </a>
          <button
            type="button"
            onClick={scrollToInspection}
            className="inline-flex h-12 w-full items-center justify-center gap-2 border border-[#252925] bg-white px-5 text-xs font-semibold tracking-[0.1em] text-[#252925] uppercase transition-colors hover:bg-[#252925] hover:text-white"
          >
            <Calendar className="h-4 w-4" />
            Request an Inspection
          </button>
        </div>

        {/* Share property bar */}
        <div className="mt-6 border-t border-[#E6E6DF] pt-5">
          <p className="mb-3 text-xs font-semibold tracking-[0.1em] text-[#68716D] uppercase">
            Share this listing
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleCopyLink}
              className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 whitespace-nowrap border border-[#E6E6DF] bg-[#F5F5F1] px-3 text-xs font-medium text-[#252925] transition-colors hover:border-[#78816D]"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#4A5842]" />
                  Link copied
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  Copy link
                </>
              )}
            </button>
            <a
              href={shareWhatsAppUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 whitespace-nowrap border border-[#E6E6DF] bg-[#F5F5F1] px-3 text-xs font-medium text-[#252925] transition-colors hover:border-[#78816D]"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              WhatsApp Share
            </a>
            {supportsNativeShare && (
              <button
                type="button"
                onClick={handleNativeShare}
                aria-label="Share via device"
                className="inline-flex h-10 items-center justify-center gap-1.5 border border-[#E6E6DF] bg-[#F5F5F1] px-3 text-xs font-medium text-[#252925] transition-colors hover:border-[#78816D]"
              >
                <Share2 className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Agent Profile Card */}
      <div className="border border-[#E6E6DF] bg-white p-6">
        <div className="flex items-center gap-4">
          <div className="relative h-14 w-14 shrink-0 overflow-hidden border border-[#E6E6DF] bg-[#E6E6DF]">
            <SafeImage
              src={agentProfile.profilePhotoUrl}
              alt={agentProfile.agentName}
              fill
              sizes="56px"
              className="object-cover"
            />
          </div>
          <div>
            <p className="text-xs font-semibold tracking-[0.12em] text-[#A58B69] uppercase">
              Represented by
            </p>
            <h3 className="mt-0.5 text-base font-semibold text-[#252925]">
              {agentProfile.agentName}
            </h3>
            <p className="text-xs text-[#68716D]">{agentProfile.roleTitle}</p>
          </div>
        </div>

        <p className="mt-4 text-xs leading-relaxed text-[#68716D]">
          {agentProfile.businessDescription}
        </p>

        <div className="mt-4 space-y-2 border-t border-[#E6E6DF] pt-4 text-xs text-[#252925]">
          <div className="flex items-center justify-between">
            <span className="text-[#68716D]">Phone</span>
            <a
              href={`tel:${agentProfile.phoneNumber}`}
              className="tabular-nums inline-flex items-center gap-1 font-medium hover:text-[#78816D]"
            >
              <Phone className="h-3 w-3" />
              {agentProfile.phoneNumber}
            </a>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-[#68716D]">WhatsApp</span>
            <a
              href={whatsappEnquiryUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="tabular-nums font-medium text-[#4A5842] hover:underline"
            >
              {agentProfile.whatsappNumber}
            </a>
          </div>
        </div>

        <a
          href={whatsappEnquiryUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 inline-flex h-10 w-full items-center justify-center border border-[#E6E6DF] bg-[#F5F5F1] text-xs font-semibold tracking-[0.08em] text-[#252925] uppercase transition-colors hover:border-[#78816D]"
        >
          Contact This Agent
        </a>
      </div>

      {/* Inspection Request Form */}
      <div
        id="inspection-request-form"
        className="border border-[#E6E6DF] bg-white p-6"
      >
        <p className="text-xs font-semibold tracking-[0.14em] text-[#A58B69] uppercase">
          Schedule a viewing
        </p>
        <h3 className="mt-1.5 text-lg font-semibold text-[#252925]">
          Request a physical inspection
        </h3>
        <p className="mt-1 text-xs leading-relaxed text-[#68716D]">
          Submit your preferred date and time. Haven Property will follow up directly to
          confirm availability.
        </p>

        {submittedRequest ? (
          <div
            role="status"
            className="mt-5 border border-[#78816D] bg-[#F5F5F1] p-4 text-sm text-[#252925]"
          >
            <p className="font-semibold">Inspection request received</p>
            <p className="mt-1 text-xs leading-relaxed text-[#68716D]">
              Your request for <span className="tabular-nums font-medium text-[#252925]">{submittedRequest.preferredDate}</span> at{' '}
              <span className="tabular-nums font-medium text-[#252925]">{submittedRequest.preferredTime}</span> has been recorded as{' '}
              <strong>Pending Review</strong>. {agentProfile.agentName} will contact you to
              confirm the final appointment time.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <a
                href={whatsappInspectionUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-9 items-center gap-1.5 bg-[#78816D] px-3.5 text-xs font-medium text-white"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                Follow up on WhatsApp
              </a>
              <button
                type="button"
                onClick={() => setSubmittedRequest(null)}
                className="inline-flex h-9 items-center border border-[#E6E6DF] bg-white px-3 text-xs font-medium text-[#252925]"
              >
                Submit another request
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleInspectionSubmit} noValidate className="mt-5 space-y-4">
            <div>
              <label
                htmlFor="insp-name"
                className="mb-1 block text-xs font-semibold text-[#252925]"
              >
                Full name *
              </label>
              <input
                id="insp-name"
                type="text"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="e.g. Tunde Bakare"
                className="h-11 w-full border border-[#E6E6DF] bg-[#F5F5F1] px-3 text-sm text-[#252925] focus:border-[#78816D] focus:outline-none"
              />
              {fieldErrors.customerName && (
                <p className="mt-1 text-xs text-[#9E3F35]">{fieldErrors.customerName}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="insp-phone"
                className="mb-1 block text-xs font-semibold text-[#252925]"
              >
                Phone / WhatsApp number *
              </label>
              <input
                id="insp-phone"
                type="tel"
                required
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                placeholder="e.g. 0803 123 4567"
                className="h-11 w-full tabular-nums border border-[#E6E6DF] bg-[#F5F5F1] px-3 text-sm text-[#252925] focus:border-[#78816D] focus:outline-none"
              />
              {fieldErrors.phoneNumber && (
                <p className="mt-1 text-xs text-[#9E3F35]">{fieldErrors.phoneNumber}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="insp-email"
                className="mb-1 block text-xs font-semibold text-[#252925]"
              >
                Email address (optional)
              </label>
              <input
                id="insp-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="h-11 w-full border border-[#E6E6DF] bg-[#F5F5F1] px-3 text-sm text-[#252925] focus:border-[#78816D] focus:outline-none"
              />
              {fieldErrors.email && (
                <p className="mt-1 text-xs text-[#9E3F35]">{fieldErrors.email}</p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="insp-date"
                  className="mb-1 block text-xs font-semibold text-[#252925]"
                >
                  Preferred date *
                </label>
                <input
                  id="insp-date"
                  type="date"
                  required
                  value={preferredDate}
                  onChange={(e) => setPreferredDate(e.target.value)}
                  className="h-11 w-full tabular-nums border border-[#E6E6DF] bg-[#F5F5F1] px-3 text-sm text-[#252925] focus:border-[#78816D] focus:outline-none"
                />
                {fieldErrors.preferredDate && (
                  <p className="mt-1 text-xs text-[#9E3F35]">{fieldErrors.preferredDate}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="insp-time"
                  className="mb-1 block text-xs font-semibold text-[#252925]"
                >
                  Preferred time *
                </label>
                <select
                  id="insp-time"
                  value={preferredTime}
                  onChange={(e) => setPreferredTime(e.target.value)}
                  className="h-11 w-full border border-[#E6E6DF] bg-[#F5F5F1] px-3 text-sm text-[#252925] focus:border-[#78816D] focus:outline-none"
                >
                  <option value="9:30 AM">9:30 AM</option>
                  <option value="11:00 AM">11:00 AM</option>
                  <option value="1:00 PM">1:00 PM</option>
                  <option value="3:00 PM">3:00 PM</option>
                  <option value="4:30 PM">4:30 PM</option>
                </select>
                {fieldErrors.preferredTime && (
                  <p className="mt-1 text-xs text-[#9E3F35]">{fieldErrors.preferredTime}</p>
                )}
              </div>
            </div>

            <div>
              <label
                htmlFor="insp-message"
                className="mb-1 block text-xs font-semibold text-[#252925]"
              >
                Additional notes (optional)
              </label>
              <textarea
                id="insp-message"
                rows={3}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Any questions or preferred arrival window..."
                className="w-full border border-[#E6E6DF] bg-[#F5F5F1] p-3 text-sm text-[#252925] focus:border-[#78816D] focus:outline-none"
              />
            </div>

            {submitError && (
              <p role="alert" className="text-xs font-medium text-[#9E3F35]">
                {submitError}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex h-11 w-full items-center justify-center bg-[#252925] px-5 text-xs font-semibold tracking-[0.1em] text-white uppercase transition-colors hover:bg-[#3A403A] disabled:opacity-60"
            >
              {submitting ? 'Submitting request...' : 'Submit Inspection Request'}
            </button>
          </form>
        )}
      </div>

      {/* Compact mobile fixed bar (stays well below 15% viewport height cap) */}
      <div className="fixed right-0 bottom-0 left-0 z-30 flex items-center gap-2 border-t border-[#E6E6DF] bg-white/95 px-4 py-2.5 backdrop-blur-md lg:hidden">
        <a
          href={whatsappEnquiryUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-11 flex-1 items-center justify-center gap-1.5 bg-[#78816D] px-3 text-xs font-semibold tracking-[0.06em] text-white uppercase"
        >
          <MessageCircle className="h-4 w-4" />
          WhatsApp
        </a>
        <button
          type="button"
          onClick={scrollToInspection}
          className="inline-flex h-11 flex-1 items-center justify-center gap-1.5 border border-[#252925] bg-white px-3 text-xs font-semibold tracking-[0.06em] text-[#252925] uppercase"
        >
          <Calendar className="h-4 w-4" />
          Inspect
        </button>
      </div>
    </div>
  );
}
