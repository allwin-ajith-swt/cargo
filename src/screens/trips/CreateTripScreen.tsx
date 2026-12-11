import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, MapPin, Plus, X, Zap } from 'lucide-react';
import { useDemoStore } from '../../store/useDemoStore';
import { useT } from '../../i18n/translations';
import { Toggle } from '../../components/Toggle';
import { BottomSheet } from '../../components/BottomSheet';
import { RouteForm } from '../../components/RouteForm';
import { to12, to24 } from '../../utils/time';
import type { HireType, SavedRoute } from '../../types/demo';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const MAX_STOPS = 5;
const inputCls =
  'h-12 w-full rounded-xl border border-[#D0D5DD] bg-white px-3 text-[14px] text-[#101828] outline-none focus:border-[#0A2472]';

export const CreateTripScreen: React.FC = () => {
  const navigate = useNavigate();
  const t = useT();
  const [params] = useSearchParams();
  const { vehicle, availability, savedRoutes, trips, addTrip, updateTrip, addSavedRoute } =
    useDemoStore();

  const editing = trips.find((tr) => tr.id === params.get('edit'));
  const isEdit = Boolean(editing);

  // Route fields of THIS trip. Picking a saved route fills them, then the driver can tweak
  // the stops and times for this trip without changing the saved route.
  const initialRoute = (() => {
    if (editing && editing.hire === 'shared') {
      const [from = '', to = ''] = editing.route.split(' → ');
      return {
        from,
        to,
        via: editing.via ? editing.via.split(',').map((v) => v.trim()) : [],
        start: to24(editing.startTime),
        end: to24(editing.endTime ?? ''),
      };
    }
    const sr = savedRoutes[0];
    return {
      from: sr?.from ?? '',
      to: sr?.to ?? '',
      via: sr ? [...sr.via] : [],
      start: sr ? to24(sr.startTime) : '',
      end: sr ? to24(sr.endTime) : '',
    };
  })();

  const [hire] = useState<HireType>(editing?.hire ?? 'shared');
  const [category, setCategory] = useState(editing?.category ?? 'General goods');
  const [capacityKg, setCapacityKg] = useState(
    String(editing?.capacityKg ?? (vehicle?.capacityTons ?? 5.5) * 1000),
  );
  const [loadingIncluded, setLoadingIncluded] = useState(editing?.loadingIncluded ?? true);
  const [isWeekly, setIsWeekly] = useState(editing?.isWeekly ?? false);
  const [days, setDays] = useState<string[]>(editing?.days ?? ['Mon', 'Wed', 'Fri']);

  const [from, setFrom] = useState(initialRoute.from);
  const [to, setTo] = useState(initialRoute.to);
  const [via, setVia] = useState<string[]>(initialRoute.via);
  const [start, setStart] = useState(initialRoute.start);
  const [end, setEnd] = useState(initialRoute.end);
  const [selectedRouteId, setSelectedRouteId] = useState(
    savedRoutes.find((r) => r.from === initialRoute.from && r.to === initialRoute.to)?.id ?? '',
  );
  const [routeSheet, setRouteSheet] = useState(false);

  const pickRoute = (sr: SavedRoute) => {
    setSelectedRouteId(sr.id);
    setFrom(sr.from);
    setTo(sr.to);
    setVia([...sr.via]);
    setStart(to24(sr.startTime));
    setEnd(to24(sr.endTime));
  };

  const vehicleKg = (vehicle?.capacityTons ?? 5.5) * 1000;
  const capacityNum = Number(capacityKg);
  const capacityError =
    !capacityNum || capacityNum <= 0
      ? 'Enter the capacity you can carry'
      : capacityNum > vehicleKg
        ? `Your vehicle carries up to ${vehicleKg.toLocaleString('en-IN')} kg`
        : editing && capacityNum < editing.bookedKg
          ? `${editing.bookedKg.toLocaleString('en-IN')} kg is already booked`
          : '';

  const sharedValid =
    Boolean(from && to && start && end) && !capacityError && (!isWeekly || days.length > 0);
  const canSubmit = hire === 'fixed' || sharedValid;

  const handleSubmit = () => {
    if (hire === 'fixed') {
      if (!isEdit) {
        addTrip({
          hire: 'fixed',
          status: 'active',
          route: `Live Location (${availability.place})`,
          date: 'Today',
          startTime: 'Now',
          capacityKg: vehicleKg,
          bookedKg: 0,
        });
      }
      navigate('/trips');
      return;
    }
    const data = {
      hire: 'shared' as const,
      route: `${from} → ${to}`,
      via: via.map((v) => v.trim()).filter(Boolean).join(', ') || undefined,
      date: isWeekly ? days.join(' · ') : 'Today',
      startTime: to12(start),
      endTime: to12(end),
      capacityKg: capacityNum,
      isWeekly,
      days: isWeekly ? days : undefined,
      category,
      loadingIncluded,
    };
    if (editing) {
      updateTrip(editing.id, data);
    } else {
      addTrip({ ...data, status: 'scheduled', bookedKg: 0 });
    }
    navigate('/trips');
  };

  return (
    <div className="flex min-h-full flex-col bg-[#F4F6F9] animate-slide-in-right">
      <div className="flex items-center justify-between bg-[#0A2472] px-4 py-4 text-white">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate(-1)} className="rounded-full p-1 hover:bg-white/10">
            <ArrowLeft className="h-5 w-5" />
          </button>
          <h1 className="text-[18px] font-bold">
            {isEdit ? 'Edit Shared Trip' : 'Create Shared Trip'}
          </h1>
        </div>
        <span className="rounded-full bg-[#EFF8FF] px-2.5 py-0.5 text-[11px] font-bold text-[#175CD3]">
          {t('sharedHire')}
        </span>
      </div>

      <div className="flex-1 space-y-3 p-4 pb-24">
        {/* Vehicle Summary Strip */}
        {vehicle && (
          <div className="flex items-center gap-3 rounded-2xl border border-[#E4E7EC] bg-white p-3.5 shadow-sm">
            <img
              src={vehicle.photo}
              alt={vehicle.plate}
              className="h-12 w-12 rounded-xl border border-[#E4E7EC] object-cover"
            />
            <div>
              <p className="text-[14px] font-bold text-[#101828]">
                {vehicle.make} {vehicle.model} · {vehicle.capacityTons}T
              </p>
              <p className="text-[12px] font-semibold text-[#667085]">{vehicle.plate}</p>
            </div>
          </div>
        )}

        {/* Shared Hire Form (Fixed Hire is automatic via Home Dashboard toggle) */}

        {hire === 'fixed' ? (
          /* Fixed Hire: Live location + Active immediately (no stand points!) */
          <div className="space-y-3">
            <div className="rounded-2xl border border-[#ABEFC6] bg-[#ECFDF3] p-4">
              <div className="flex items-center gap-2 text-[#027A48]">
                <Zap className="h-5 w-5" />
                <p className="text-[15px] font-bold">{t('activeImmediately')}</p>
              </div>
              <p className="mt-1 text-[13px] text-[#027A48]">
                Your vehicle will be visible to customers right after you publish, starting from now.
              </p>
            </div>

            <div className="rounded-2xl border border-[#E4E7EC] bg-white p-4 shadow-sm">
              <div className="flex items-center gap-2">
                <MapPin className="h-5 w-5 text-[#0A2472]" />
                <div>
                  <p className="text-[14px] font-bold text-[#101828]">{t('usingLiveLocation')}</p>
                  <p className="text-[12px] text-[#667085]">{availability.place}</p>
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* Shared Hire Form */
          <>
            <div className="space-y-3 rounded-2xl border border-[#E4E7EC] bg-white p-4 shadow-sm">
              <div>
                <label className="mb-1 block text-[12px] font-bold text-[#475467]">
                  Transport Categories
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className={inputCls}
                >
                  <option>General goods</option>
                  <option>Textiles</option>
                  <option>Produce / Agriculture</option>
                  <option>Building materials</option>
                </select>
              </div>

              <div>
                <p className="mb-1 text-[14px] font-bold text-[#0A2472]">
                  Available Capacity for Today <span className="text-[#D92D20]">*</span>
                </p>
                <label className="mb-1.5 block text-[12px] font-semibold text-[#101828]">
                  Available for booking today (kg)
                </label>
                <input
                  type="number"
                  inputMode="numeric"
                  value={capacityKg}
                  onChange={(e) => setCapacityKg(e.target.value)}
                  placeholder="Enter available capacity"
                  className={`${inputCls} !bg-[#F2F4F7] font-semibold ${
                    capacityError ? '!border-[#D92D20]' : '!border-[#D0D5DD]'
                  }`}
                />
                {Number(capacityKg) > 0 && (() => {
                  const maxCap = (vehicle?.capacityTons ?? 5.5) * 1000;
                  const avail = Math.min(maxCap, Math.max(0, Number(capacityKg)));
                  const rem = Math.max(0, maxCap - avail);
                  const pct = Math.min(100, Math.round((avail / Math.max(1, maxCap)) * 100));
                  return (
                    <div className="mt-2.5">
                      <div className="mb-1.5 flex justify-between text-[12px] font-semibold text-[#101828]">
                        <span>Available: {avail.toLocaleString('en-IN')} kg</span>
                        <span>Remaining: {rem.toLocaleString('en-IN')} kg</span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-[#E4E7EC]">
                        <div
                          className="h-full rounded-full bg-[#0A2472] transition-all"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })()}
                {capacityError && (
                  <p className="mt-1 text-[11px] font-semibold text-[#D92D20]">{capacityError}</p>
                )}
              </div>

              <div className="flex items-center justify-between border-t border-[#E4E7EC] pt-3">
                <div>
                  <p className="text-[13px] font-bold text-[#101828]">
                    Driver handles loading & unloading
                  </p>
                  <p className="text-[11px] text-[#667085]">Show combined rate to customer</p>
                </div>
                <Toggle
                  checked={loadingIncluded}
                  onChange={() => setLoadingIncluded(!loadingIncluded)}
                />
              </div>
            </div>

            {/* Primary route: pick a saved one or add a new one */}
            <div className="space-y-2.5 rounded-2xl border border-[#E4E7EC] bg-white p-4 shadow-sm">
              <p className="text-[14px] font-bold text-[#101828]">Primary Route</p>
              {savedRoutes.map((sr) => (
                <label
                  key={sr.id}
                  className={`flex cursor-pointer items-center justify-between rounded-xl border p-3 ${
                    selectedRouteId === sr.id ? 'border-[#0A2472] bg-[#EFF8FF]' : 'border-[#E4E7EC]'
                  }`}
                >
                  <div>
                    <p className="text-[13px] font-bold text-[#101828]">
                      {sr.from} → {sr.to}
                    </p>
                    <p className="text-[11px] text-[#667085]">
                      {sr.via.length > 0 ? `Via ${sr.via.join(', ')} · ` : ''}
                      {sr.startTime} – {sr.endTime}
                    </p>
                  </div>
                  <input
                    type="radio"
                    name="route"
                    checked={selectedRouteId === sr.id}
                    onChange={() => pickRoute(sr)}
                  />
                </label>
              ))}
              <button
                type="button"
                onClick={() => setRouteSheet(true)}
                className="flex h-11 w-full items-center justify-center gap-1 rounded-xl border border-[#0A2472] text-[13px] font-bold text-[#0A2472]"
              >
                <Plus className="h-4 w-4" /> Add Primary Route
              </button>
              <p className="text-[11px] text-[#667085]">Customers can book only along this route.</p>
            </div>

            {/* Per-trip tweaks: timing and via points */}
            <div className="space-y-3 rounded-2xl border border-[#E4E7EC] bg-white p-4 shadow-sm">
              <p className="text-[14px] font-bold text-[#101828]">Route timing</p>
              {!from || !to ? (
                <p className="text-[12px] text-[#667085]">Select a route above to set timing</p>
              ) : (
                <>
                  <p className="text-[13px] font-semibold text-[#475467]">
                    {from} → {to}
                  </p>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="mb-1 block text-[12px] font-bold text-[#475467]">
                        Start time
                      </label>
                      <input
                        type="time"
                        value={start}
                        onChange={(e) => setStart(e.target.value)}
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[12px] font-bold text-[#475467]">
                        Arrival time
                      </label>
                      <input
                        type="time"
                        value={end}
                        onChange={(e) => setEnd(e.target.value)}
                        className={inputCls}
                      />
                    </div>
                  </div>

                  {via.map((stop, i) => (
                    <div key={i}>
                      <label className="mb-1 block text-[12px] font-bold text-[#475467]">
                        Via stop {i + 1}
                      </label>
                      <div className="flex items-center gap-2">
                        <input
                          value={stop}
                          onChange={(e) =>
                            setVia(via.map((v, idx) => (idx === i ? e.target.value : v)))
                          }
                          placeholder="e.g. Kovilpatti"
                          className={inputCls}
                        />
                        <button
                          type="button"
                          onClick={() => setVia(via.filter((_, idx) => idx !== i))}
                          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#FECDCA] bg-[#FEF3F2] text-[#D92D20]"
                          aria-label={`Remove stop ${i + 1}`}
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                  {via.length < MAX_STOPS && (
                    <button
                      type="button"
                      onClick={() => setVia([...via, ''])}
                      className="flex items-center gap-1 text-[13px] font-bold text-[#175CD3]"
                    >
                      <Plus className="h-4 w-4" /> Add via point
                    </button>
                  )}
                  <p className="text-[11px] text-[#667085]">
                    Changes here apply to this trip only. Your saved route stays the same.
                  </p>
                </>
              )}
            </div>

            {/* Availability duration */}
            <div className="space-y-3 rounded-2xl border border-[#E4E7EC] bg-white p-3 shadow-sm">
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setIsWeekly(false)}
                  className={`h-11 flex-1 rounded-xl text-[13px] font-bold ${
                    !isWeekly ? 'bg-[#FFBA08] text-[#1A1A1A]' : 'bg-[#F4F6F9] text-[#475467]'
                  }`}
                >
                  Today Only
                </button>
                <button
                  type="button"
                  onClick={() => setIsWeekly(true)}
                  className={`h-11 flex-1 rounded-xl text-[13px] font-bold ${
                    isWeekly ? 'bg-[#FFBA08] text-[#1A1A1A]' : 'bg-[#F4F6F9] text-[#475467]'
                  }`}
                >
                  Weekly
                </button>
              </div>
              {isWeekly && (
                <div>
                  <div className="flex flex-wrap gap-1.5">
                    {DAYS.map((d) => {
                      const on = days.includes(d);
                      return (
                        <button
                          key={d}
                          type="button"
                          onClick={() =>
                            setDays(
                              on
                                ? days.filter((x) => x !== d)
                                : DAYS.filter((x) => x === d || days.includes(x)),
                            )
                          }
                          className={`h-9 min-w-[44px] rounded-full px-3 text-[12px] font-bold ${
                            on
                              ? 'bg-[#0A2472] text-white'
                              : 'border border-[#E4E7EC] bg-white text-[#475467]'
                          }`}
                        >
                          {d}
                        </button>
                      );
                    })}
                  </div>
                  {days.length === 0 && (
                    <p className="mt-1 text-[11px] font-semibold text-[#D92D20]">
                      Pick at least one day
                    </p>
                  )}
                </div>
              )}
            </div>
          </>
        )}
      </div>

      <div className="sticky bottom-0 border-t border-[#E4E7EC] bg-white p-4">
        <button
          disabled={!canSubmit}
          onClick={handleSubmit}
          className="h-12 w-full rounded-xl bg-[#FFBA08] text-[14px] font-bold text-[#1A1A1A] disabled:bg-gray-200 disabled:text-[#98A2B3]"
        >
          {isEdit ? 'Save Changes' : hire === 'fixed' ? 'Publish Fixed Trip' : t('publishTrip')}
        </button>
      </div>

      <BottomSheet open={routeSheet} onClose={() => setRouteSheet(false)} title="Add Primary Route">
        <RouteForm
          submitLabel="Save & Use Route"
          onSubmit={(values) => {
            addSavedRoute(values);
            // newest saved route is first in the list
            const created = useDemoStore.getState().savedRoutes[0];
            if (created) pickRoute(created);
            setRouteSheet(false);
          }}
        />
      </BottomSheet>
    </div>
  );
};
