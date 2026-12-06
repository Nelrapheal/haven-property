'use client';

import { FormEvent, useState } from 'react';
import { MessageCircle } from 'lucide-react';
import {
  buildGeneralWhatsAppMessage,
  buildWhatsAppUrl,
  validateEnquiryInput,
} from '@/lib/property-logic';
import { ENQUIRY_CATEGORY_LABELS, EnquiryCategory } from '@/lib/types';

const CATEGORIES: EnquiryCategory[] = [
  'property-enquiry',
  'inspection-request',
  'property-availability',
  'general-question',
  'list-property',
];

export function ContactFormClient({
  initialCategory,
  whatsappNumber,
}: {
  initialCategory?: EnquiryCategory;
  whatsappNumber: string;
}) {
  const [customerName, setCustomerName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [email, setEmail] = useState('');
  const [category, setCategory] = useState<EnquiryCategory>(
    initialCategory && CATEGORIES.includes(initialCategory)
      ? initialCategory
      : 'property-enquiry'
  );
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError('');

    const validation = validateEnquiryInput({
      customerName,
      phoneNumber,
      email,
      category,
      message,
    });
    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }

    setErrors({});
    setSubmitting(true);

    try {
      const res = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName,
          phoneNumber,
          email,
          category,
          message,
        }),
      });
      const data = (await res.json()) as {
        error?: string;
        errors?: Record<string, string>;
      };

      if (!res.ok) {
        if (data.errors) setErrors(data.errors);
        setSubmitError(data.error || 'Could not submit your enquiry.');
        return;
      }

      setSubmitted(true);
      setCustomerName('');
      setPhoneNumber('');
      setEmail('');
      setMessage('');
    } catch {
      setSubmitError('Network error while sending your enquiry.');
    } finally {
      setSubmitting(false);
    }
  };

  const whatsappDirect = buildWhatsAppUrl(
    whatsappNumber,
    buildGeneralWhatsAppMessage(
      category === 'list-property' ? 'list-property' : 'general'
    )
  );

  if (submitted) {
    return (
      <div
        role="status"
        className="border border-[#78816D] bg-[#F5F5F1] p-6 sm:p-8"
      >
        <h2 className="text-xl font-semibold text-[#252925]">
          Your message has been received
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-[#68716D]">
          Thank you for reaching out to Haven Property. Your enquiry has been saved for
          agent review and follow-up.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <a
            href={whatsappDirect}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-11 items-center gap-2 bg-[#78816D] px-5 text-xs font-semibold tracking-[0.08em] text-white uppercase"
          >
            <MessageCircle className="h-4 w-4" />
            Message on WhatsApp
          </a>
          <button
            type="button"
            onClick={() => setSubmitted(false)}
            className="inline-flex h-11 items-center border border-[#252925] bg-white px-5 text-xs font-semibold tracking-[0.08em] text-[#252925] uppercase"
          >
            Send another enquiry
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label
            htmlFor="contact-name"
            className="mb-1.5 block text-xs font-semibold text-[#252925]"
          >
            Full name *
          </label>
          <input
            id="contact-name"
            type="text"
            required
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            placeholder="Your full name"
            className="h-11 w-full border border-[#E6E6DF] bg-[#F5F5F1] px-3 text-sm text-[#252925] focus:border-[#78816D] focus:outline-none"
          />
          {errors.customerName && (
            <p className="mt-1 text-xs text-[#9E3F35]">{errors.customerName}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="contact-phone"
            className="mb-1.5 block text-xs font-semibold text-[#252925]"
          >
            Phone / WhatsApp number *
          </label>
          <input
            id="contact-phone"
            type="tel"
            required
            value={phoneNumber}
            onChange={(e) => setPhoneNumber(e.target.value)}
            placeholder="e.g. 0803 123 4567"
            className="h-11 w-full tabular-nums border border-[#E6E6DF] bg-[#F5F5F1] px-3 text-sm text-[#252925] focus:border-[#78816D] focus:outline-none"
          />
          {errors.phoneNumber && (
            <p className="mt-1 text-xs text-[#9E3F35]">{errors.phoneNumber}</p>
          )}
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label
            htmlFor="contact-email"
            className="mb-1.5 block text-xs font-semibold text-[#252925]"
          >
            Email address (optional)
          </label>
          <input
            id="contact-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="h-11 w-full border border-[#E6E6DF] bg-[#F5F5F1] px-3 text-sm text-[#252925] focus:border-[#78816D] focus:outline-none"
          />
          {errors.email && (
            <p className="mt-1 text-xs text-[#9E3F35]">{errors.email}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="contact-category"
            className="mb-1.5 block text-xs font-semibold text-[#252925]"
          >
            Enquiry category *
          </label>
          <select
            id="contact-category"
            value={category}
            onChange={(e) => setCategory(e.target.value as EnquiryCategory)}
            className="h-11 w-full border border-[#E6E6DF] bg-[#F5F5F1] px-3 text-sm text-[#252925] focus:border-[#78816D] focus:outline-none"
          >
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {ENQUIRY_CATEGORY_LABELS[cat]}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label
          htmlFor="contact-message"
          className="mb-1.5 block text-xs font-semibold text-[#252925]"
        >
          Message *
        </label>
        <textarea
          id="contact-message"
          rows={5}
          required
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Tell us the location, property type, or budget you are looking for — or share details of a property you would like us to market."
          className="w-full border border-[#E6E6DF] bg-[#F5F5F1] p-3 text-sm text-[#252925] focus:border-[#78816D] focus:outline-none"
        />
        {errors.message && (
          <p className="mt-1 text-xs text-[#9E3F35]">{errors.message}</p>
        )}
      </div>

      {submitError && (
        <p role="alert" className="text-xs font-medium text-[#9E3F35]">
          {submitError}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex h-12 items-center justify-center bg-[#252925] px-7 text-xs font-semibold tracking-[0.1em] text-white uppercase transition-colors hover:bg-[#3A403A] disabled:opacity-60"
        >
          {submitting ? 'Sending message...' : 'Send Enquiry'}
        </button>

        <a
          href={whatsappDirect}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-12 items-center justify-center gap-2 border border-[#78816D] bg-white px-5 text-xs font-semibold tracking-[0.08em] text-[#252925] uppercase transition-colors hover:bg-[#78816D] hover:text-white"
        >
          <MessageCircle className="h-4 w-4 text-[#78816D]" />
          Chat via WhatsApp instead
        </a>
      </div>
    </form>
  );
}
