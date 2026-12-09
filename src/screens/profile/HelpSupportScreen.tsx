import React, { useState } from 'react';
import { Phone, Mail, ChevronDown, ChevronUp } from 'lucide-react';
import { SUPPORT_EMAIL, SUPPORT_PHONE } from '../../config/app';
import { useT } from '../../i18n/translations';
import { PageHeader } from '../../components/PageHeader';

const FAQS = [
  {
    q: 'How do I send a price to a customer?',
    a: 'Tap any new Fixed Hire request on your Home Dashboard, review the trip details, choose your preset price or enter a custom quote, and tap Send.',
  },
  {
    q: 'When will I get my money?',
    a: 'Customers pay you directly via UPI or cash as soon as you mark the trip as Delivered. You can show your UPI QR code right from the Collect Payment screen.',
  },
  {
    q: 'How do I go offline?',
    a: 'Turn off the "I\'m Available Today" switch on your Home Dashboard. If you have unanswered requests or waiting quotes, respond to them first before going offline.',
  },
];

export const HelpSupportScreen: React.FC = () => {
  const t = useT();
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <div className="flex min-h-full flex-col bg-[#F4F6F9] animate-slide-in-right">
      <PageHeader title={t('helpAndSupport')} />

      <div className="flex-1 space-y-4 p-4 pb-10">
        <p className="text-[14px] font-medium text-[#475467]">
          Need help? We are here for you.
        </p>

        <p className="px-1 text-[12px] font-bold uppercase tracking-wider text-[#667085]">
          CONTACT SUPPORT
        </p>

        <div className="space-y-3">
          <div className="flex items-center justify-between rounded-2xl border border-[#E4E7EC] bg-white p-4 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#ECFDF3] text-[#027A48]">
                <Phone className="h-5 w-5" />
              </div>
              <div>
                <p className="text-[14px] font-bold text-[#101828]">Call us</p>
                <p className="text-[12px] text-[#667085]">{SUPPORT_PHONE}</p>
              </div>
            </div>
            <a
              href={`tel:${SUPPORT_PHONE.replace(/\s+/g, '')}`}
              className="rounded-xl bg-[#FFBA08] px-4 py-2.5 text-[13px] font-bold text-[#1A1A1A]"
            >
              Call now
            </a>
          </div>

          <div className="flex items-center justify-between rounded-2xl border border-[#E4E7EC] bg-white p-4 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EFF8FF] text-[#175CD3]">
                <Mail className="h-5 w-5" />
              </div>
              <div>
                <p className="text-[14px] font-bold text-[#101828]">Email us</p>
                <p className="text-[12px] text-[#667085]">{SUPPORT_EMAIL}</p>
                <p className="text-[11px] text-[#667085]">We reply within 24 business hours</p>
              </div>
            </div>
            <a
              href={`mailto:${SUPPORT_EMAIL}`}
              className="rounded-xl border border-[#E4E7EC] bg-[#F4F6F9] px-3.5 py-2.5 text-[12px] font-bold text-[#0A2472]"
            >
              Send email
            </a>
          </div>
        </div>

        <p className="px-1 pt-2 text-[12px] font-bold uppercase tracking-wider text-[#667085]">
          FREQUENTLY ASKED QUESTIONS
        </p>

        <div className="divide-y divide-[#E4E7EC] overflow-hidden rounded-2xl border border-[#E4E7EC] bg-white shadow-sm">
          {FAQS.map((f, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div key={f.q} className="p-4">
                <button
                  onClick={() => setOpenIdx(isOpen ? null : idx)}
                  className="flex w-full items-center justify-between gap-2 text-left"
                >
                  <span className="text-[14px] font-bold text-[#101828]">{f.q}</span>
                  {isOpen ? (
                    <ChevronUp className="h-4 w-4 shrink-0 text-[#667085]" />
                  ) : (
                    <ChevronDown className="h-4 w-4 shrink-0 text-[#667085]" />
                  )}
                </button>
                {isOpen && (
                  <p className="mt-2 text-[13px] leading-relaxed text-[#475467]">{f.a}</p>
                )}
              </div>
            );
          })}
        </div>

        <div className="flex items-center justify-between rounded-2xl border border-[#E4E7EC] bg-white p-4 shadow-sm">
          <div>
            <p className="text-[14px] font-bold text-[#101828]">Still need help?</p>
            <p className="text-[12px] text-[#667085]">Talk to our support team directly</p>
          </div>
          <a
            href={`tel:${SUPPORT_PHONE.replace(/\s+/g, '')}`}
            className="rounded-xl bg-[#FFBA08] px-4 py-2.5 text-[13px] font-bold text-[#1A1A1A]"
          >
            Call now
          </a>
        </div>
      </div>
    </div>
  );
};
