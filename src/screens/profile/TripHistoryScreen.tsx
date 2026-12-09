import React, { useState } from 'react';
import { Calendar, MapPin, FileText } from 'lucide-react';
import { useDemoStore } from '../../store/useDemoStore';
import { useT } from '../../i18n/translations';
import { PageHeader } from '../../components/PageHeader';
import { Pill } from '../../components/Pill';
import { BottomSheet } from '../../components/BottomSheet';
import type { TripHistoryItem } from '../../types/demo';

export const TripHistoryScreen: React.FC = () => {
  const t = useT();
  const tripHistory = useDemoStore((s) => s.tripHistory);

  const [visibleCount, setVisibleCount] = useState(4);
  const [invoiceItem, setInvoiceItem] = useState<TripHistoryItem | null>(null);
  const [unavailMsg, setUnavailMsg] = useState<string | null>(null);

  const statusVariant = (status: TripHistoryItem['status']) => {
    if (status === 'Completed' || status === 'Delivered' || status === 'Paid') return 'verified';
    if (status === 'In transit') return 'shared';
    if (status === 'Planned') return 'new';
    return 'error';
  };

  const handleViewInvoice = (item: TripHistoryItem) => {
    if (item.status === 'Completed' || item.status === 'Delivered' || item.status === 'Paid') {
      setInvoiceItem(item);
    } else if (item.status === 'Expired') {
      setUnavailMsg("This trip was expired, so we don't have an invoice.");
    } else if (item.status === 'Planned') {
      setUnavailMsg('The trip is yet to start.');
    } else if (item.status === 'In transit') {
      setUnavailMsg('The trip is currently in transit. Invoice will be available upon delivery.');
    } else {
      setUnavailMsg('This trip was cancelled, so invoice is not available.');
    }
  };

  return (
    <div className="flex min-h-full flex-col bg-[#F4F6F9] animate-slide-in-right">
      <PageHeader title={t('tripHistory')} />

      <div className="flex-1 space-y-3 p-4 pb-10">
        {tripHistory.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#D0D5DD] bg-white p-8 text-center">
            <p className="text-[14px] font-bold text-[#101828]">No trips yet</p>
          </div>
        ) : (
          <>
            {tripHistory.slice(0, visibleCount).map((item) => (
              <div
                key={item.id}
                className="rounded-2xl border border-[#E4E7EC] bg-white p-4 shadow-sm"
              >
                <div className="mb-2 flex items-center justify-between">
                  <Pill variant={item.hire}>
                    {item.hire === 'fixed' ? 'Fixed Hire' : 'Shared Hire'}
                  </Pill>
                  <Pill variant={statusVariant(item.status)}>{item.status}</Pill>
                </div>

                <div className="flex items-center gap-1.5 text-[14px] font-bold text-[#101828]">
                  <MapPin className="h-4 w-4 shrink-0 text-[#0A2472]" />
                  <span>{item.origin}</span>
                  {item.destination && (
                    <>
                      <span className="text-[#667085]">›</span>
                      <span>{item.destination}</span>
                    </>
                  )}
                  {item.km && (
                    <span className="ml-auto text-[12px] font-semibold text-[#667085]">
                      {item.km} km
                    </span>
                  )}
                </div>

                {item.hire === 'shared' && item.filledPercent != null && (
                  <div className="mt-2.5">
                    <div className="mb-1 flex justify-between text-[11px] font-bold text-[#475467]">
                      <span>Load Status</span>
                      <span>{item.filledPercent}% filled</span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-gray-200">
                      <div
                        className="h-full bg-[#3B82F6]"
                        style={{ width: `${item.filledPercent}%` }}
                      />
                    </div>
                  </div>
                )}

                <div className="mt-3 flex items-center justify-between border-t border-[#E4E7EC] pt-2.5">
                  <div className="flex items-center gap-1.5 text-[12px] text-[#667085]">
                    <Calendar className="h-3.5 w-3.5" />
                    <span>{item.startAt}</span>
                  </div>
                  <button
                    onClick={() => handleViewInvoice(item)}
                    className="flex items-center gap-1 text-[12px] font-bold text-[#0A2472]"
                  >
                    <FileText className="h-3.5 w-3.5" /> View Invoice
                  </button>
                </div>
              </div>
            ))}

            {visibleCount < tripHistory.length && (
              <button
                onClick={() => setVisibleCount(tripHistory.length)}
                className="h-11 w-full rounded-xl border border-[#E4E7EC] bg-white text-[13px] font-bold text-[#0A2472]"
              >
                Load more
              </button>
            )}
          </>
        )}
      </div>

      <BottomSheet
        open={Boolean(unavailMsg)}
        onClose={() => setUnavailMsg(null)}
        title="Invoice Unavailable"
      >
        <p className="mb-4 text-[13px] text-[#475467]">{unavailMsg}</p>
        <button
          onClick={() => setUnavailMsg(null)}
          className="h-12 w-full rounded-xl bg-[#FFBA08] font-bold text-[#1A1A1A]"
        >
          Okay
        </button>
      </BottomSheet>

      <BottomSheet
        open={Boolean(invoiceItem)}
        onClose={() => setInvoiceItem(null)}
        title={`Invoice #INV-${invoiceItem?.id.toUpperCase()}`}
      >
        {invoiceItem && (
          <div className="space-y-2.5 text-[13px]">
            <div className="flex justify-between">
              <span className="text-[#667085]">Date</span>
              <span className="font-bold text-[#101828]">{invoiceItem.startAt}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#667085]">Customer</span>
              <span className="font-bold text-[#101828]">{invoiceItem.customerName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#667085]">Route</span>
              <span className="font-bold text-[#101828]">
                {invoiceItem.origin}
                {invoiceItem.destination ? ` → ${invoiceItem.destination}` : ''}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#667085]">Goods</span>
              <span className="font-bold text-[#101828]">
                {invoiceItem.goods} ({invoiceItem.weightKg} kg)
              </span>
            </div>
            <div className="flex justify-between border-t border-[#E4E7EC] pt-2">
              <span className="font-bold text-[#101828]">Total Amount</span>
              <span className="text-[16px] font-black text-[#027A48]">
                ₹{invoiceItem.amount.toLocaleString('en-IN')}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#667085]">Payment</span>
              <span className="font-bold text-[#101828]">
                {invoiceItem.paymentMethod} · Paid
              </span>
            </div>
          </div>
        )}
      </BottomSheet>
    </div>
  );
};
