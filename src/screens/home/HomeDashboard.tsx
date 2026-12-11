import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bell,
  MapPin,
  ChevronRight,
  Phone,
  AlertCircle,
  TrendingUp,
  Clock,
  Navigation,
  CheckCircle2,
  Calendar,
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { useDemoStore } from '../../store/useDemoStore';
import { useT } from '../../i18n/translations';
import { Toggle } from '../../components/Toggle';
import { Pill } from '../../components/Pill';
import { BottomSheet } from '../../components/BottomSheet';
import type { TripRequest } from '../../types/demo';
import { formatDuration, useNow } from '../../hooks/useNow';

/** "2:00 PM" minus 30 min -> "1:30 PM" (Fixed Hire pauses 30 min before a Shared trip) */
function minusThirtyMin(time: string): string {
  const m = /^(\d{1,2}):(\d{2})\s*(AM|PM)$/i.exec(time.trim());
  if (!m) return time;
  let h = Number(m[1]) % 12;
  if (m[3].toUpperCase() === 'PM') h += 12;
  const total = (h * 60 + Number(m[2]) - 30 + 1440) % 1440;
  const hh = Math.floor(total / 60);
  const mm = String(total % 60).padStart(2, '0');
  return `${hh % 12 === 0 ? 12 : hh % 12}:${mm} ${hh >= 12 ? 'PM' : 'AM'}`;
}

