import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Star, MapPin, Package, Phone } from 'lucide-react';
import { useDemoStore } from '../../store/useDemoStore';
import { Pill } from '../../components/Pill';
import { Toggle } from '../../components/Toggle';
import { BottomSheet } from '../../components/BottomSheet';
import { formatDuration, useNow } from '../../hooks/useNow';

export const RequestDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const {
    requests,
    pricing,
    trips,
    sendQuote,
    declineRequest,
    acceptSharedRequest,
    publishDemand,
    dismissDemand,
  } = useDemoStore();
  const now = useNow(1000);

  const req = requests.find((r) => r.id === id);

  const [quoteMode, setQuoteMode] = useState<'preset' | 'custom'>('preset');
  const [includeLabour, setIncludeLabour] = useState(true);
  const [customPrice, setCustomPrice] = useState(req ? String(req.estPrice) : '4800');
  const [confirmSheet, setConfirmSheet] = useState(false);
  const [declineSheet, setDeclineSheet] = useState(false);

  if (!req) {
    return (
      <div className="flex min-h-full flex-col items-center justify-center bg-[#F4F6F9] p-6 text-center">
        <p className="mb-3 text-[15px] font-bold text-[#101828]">Request not found</p>
        <button
          onClick={() => navigate('/')}
          className="rounded-xl bg-[#FFBA08] px-5 py-2.5 text-[13px] font-bold text-[#1A1A1A]"
        >
          Back to Home
        </button>
      </div>
    );
  }

  const labourRate = pricing.fixedHire.labourPerKg ?? 0;
  const labourTotal = includeLabour ? req.weightKg * labourRate : 0;
  const presetTotal = req.estPrice + (includeLabour ? 0 : -Math.min(req.estPrice * 0.2, labourTotal));
  const finalQuote = quoteMode === 'preset' ? Math.round(presetTotal) : Number(customPrice) || req.estPrice;
  const diff = finalQuote - req.estPrice;

  const linkedTrip = trips.find((t) => t.id === (req.linkedTripId || 'trip-1'));

  return (
    <div className="flex min-h-full flex-col bg-[#F4F6F9] animate-slide-in-right">
      {/* Header */}
      <div className="flex items-center gap-3 bg-[#0A2472] px-4 py-4 text-white">
        <button onClick={() => navigate(-1)} className="rounded-full p-1 hover:bg-white/10">
          <ArrowLeft className="h-5 w-5" />
        </button>
        <h1 className="text-[18px] font-bold">
          {req.kind === 'demand'
            ? 'Demand Details'
            : req.hire === 'fixed'
              ? 'Fixed Hire Request'
              : 'Shared Hire Request'}
        </h1>
      </div>

      <div className="flex-1 space-y-3 p-4 pb-24">
        {/* Earnings Hero */}
        <div className="rounded-2xl border border-[#E4E7EC] bg-white p-4 shadow-sm">
          <div className="mb-1 flex items-center justify-between">
            <Pill variant={req.kind === 'demand' ? 'demand' : req.hire}>
              {req.kind === 'demand'
                ? 'Demand'
                : req.hire === 'fixed'
                  ? 'Fixed Hire'
                  : 'Shared Hire'}
            </Pill>
            <span className="text-[12px] text-[#667085]">{req.receivedAt}</span>
          </div>
          {req.kind !== 'demand' && (
            <p className="mt-2 text-[24px] font-black text-[#101828]">
              ₹{(req.quotedAmount ?? req.estPrice).toLocaleString('en-IN')}
            </p>
          )}
          <p className="text-[12px] text-[#475467]">
            {req.goods} · {(req.weightKg / 1000).toFixed(1)}T ({req.weightKg.toLocaleString('en-IN')} kg)
          </p>
        </div>

        {/* Route Card with simple SVG placeholder */}
        <div className="rounded-2xl border border-[#E4E7EC] bg-white p-4 shadow-sm">
          <div className="mb-3 flex h-20 items-center justify-center rounded-xl bg-[#F4F6F9]">
            <svg viewBox="0 0 260 60" className="h-14 w-full px-4">
              <path
                d="M 20 42 Q 130 8 240 42"
                fill="none"
                stroke="#0A2472"
                strokeWidth="3"
                strokeDasharray="6 4"
              />
              <circle cx="20" cy="42" r="6" fill="#12B76A" />
              <circle cx="240" cy="42" r="6" fill="#D92D20" />
            </svg>
          </div>
          <div className="space-y-2">
            <div className="flex items-start gap-2">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#12B76A]" />
              <div>
                <p className="text-[14px] font-bold text-[#101828]">{req.route.from}</p>
                {req.route.fromLandmark && (
                  <p className="text-[11px] text-[#667085]">{req.route.fromLandmark}</p>
                )}
              </div>
            </div>
            <div className="flex items-start gap-2">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#D92D20]" />
              <div>
                <p className="text-[14px] font-bold text-[#101828]">{req.route.to}</p>
                {req.route.toLandmark && (
                  <p className="text-[11px] text-[#667085]">{req.route.toLandmark}</p>
                )}
              </div>
            </div>
          </div>
          <p className="mt-3 text-[12px] font-semibold text-[#475467]">
            Distance: {req.distanceKm} km · Pickup {req.pickupAwayKm} km away
          </p>
        </div>

        {/* Customer Card */}
        {req.kind !== 'demand' && (
          <div className="rounded-2xl border border-[#E4E7EC] bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[14px] font-bold text-[#101828]">{req.customer.name}</p>
                <p className="flex items-center gap-1 text-[12px] text-[#475467]">
                  <Star className="h-3.5 w-3.5 fill-[#FFBA08] text-[#FFBA08]" />
                  {req.customer.rating} · {req.customer.tripsCount} trips
                </p>
              </div>
              <span className="flex items-center gap-1 rounded-full bg-[#F4F6F9] px-3 py-1.5 text-[12px] font-bold text-[#0A2472]">
                <Phone className="h-3.5 w-3.5" /> {req.customer.phone}
              </span>
            </div>
            {req.receiver && (
              <div className="mt-2 border-t border-[#E4E7EC] pt-2 text-[12px] text-[#475467]">
                Receiver: <span className="font-bold text-[#101828]">{req.receiver.name}</span> ({req.receiver.phone})
              </div>
            )}
          </div>
        )}

        {/* Shared Capacity Bar */}
        {req.kind === 'booking' && req.hire === 'shared' && linkedTrip && (
          <div className="rounded-2xl border border-[#E4E7EC] bg-white p-4 shadow-sm">
            <div className="mb-1 flex justify-between text-[12px] font-bold">
              <span className="text-[#0A2472]">Trip Capacity</span>
              <span className="text-[#101828]">
                {linkedTrip.bookedKg + req.weightKg} / {linkedTrip.capacityKg} kg
              </span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-gray-200">
              <div
                className="h-full bg-[#3B82F6]"
                style={{
                  width: `${Math.min(100, ((linkedTrip.bookedKg + req.weightKg) / linkedTrip.capacityKg) * 100)}%`,
                }}
              />
            </div>
          </div>
        )}

        {/* Fixed Quote Controls */}
        {req.kind === 'booking' && req.hire === 'fixed' && req.status === 'new' && (
          <div className="rounded-2xl border border-[#E4E7EC] bg-white p-4 shadow-sm">
            <div className="mb-3 flex rounded-xl bg-[#F4F6F9] p-1">
              <button
                onClick={() => setQuoteMode('preset')}
                className={`flex-1 rounded-lg py-2 text-[13px] font-bold ${
                  quoteMode === 'preset' ? 'bg-white text-[#0A2472] shadow-sm' : 'text-[#667085]'
                }`}
              >
                Preset price
              </button>
              <button
                onClick={() => setQuoteMode('custom')}
                className={`flex-1 rounded-lg py-2 text-[13px] font-bold ${
                  quoteMode === 'custom' ? 'bg-white text-[#0A2472] shadow-sm' : 'text-[#667085]'
                }`}
              >
                Custom quote
              </button>
            </div>

            {quoteMode === 'custom' && (
              <div className="mb-3">
                <label className="mb-1 block text-[12px] font-bold text-[#475467]">
                  Your Quote Amount (₹)
                </label>
                <input
                  type="number"
                  value={customPrice}
                  onChange={(e) => setCustomPrice(e.target.value)}
                  className="h-12 w-full rounded-xl border border-[#D0D5DD] px-3 text-[16px] font-bold text-[#101828]"
                />
                {diff !== 0 && (
                  <p className="mt-1 text-[11px] font-bold text-[#175CD3]">
                    {diff > 0 ? `+₹${diff}` : `-₹${Math.abs(diff)}`} vs estimate
                  </p>
                )}
              </div>
            )}

            <div className="flex items-center justify-between border-t border-[#E4E7EC] pt-3">
              <div className="flex items-center gap-2">
                <Package className="h-4 w-4 text-[#0A2472]" />
                <div>
                  <p className="text-[13px] font-bold text-[#101828]">Include loading labour</p>
                  <p className="text-[11px] text-[#667085]">₹{labourRate}/kg</p>
                </div>
              </div>
              <Toggle checked={includeLabour} onChange={() => setIncludeLabour(!includeLabour)} />
            </div>
          </div>
        )}

        {req.status === 'quote_sent' && (
          <div className="rounded-2xl border border-[#B2DDFF] bg-[#EFF8FF] p-4 text-center text-[13px] font-bold text-[#175CD3]">
            Quote sent ₹{(req.quotedAmount ?? req.estPrice).toLocaleString('en-IN')} · Waiting for {req.customer.name}
            {req.quoteExpiresAt !== undefined && (
              <p className="mt-1 text-[11px] font-semibold text-[#475467]">
                Expires in {formatDuration(req.quoteExpiresAt - now)} if no reply. You can go offline after that.
              </p>
            )}
          </div>
        )}

        {req.status === 'expired' && (
          <div className="rounded-2xl border border-[#E4E7EC] bg-[#F2F4F7] p-4 text-center text-[13px] font-bold text-[#475467]">
            Quote expired · {req.customer.name} didn't reply
            <p className="mt-1 text-[11px] font-medium text-[#667085]">
              No penalty for you. The customer can request again. You can go offline now.
            </p>
          </div>
        )}
      </div>

      {req.status === 'quote_sent' && (
        <div className="sticky bottom-0 border-t border-[#E4E7EC] bg-white p-4">
          <button
            disabled
            className="h-12 w-full rounded-xl bg-[#F2F4F7] font-bold text-[#98A2B3]"
          >
            Waiting for customer
          </button>
        </div>
      )}
      {req.status === 'expired' && (
        <div className="sticky bottom-0 border-t border-[#E4E7EC] bg-white p-4">
          <button
            onClick={() => {
              navigate('/');
            }}
            className="h-12 w-full rounded-xl border border-[#E4E7EC] font-bold text-[#475467]"
          >
            Back to Home
          </button>
        </div>
      )}

      {/* Sticky Bottom Bar */}
      {req.status === 'new' && (
        <div className="sticky bottom-0 flex gap-3 border-t border-[#E4E7EC] bg-white p-4">
          <button
            onClick={() => {
              if (req.kind === 'demand') {
                dismissDemand(req.id);
                navigate('/');
              } else {
                setDeclineSheet(true);
              }
            }}
            className="h-12 flex-1 rounded-xl border border-[#FECDCA] bg-[#FEF3F2] font-bold text-[#D92D20]"
          >
            {req.kind === 'demand' ? 'Dismiss' : 'Decline'}
          </button>
          <button
            onClick={() => {
              if (req.kind === 'demand') {
                publishDemand(req.id);
                navigate('/');
              } else {
                setConfirmSheet(true);
              }
            }}
            className="h-12 flex-[2] rounded-xl bg-[#FFBA08] font-bold text-[#1A1A1A]"
          >
            {req.kind === 'demand'
              ? 'Publish Trip'
              : req.hire === 'fixed'
                ? `Send ₹${finalQuote.toLocaleString('en-IN')}`
                : 'Accept Booking'}
          </button>
        </div>
      )}

      <BottomSheet
        open={confirmSheet}
        onClose={() => setConfirmSheet(false)}
        title={req.hire === 'fixed' ? 'Send Quote?' : 'Accept Booking?'}
      >
        <p className="mb-4 text-[13px] text-[#475467]">
          {req.hire === 'fixed'
            ? `Send quote of ₹${finalQuote.toLocaleString('en-IN')} to ${req.customer.name}?`
            : `Accept ${req.weightKg} kg load for ₹${req.earning.toLocaleString('en-IN')}?`}
        </p>
        <div className="flex gap-3">
          <button
            onClick={() => setConfirmSheet(false)}
            className="h-12 flex-1 rounded-xl border border-[#E4E7EC] font-bold text-[#475467]"
          >
            Cancel
          </button>
          <button
            onClick={() => {
              setConfirmSheet(false);
              if (req.hire === 'fixed') {
                sendQuote(req.id, finalQuote);
              } else {
                acceptSharedRequest(req.id);
              }
              navigate('/');
            }}
            className="h-12 flex-1 rounded-xl bg-[#FFBA08] font-bold text-[#1A1A1A]"
          >
            Confirm
          </button>
        </div>
      </BottomSheet>

      <BottomSheet
        open={declineSheet}
        onClose={() => setDeclineSheet(false)}
        title="Decline Request?"
      >
        <p className="mb-4 text-[13px] text-[#475467]">
          Are you sure you want to decline this request from {req.customer.name}?
        </p>
        <div className="flex gap-3">
          <button
            onClick={() => setDeclineSheet(false)}
            className="h-12 flex-1 rounded-xl border border-[#E4E7EC] font-bold text-[#475467]"
          >
            Keep
          </button>
          <button
            onClick={() => {
              setDeclineSheet(false);
              declineRequest(req.id);
              navigate('/');
            }}
            className="h-12 flex-1 rounded-xl bg-[#D92D20] font-bold text-white"
          >
            Decline
          </button>
        </div>
      </BottomSheet>
    </div>
  );
};