export const HomeDashboard: React.FC = () => {
  const navigate = useNavigate();
  const t = useT();
  const {
    driver,
    vehicle,
    availability,
    requests,
    trips,
    activeTrip,
    actionNeeded,
    notifications,
    isLoading,
    goOnline,
    goOffline,
    turnOnLocation,
    advanceActiveTrip,
    confirmPaymentReceived,
    markNotificationsRead,
    publishDemand,
    dismissDemand,
    markRequestRead,
  } = useDemoStore();

  const [filter, setFilter] = useState<'all' | 'fixed' | 'shared' | 'demand'>('all');
  const [locSheet, setLocSheet] = useState(false);
  const [offlineSheet, setOfflineSheet] = useState(false);
  const [blockedSheet, setBlockedSheet] = useState(false);
  const [actionSheet, setActionSheet] = useState(false);
  const [payItem, setPayItem] = useState<string | null>(null);
  const [radiusDemand, setRadiusDemand] = useState<TripRequest | null>(null);

  const now = useNow(1000);
  const unreadNotifs = notifications.filter((n) => n.unread).length;
  // Live items: still need an answer or a reply. Expired quotes are NOT pending.
  const visibleRequests = requests.filter(
    (r) =>
      r.status === 'new' ||
      (r.status === 'quote_sent' && Boolean(r.quoteExpiresAt) && r.quoteExpiresAt! > now),
  );
  const expiredQuotes = requests.filter((r) => r.status === 'expired');
  const pendingBookings = visibleRequests.filter((r) => r.kind === 'booking');
  const newCount = visibleRequests.filter((r) => r.status === 'new').length;

  const allCount = visibleRequests.length;
  const fixedCount = visibleRequests.filter((r) => r.kind === 'booking' && r.hire === 'fixed').length;
  const sharedCount = visibleRequests.filter((r) => r.kind === 'booking' && r.hire === 'shared').length;
  const demandCount = visibleRequests.filter((r) => r.kind === 'demand').length;

  const filteredRequests = [...visibleRequests, ...expiredQuotes].filter((r) => {
    if (filter === 'all') return true;
    if (filter === 'demand') return r.kind === 'demand';
    return r.kind === 'booking' && r.hire === filter;
  });

  const scheduledToday = trips.filter((tr) => tr.date === 'Today' && tr.status !== 'cancelled');
  const nextShared = scheduledToday.find((tr) => tr.hire === 'shared');
  const isPaused = Boolean(availability.pausedUntil);
  const onlineFor = availability.onlineSince
    ? formatDuration(now - Date.parse(availability.onlineSince))
    : '';
  const backOnlineIn = availability.pausedUntil
    ? formatDuration(Date.parse(availability.pausedUntil) - now)
    : '';

  const handleToggle = () => {
    if (isPaused || !availability.locationOn) return;
    if (!availability.online) {
      if (!availability.locationOn) {
        setLocSheet(true);
      } else {
        goOnline();
      }
    } else {
      if (pendingBookings.length > 0) {
        setBlockedSheet(true);
      } else {
        setOfflineSheet(true);
      }
    }
  };

  const formatPickup = (offsetMins: number) => {
    const hrs = Math.floor(offsetMins / 60);
    return `Today · in ${hrs > 0 ? `${hrs}h` : `${offsetMins}m`}`;
  };

  const activePayment = actionNeeded.find((a) => a.id === payItem);

  return (
    <div className="min-h-full bg-[#F4F6F9] pb-8">
      {/* Navy Curved Header */}
      <div className="rounded-b-[24px] bg-[#0A2472] px-4 pb-14 pt-4 text-white">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img
              src={driver.avatar}
              alt={driver.name}
              className="h-10 w-10 rounded-full border-2 border-[#FFBA08] object-cover"
            />
            <div>
              <p className="text-[12px] text-white/80">{t('welcomeBack')}</p>
              <h1 className="text-[18px] font-bold leading-tight">{driver.name}</h1>
            </div>
          </div>
          <button
            onClick={() => {
              markNotificationsRead();
              navigate('/notifications');
            }}
            className="relative flex h-10 w-10 items-center justify-center rounded-full bg-white/10"
            aria-label="Notifications"
          >
            <Bell className="h-5 w-5 text-white" />
            {unreadNotifs > 0 && (
              <span className="absolute right-1.5 top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-[#D92D20] text-[10px] font-bold text-white">
                {unreadNotifs}
              </span>
            )}
          </button>
        </div>

        <div className="mt-3">
          <p className="text-[13px] text-white/90">{t('readyForWork')}</p>
        </div>
      </div>

      {/* Overlapping Hero Status Card */}
      <div className="-mt-10 px-4">
        {isLoading ? (
          <div className="rounded-2xl border border-[#E4E7EC] bg-white p-4 shadow-sm">
            <div className="mb-3 h-4 w-24 animate-pulse rounded bg-gray-200" />
            <div className="mb-3 h-7 w-44 animate-pulse rounded bg-gray-200" />
            <div className="h-10 w-full animate-pulse rounded-xl bg-gray-200" />
          </div>
        ) : activeTrip ? (
          /* State 5: Active Trip Card */
          <div className="rounded-2xl border border-[#10B981] bg-white p-4 shadow-sm">
            <div className="mb-2 flex items-center justify-between">
              <Pill variant="verified">ACTIVE TRIP</Pill>
              <a
                href={`tel:${activeTrip.customerPhone}`}
                onClick={(e) => e.preventDefault()}
                className="flex items-center gap-1 rounded-full bg-[#ECFDF3] px-3 py-1 text-[12px] font-bold text-[#027A48]"
              >
                <Phone className="h-3.5 w-3.5" />
                {activeTrip.customerName}
              </a>
            </div>
            <p className="text-[16px] font-bold text-[#101828]">{activeTrip.route}</p>
            <p className="mb-3 text-[12px] text-[#475467]">
              Est. ₹{activeTrip.amount.toLocaleString('en-IN')}
            </p>

            {/* 4-step tracker */}
            <div className="mb-4 flex items-center justify-between gap-1">
              {['Accepted', 'Picked up', 'In transit', 'Delivered'].map((label, idx) => {
                const done = idx <= activeTrip.step;
                return (
                  <div key={label} className="flex flex-1 flex-col items-center">
                    <div
                      className={`mb-1 h-2 w-full rounded-full ${
                        done ? 'bg-[#12B76A]' : 'bg-gray-200'
                      }`}
                    />
                    <span
                      className={`text-[10px] font-bold ${
                        done ? 'text-[#027A48]' : 'text-[#667085]'
                      }`}
                    >
                      {label}
                    </span>
                  </div>
                );
              })}
            </div>

            <button
              onClick={() => {
                if (activeTrip.step === 2) {
                  navigate('/delivery-confirmation');
                } else {
                  advanceActiveTrip();
                }
              }}
              className="h-12 w-full rounded-xl bg-[#FFBA08] text-[14px] font-bold text-[#1A1A1A] shadow-sm active:scale-[0.99]"
            >
              {activeTrip.step === 0 && 'Mark Picked Up'}
              {activeTrip.step === 1 && 'Start Transit'}
              {activeTrip.step === 2 && t('markAsDelivered')}
              {activeTrip.step === 3 && 'Complete & Collect Payment'}
            </button>
          </div>
        ) : !availability.locationOn ? (
          /* State 6: Location Off */
          <div className="rounded-2xl border border-[#F97316] bg-[#FFF7ED] p-4 shadow-sm">
            <div className="flex items-start gap-3">
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#C2410C]" />
              <div className="flex-1">
                <p className="text-[14px] font-bold text-[#9A3412]">
                  Location is off. Customers can't find you
                </p>
                <p className="mt-0.5 text-[12px] text-[#C2410C]">
                  Turn on GPS to go online and receive nearby requests.
                </p>
                <button
                  onClick={turnOnLocation}
                  className="mt-3 h-10 rounded-xl bg-[#FFBA08] px-4 text-[13px] font-bold text-[#1A1A1A]"
                >
                  Turn on location
                </button>
              </div>
            </div>
          </div>
        ) : (
          /* Normal / Offline / Online / Paused Hero Status Card */
          <div className="rounded-2xl border border-[#E4E7EC] bg-white p-4 shadow-sm">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-[10px] font-bold tracking-wider text-[#667085]">
                  {t('yourVehicle')}
                </p>
                <p className="text-[22px] font-black tracking-tight text-[#101828]">
                  {vehicle ? vehicle.plate : 'NO VEHICLE'}
                </p>
                {vehicle && (
                  <p className="text-[12px] font-medium text-[#475467]">
                    {vehicle.make} · {vehicle.capacityTons} Ton
                  </p>
                )}
              </div>
              <div className="flex items-center gap-1 rounded-full bg-[#ECFDF3] px-2.5 py-1 text-[11px] font-bold text-[#027A48]">
                <MapPin className="h-3 w-3" />
                <span className="max-w-[115px] truncate">{availability.place}</span>
              </div>
            </div>

            <div className="my-3 h-px bg-[#E4E7EC]" />

            <div className="flex min-h-[56px] items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <span
                    className={`h-2.5 w-2.5 rounded-full ${
                      isPaused
                        ? 'bg-[#F97316]'
                        : availability.online
                          ? 'animate-pulse bg-[#12B76A]'
                          : 'bg-gray-400'
                    }`}
                  />
                  <span className="text-[15px] font-bold text-[#101828]">
                    {t('availableToday')}
                  </span>
                </div>
                <p className="mt-0.5 text-[12px] text-[#475467]">
                  {isPaused
                    ? t('paused')
                    : availability.online
                      ? `${t('youAreLive')} · Online for ${onlineFor}`
                      : `${t('youAreOffline')} · ${t('helperOffline')}`}
                </p>
              </div>
              <Toggle
                checked={availability.online && !isPaused}
                disabled={isPaused}
                onChange={handleToggle}
                label={t('availableToday')}
              />
            </div>

            {isPaused && (
              <div className="mt-2 rounded-xl border border-[#FDBA74] bg-[#FFF7ED] px-3 py-2 text-[12px] text-[#C2410C]">
                <p className="font-semibold">
                  {availability.pausedReason ||
                    "Paused for your Shared trip at 2:00 PM. You'll be live again at 4:30 PM"}
                </p>
                <p className="mt-0.5 text-[11px] font-bold">Back online in {backOnlineIn}</p>
              </div>
            )}

            {!isPaused && availability.online && nextShared && (
              <p className="mt-2 rounded-xl border border-[#FDBA74] bg-[#FFF7ED] px-3 py-1.5 text-[11px] font-semibold text-[#C2410C]">
                Fixed Hire pauses at {minusThirtyMin(nextShared.startTime)} for your Shared trip
              </p>
            )}
          </div>
        )}
      </div>

      {/* Tiles Row: Today's Trips & Action Needed */}
      <div className="mt-3 grid grid-cols-2 gap-3 px-4">
        <button
          onClick={() => navigate('/trips')}
          className="flex flex-col items-start rounded-2xl border border-[#E4E7EC] bg-white p-3.5 text-left shadow-sm"
        >
          <div className="mb-1 flex w-full items-center justify-between">
            <span className="text-[12px] font-bold text-[#0A2472]">{t('todaysTrips')}</span>
            <ChevronRight className="h-4 w-4 text-[#667085]" />
          </div>
          <p className="text-[15px] font-bold text-[#101828]">
            {scheduledToday.length} scheduled
          </p>
          <p className="text-[11px] text-[#667085]">
            {scheduledToday[0] ? `Next: ${scheduledToday[0].startTime}` : 'No trips today'}
          </p>
        </button>

        <button
          onClick={() => setActionSheet(true)}
          className="relative flex flex-col items-start rounded-2xl border border-[#E4E7EC] bg-white p-3.5 text-left shadow-sm"
        >
          <div className="mb-1 flex w-full items-center justify-between">
            <span className="text-[12px] font-bold text-[#0A2472]">{t('actionNeeded')}</span>
            {(pendingBookings.length > 0 || actionNeeded.length > 0) && (
              <span className="h-2.5 w-2.5 rounded-full bg-[#D92D20]" />
            )}
          </div>
          <p className="text-[15px] font-bold text-[#101828]">
            {actionNeeded.length > 0
              ? `${actionNeeded.length} payment`
              : `${pendingBookings.length} pending`}
          </p>
          <p className="text-[11px] text-[#667085]">Tap to review</p>
        </button>
      </div>

      {/* Requests Section */}
      {!activeTrip && !isPaused && (
        <div className="mt-5 px-4">
          {!availability.online ? (
            <div className="rounded-2xl border border-dashed border-[#D0D5DD] bg-white p-6 text-center">
              <Clock className="mx-auto mb-2 h-8 w-8 text-[#667085]" />
              <p className="text-[14px] font-bold text-[#101828]">{t('emptyOffline')}</p>
              <p className="mt-1 text-[12px] text-[#667085]">{t('helperOffline')}</p>
            </div>
          ) : isLoading ? (
            <div className="space-y-3">
              {[1, 2].map((i) => (
                <div
                  key={i}
                  className="h-32 animate-pulse rounded-2xl border border-[#E4E7EC] bg-white"
                />
              ))}
            </div>
          ) : (
            <>
              <div className="mb-2 flex items-center justify-between">
                <div>
                  <h2 className="text-[16px] font-bold text-[#101828]">{t('requestsForYou')}</h2>
                  <p className="text-[11px] text-[#667085]">{t('nearbyWork')}</p>
                </div>
                {newCount > 0 && <Pill variant="new">{newCount} new</Pill>}
              </div>

              {pendingBookings.length > 0 && (
                <button
                  onClick={() => setBlockedSheet(true)}
                  className="mb-2.5 w-full rounded-xl border border-[#FCD34D] bg-[#FFFBEB] px-3 py-2 text-left text-[12px] font-semibold text-[#B45309]"
                >
                  {pendingBookings.length} pending, resolve to go offline
                </button>
              )}

              {/* Filter Chips */}
              <div className="no-scrollbar mb-3 flex gap-2 overflow-x-auto">
                {(
                  [
                    ['all', `${t('all')} (${allCount})`],
                    ['fixed', `${t('fixed')} (${fixedCount})`],
                    ['shared', `${t('shared')} (${sharedCount})`],
                    ['demand', `${t('demand')} (${demandCount})`],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    onClick={() => setFilter(key)}
                    className={`rounded-full px-3.5 py-1.5 text-[12px] font-bold transition ${
                      filter === key
                        ? 'bg-[#FFBA08] text-[#1A1A1A]'
                        : 'border border-[#E4E7EC] bg-white text-[#475467]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              {/* Request Cards or Empty Online */}
              {filteredRequests.length === 0 ? (
                <div className="rounded-2xl border border-[#E4E7EC] bg-white p-6 text-center">
                  <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#ECFDF3]">
                    <Navigation className="h-6 w-6 animate-pulse text-[#12B76A]" />
                  </div>
                  <p className="text-[14px] font-bold text-[#101828]">{t('emptyOnline')}</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredRequests.map((req) => (
                    <RequestCard
                      key={req.id}
                      req={req}
                      now={now}
                      onClear={() => {}}
                      formatPickup={formatPickup}
                      onOpen={() => {
                        markRequestRead(req.id);
                        navigate(`/request/${req.id}`);
                      }}
                      onPublishDemand={() => {
                        const currentRadius = useDemoStore.getState().pricing.fixedHire.serviceRadius ?? 10;
                        if (req.pickupAwayKm > currentRadius) {
                          setRadiusDemand(req);
                        } else {
                          publishDemand(req.id);
                        }
                      }}
                      onDismissDemand={() => dismissDemand(req.id)}
                    />
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      )}

      {activeTrip && (
        <div className="mt-4 px-4">
          <div className="rounded-xl border border-[#E4E7EC] bg-white p-3 text-center text-[12px] font-medium text-[#667085]">
            {t('activeNote')}
          </div>
        </div>
      )}

      {/* Sheets */}
      <BottomSheet
        open={locSheet}
        onClose={() => setLocSheet(false)}
        title="Allow location access"
      >
        <p className="mb-4 text-[13px] text-[#475467]">
          We share your live location only while you are online so nearby customers can find your vehicle.
        </p>
        <div className="flex gap-3">
          <button
            onClick={() => setLocSheet(false)}
            className="h-12 flex-1 rounded-xl border border-[#E4E7EC] font-bold text-[#475467]"
          >
            Not now
          </button>
          <button
            onClick={() => {
              setLocSheet(false);
              goOnline();
            }}
            className="h-12 flex-1 rounded-xl bg-[#FFBA08] font-bold text-[#1A1A1A]"
          >
            Allow
          </button>
        </div>
      </BottomSheet>

      <BottomSheet
        open={offlineSheet}
        onClose={() => setOfflineSheet(false)}
        title="Go offline?"
      >
        <p className="mb-4 text-[13px] text-[#475467]">
          You won't appear in customer search. You can resume anytime.
        </p>
        <div className="flex gap-3">
          <button
            onClick={() => {
              setOfflineSheet(false);
              goOffline();
            }}
            className="h-12 flex-1 rounded-xl border border-[#E4E7EC] font-bold text-[#475467]"
          >
            Go offline
          </button>
          <button
            onClick={() => setOfflineSheet(false)}
            className="h-12 flex-1 rounded-xl bg-[#FFBA08] font-bold text-[#1A1A1A]"
          >
            Stay online
          </button>
        </div>
      </BottomSheet>

      <BottomSheet
        open={blockedSheet}
        onClose={() => setBlockedSheet(false)}
        title="Answer your requests first"
      >
        {pendingBookings.length === 0 ? (
          <div className="text-center">
            <CheckCircle2 className="mx-auto mb-2 h-10 w-10 text-[#12B76A]" />
            <p className="mb-4 text-[14px] font-bold text-[#101828]">All done!</p>
            <button
              onClick={() => {
                setBlockedSheet(false);
                goOffline();
              }}
              className="h-12 w-full rounded-xl bg-[#FFBA08] font-bold text-[#1A1A1A]"
            >
              Go offline
            </button>
          </div>
        ) : (
          <>
            <p className="mb-3 text-[13px] text-[#475467]">
              You have {pendingBookings.length} pending requests. Send a quote or decline them, and wait for customers to reply to sent quotes before going offline.
            </p>
            <p className="mb-3 text-[11px] text-[#667085]">
              Sent quotes expire automatically if the customer doesn't reply. Then you can go offline. It does not count against you.
            </p>
            <div className="mb-4 space-y-2">
              {pendingBookings.map((r) => (
                <div
                  key={r.id}
                  className="flex items-center justify-between rounded-xl border border-[#E4E7EC] p-3"
                >
                  <div>
                    <p className="text-[13px] font-bold text-[#101828]">
                      {r.route.from} → {r.route.to}
                    </p>
                    <p className="text-[11px] text-[#667085]">
                      {r.status === 'quote_sent'
                        ? r.quoteExpiresAt && r.quoteExpiresAt > now
                          ? `Waiting for customer · expires in ${formatDuration(r.quoteExpiresAt - now)}`
                          : 'Waiting for customer'
                        : r.goods}
                    </p>
                  </div>
                  {r.status === 'new' && (
                    <button
                      onClick={() => {
                        setBlockedSheet(false);
                        navigate(`/request/${r.id}`);
                      }}
                      className="rounded-lg bg-[#FFBA08] px-3 py-1.5 text-[12px] font-bold text-[#1A1A1A]"
                    >
                      Review
                    </button>
                  )}
                </div>
              ))}
            </div>
            <button
              onClick={() => setBlockedSheet(false)}
              className="h-12 w-full rounded-xl bg-[#0A2472] font-bold text-white"
            >
              Stay online
            </button>
          </>
        )}
      </BottomSheet>

      <BottomSheet
        open={actionSheet}
        onClose={() => setActionSheet(false)}
        title={t('actionNeeded')}
      >
        {actionNeeded.length === 0 && pendingBookings.length === 0 ? (
          <p className="py-4 text-center text-[13px] text-[#667085]">Nothing needs action right now.</p>
        ) : (
          <div className="space-y-2.5">
            {actionNeeded.map((a) => (
              <div
                key={a.id}
                className="flex items-center justify-between rounded-xl border border-[#F59E0B] bg-[#FFFBEB] p-3"
              >
                <div>
                  <p className="text-[13px] font-bold text-[#101828]">
                    Collect ₹{a.amount.toLocaleString('en-IN')}
                  </p>
                  <p className="text-[11px] text-[#475467]">
                    {a.route} · {a.customerName}
                  </p>
                </div>
                <button
                  onClick={() => {
                    setActionSheet(false);
                    setPayItem(a.id);
                  }}
                  className="rounded-lg bg-[#FFBA08] px-3 py-1.5 text-[12px] font-bold text-[#1A1A1A]"
                >
                  Collect
                </button>
              </div>
            ))}
            {pendingBookings.map((r) => (
              <div
                key={r.id}
                onClick={() => {
                  setActionSheet(false);
                  navigate(`/request/${r.id}`);
                }}
                className="flex cursor-pointer items-center justify-between rounded-xl border border-[#E4E7EC] p-3"
              >
                <div>
                  <p className="text-[13px] font-bold text-[#101828]">
                    {r.route.from} → {r.route.to}
                  </p>
                  <p className="text-[11px] text-[#667085]">
                    {r.status === 'quote_sent'
                      ? `Quote sent · expires in ${formatDuration((r.quoteExpiresAt ?? now) - now)}`
                      : 'Needs response'}
                  </p>
                </div>
                <ChevronRight className="h-4 w-4 text-[#667085]" />
              </div>
            ))}
          </div>
        )}
      </BottomSheet>

      <BottomSheet
        open={Boolean(radiusDemand)}
        onClose={() => setRadiusDemand(null)}
        title={`Customer is ${radiusDemand?.pickupAwayKm ?? 0} km away`}
      >
        {radiusDemand && (
          <div>
            <p className="mb-4 text-[13px] text-[#475467]">
              Your service radius is currently{' '}
              <span className="font-bold text-[#101828]">
                {useDemoStore.getState().pricing.fixedHire.serviceRadius ?? 10} km
              </span>
              , so this customer won&apos;t be notified. Expand your radius to{' '}
              <span className="font-bold text-[#027A48]">
                {Math.ceil(radiusDemand.pickupAwayKm)} km
              </span>{' '}
              and publish?
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setRadiusDemand(null)}
                className="h-12 flex-1 rounded-xl border border-[#E4E7EC] font-bold text-[#475467]"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  const newRadius = Math.ceil(radiusDemand.pickupAwayKm);
                  const fh = useDemoStore.getState().pricing.fixedHire;
                  useDemoStore.getState().saveFixedHire({
                    ...fh,
                    serviceRadius: newRadius,
                  });
                  publishDemand(radiusDemand.id);
                  setRadiusDemand(null);
                }}
                className="h-12 flex-[2] rounded-xl bg-[#FFBA08] px-3 text-[13px] font-bold text-[#1A1A1A]"
              >
                Update to {Math.ceil(radiusDemand.pickupAwayKm)} km &amp; Publish
              </button>
            </div>
          </div>
        )}
      </BottomSheet>

      <BottomSheet
        open={Boolean(activePayment)}
        onClose={() => setPayItem(null)}
        title="Collect Payment"
      >
        {activePayment && (
          <div className="text-center">
            <p className="text-[24px] font-black text-[#101828]">
              ₹{activePayment.amount.toLocaleString('en-IN')}
            </p>
            <p className="mb-3 text-[12px] text-[#475467]">
              {activePayment.customerName} · {activePayment.route}
            </p>
            {driver.upiQr ? (
              <img
                src={driver.upiQr}
                alt="UPI QR"
                className="mx-auto mb-4 h-36 w-36 rounded-2xl border border-[#E4E7EC] object-contain"
              />
            ) : (
              <div className="mx-auto mb-4 inline-block rounded-2xl border border-[#E4E7EC] bg-white p-3">
                <QRCodeSVG
                  value={`upi://pay?pa=${encodeURIComponent(driver.upiId)}&pn=${encodeURIComponent(driver.name)}&cu=INR`}
                  size={128}
                />
              </div>
            )}
            <button
              onClick={() => {
                confirmPaymentReceived(activePayment.id);
                setPayItem(null);
              }}
              className="h-12 w-full rounded-xl bg-[#FFBA08] font-bold text-[#1A1A1A]"
            >
              Payment Received
            </button>
          </div>
        )}
      </BottomSheet>
    </div>
  );
};

interface RequestCardProps {
  req: TripRequest;
  now: number;
  onClear: () => void;
  formatPickup: (mins: number) => string;
  onOpen: () => void;
  onPublishDemand: () => void;
  onDismissDemand: () => void;
}

const RequestCard: React.FC<RequestCardProps> = ({
  req,
  now,
  onClear,
  formatPickup,
  onOpen,
  onPublishDemand,
  onDismissDemand,
}) => {
  const isDemand = req.kind === 'demand';
  const isQuoteSent = req.status === 'quote_sent';
  const isExpired = req.status === 'expired';
  const accent = isDemand
    ? 'border-l-[#7C3AED]'
    : req.hire === 'fixed'
      ? 'border-l-[#12B76A]'
      : 'border-l-[#3B82F6]';

  return (
    <div
      onClick={onOpen}
      className={`cursor-pointer rounded-2xl border border-[#E4E7EC] border-l-4 ${accent} ${
        isQuoteSent ? 'bg-[#F0F7FF]' : isExpired ? 'bg-[#F9FAFB] opacity-80' : 'bg-white'
      } p-3.5 shadow-sm`}
    >
      {/* Top Row */}
      <div className="mb-2 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          {isDemand ? (
            <Pill variant="demand">
              <TrendingUp className="h-3 w-3" /> Demand
            </Pill>
          ) : (
            <Pill variant={req.hire === 'fixed' ? 'fixed' : 'shared'}>
              {req.hire === 'fixed' ? 'Fixed Hire' : 'Shared Hire'}
            </Pill>
          )}
          {req.unread && !isQuoteSent && (
            <span className="h-2 w-2 rounded-full bg-[#D92D20]" />
          )}
        </div>
        <span className="text-[11px] font-medium text-[#667085]">
          {isQuoteSent ? (
            <Pill variant="shared">Quote sent · Waiting for customer</Pill>
          ) : isExpired ? (
            <Pill variant="paused">Quote expired · No reply</Pill>
          ) : (
            <span className="flex items-center gap-1">
              <Calendar className="h-3 w-3" />
              {formatPickup(req.pickupOffsetMins)}
            </span>
          )}
        </span>
      </div>

      {/* Route */}
      <p className="text-[15px] font-bold text-[#101828]">
        {isDemand
          ? 'Customers near you need a truck'
          : `${req.route.from} → ${req.route.to}`}
      </p>
      {isDemand && (
        <p className="text-[13px] font-semibold text-[#475467]">
          {req.route.from} → {req.route.to}
        </p>
      )}

      {isQuoteSent && req.quoteExpiresAt !== undefined && (
        <p className="mt-0.5 text-[11px] font-semibold text-[#175CD3]">
          Expires in {formatDuration(req.quoteExpiresAt - now)} if no reply
        </p>
      )}
      {isExpired && (
        <div className="mt-1 flex items-center justify-between gap-2">
          <p className="text-[11px] text-[#667085]">
            Customer didn't reply in time. No penalty for you.
          </p>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onClear();
            }}
            className="shrink-0 rounded-lg border border-[#E4E7EC] bg-white px-2.5 py-1 text-[11px] font-bold text-[#475467]"
          >
            Clear
          </button>
        </div>
      )}

      <div className="my-2.5 h-px bg-[#E4E7EC]" />

      {/* Bottom Row */}
      <div className="flex items-center justify-between">
        <div className="text-[12px] text-[#475467]">
          <span>
            {(req.weightKg / 1000).toFixed(1)}T · {req.distanceKm} km · 🧭{' '}
            {req.pickupAwayKm} km away
          </span>
        </div>
        {!isDemand && (
          <div className="text-right">
            <p className="text-[15px] font-black text-[#101828]">
              {req.hire === 'fixed' ? 'Est. ' : ''}₹
              {(req.quotedAmount ?? req.estPrice).toLocaleString('en-IN')}
            </p>
            {req.hire === 'shared' && (
              <p className="text-[10px] font-semibold text-[#667085]">Your earning</p>
            )}
          </div>
        )}
      </div>

      {/* Action Buttons */}
      {req.kind === 'booking' && req.hire === 'fixed' && req.status === 'new' && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            onOpen();
          }}
          className="mt-3 h-11 w-full rounded-xl bg-[#FFBA08] text-[13px] font-bold text-[#1A1A1A]"
        >
          Send Quote
        </button>
      )}

      {isDemand && (
        <div className="mt-3 flex items-center gap-2">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onPublishDemand();
            }}
            className="h-11 flex-1 rounded-xl bg-[#FFBA08] text-[13px] font-bold text-[#1A1A1A]"
          >
            Publish Trip
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onDismissDemand();
            }}
            className="h-11 px-4 text-[13px] font-bold text-[#667085]"
          >
            Dismiss
          </button>
        </div>
      )}
    </div>
  );
};
