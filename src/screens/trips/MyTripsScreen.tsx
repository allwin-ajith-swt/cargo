import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, MapPin, Pencil, Trash2 } from 'lucide-react';
import { RouteForm } from '../../components/RouteForm';
import type { SavedRoute } from '../../types/demo';
import { useDemoStore } from '../../store/useDemoStore';
import { useT } from '../../i18n/translations';
import { Pill } from '../../components/Pill';
import { BottomSheet } from '../../components/BottomSheet';

export const MyTripsScreen: React.FC = () => {
  const navigate = useNavigate();
  const t = useT();
  const {
    vehicle,
    trips,
    savedRoutes,
    cancelTrip,
    publishSavedRoute,
    deleteSavedRoute,
    addSavedRoute,
    updateSavedRoute,
  } = useDemoStore();

  const [searchParams] = useSearchParams();
  const initialTab = searchParams.get('tab') === 'routes' ? 'routes' : 'today';
  const [tab, setTab] = useState<'today' | 'weekly' | 'routes'>(initialTab);
  const [cancelId, setCancelId] = useState<string | null>(null);
  // 'new' = add route sheet, SavedRoute = edit that route, null = closed
  const [routeSheet, setRouteSheet] = useState<SavedRoute | 'new' | null>(null);

  const todayTrips = trips.filter((tr) => !tr.isWeekly && tr.status !== 'cancelled');
  const weeklyTrips = trips.filter((tr) => tr.isWeekly && tr.status !== 'cancelled');

  const activeList = tab === 'today' ? todayTrips : weeklyTrips;

  return (
    <div className="flex min-h-full flex-col bg-[#F4F6F9] animate-slide-in-right">
      {/* Header */}
      <div className="flex items-center justify-between bg-[#0A2472] px-4 py-4 text-white">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate(-1)} className="rounded-full p-1 hover:bg-white/10">
            <ArrowLeft className="h-5 w-5" />
          </button>
          <h1 className="text-[18px] font-bold">{t('myTripsTitle')}</h1>
        </div>
        {vehicle && (
          <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-bold">
            {vehicle.plate}
          </span>
        )}
      </div>

      {/* Segmented Tabs */}
      <div className="flex border-b border-[#E4E7EC] bg-white px-2">
        {(
          [
            ['today', `${t('today')} (${todayTrips.length})`],
            ['weekly', `${t('weeklyTrips')} (${weeklyTrips.length})`],
            ['routes', `${t('savedRoutes')} (${savedRoutes.length})`],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={`relative flex-1 py-3 text-[12px] font-bold ${
              tab === key ? 'text-[#0A2472]' : 'text-[#667085]'
            }`}
          >
            {label}
            {tab === key && (
              <span className="absolute bottom-0 left-3 right-3 h-[3px] rounded-t-full bg-[#FFBA08]" />
            )}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="flex-1 space-y-3 p-4 pb-24">
        {tab === 'routes' ? (
          savedRoutes.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#D0D5DD] bg-white p-8 text-center">
              <p className="text-[14px] font-bold text-[#101828]">No saved routes yet</p>
            </div>
          ) : (
            savedRoutes.map((sr) => (
              <div
                key={sr.id}
                className="rounded-2xl border border-[#E4E7EC] bg-white p-4 shadow-sm"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-[15px] font-bold text-[#101828]">
                      {sr.from} → {sr.to}
                    </p>
                    {sr.via.length > 0 && (
                      <p className="text-[12px] text-[#667085]">Via {sr.via.join(', ')}</p>
                    )}
                    <p className="mt-1 text-[12px] font-medium text-[#475467]">
                      {sr.startTime} – {sr.endTime}
                    </p>
                  </div>
                  <div className="flex gap-1">
                    <button
                      onClick={() => setRouteSheet(sr)}
                      className="rounded-full p-1.5 text-[#0A2472] hover:bg-[#EFF8FF]"
                      aria-label="Edit route"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => deleteSavedRoute(sr.id)}
                      className="rounded-full p-1.5 text-[#D92D20] hover:bg-[#FEF3F2]"
                      aria-label="Delete route"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
                <button
                  onClick={() => {
                    publishSavedRoute(sr.id);
                    setTab('today');
                  }}
                  className="mt-3 h-11 w-full rounded-xl bg-[#FFBA08] text-[13px] font-bold text-[#1A1A1A]"
                >
                  {t('publishTrip')}
                </button>
              </div>
            ))
          )
        ) : activeList.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#D0D5DD] bg-white p-8 text-center">
            <p className="text-[14px] font-bold text-[#101828]">
              No {tab === 'today' ? 'trips scheduled for today' : 'weekly trips scheduled'}
            </p>
          </div>
        ) : (
          activeList.map((tr) => (
            <div
              key={tr.id}
              className="rounded-2xl border border-[#E4E7EC] bg-white p-4 shadow-sm"
            >
              <div className="mb-2 flex items-center justify-between">
                <Pill variant={tr.hire}>
                  {tr.hire === 'fixed' ? t('fixedHire') : t('sharedHire')}
                </Pill>
                <Pill variant={tr.status === 'draft' ? 'new' : 'verified'}>
                  {tr.status === 'active'
                    ? 'Active'
                    : tr.status === 'draft'
                      ? 'Draft'
                      : 'Scheduled'}
                </Pill>
              </div>

              {tr.hire === 'fixed' ? (
                <p className="flex items-center gap-1.5 text-[14px] font-bold text-[#101828]">
                  <MapPin className="h-4 w-4 text-[#12B76A]" />
                  {tr.route}
                </p>
              ) : (
                <div>
                  <p className="text-[15px] font-bold text-[#101828]">{tr.route}</p>
                  {tr.via && <p className="text-[12px] text-[#667085]">Via {tr.via}</p>}
                </div>
              )}

              <p className="mt-2 text-[12px] text-[#475467]">
                {tr.date} · {tr.startTime} · {tr.capacityKg.toLocaleString('en-IN')} kg
              </p>

              {tr.hire === 'shared' && (
                <div className="mt-2">
                  <div className="mb-1 flex justify-between text-[11px] font-bold text-[#475467]">
                    <span>Capacity</span>
                    <span>
                      {tr.bookedKg.toLocaleString('en-IN')} / {tr.capacityKg.toLocaleString('en-IN')} kg
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-gray-200">
                    <div
                      className="h-full bg-[#3B82F6]"
                      style={{
                        width: `${Math.min(100, Math.round((tr.bookedKg / Math.max(1, tr.capacityKg)) * 100))}%`,
                      }}
                    />
                  </div>
                </div>
              )}

              <div className="mt-3 flex gap-2.5">
                <button
                  onClick={() => navigate(`/trips/create?edit=${tr.id}`)}
                  className="h-11 flex-1 rounded-xl border border-[#0A2472] text-[13px] font-bold text-[#0A2472]"
                >
                  {t('editTrip')}
                </button>
                <button
                  onClick={() => setCancelId(tr.id)}
                  className="h-11 flex-1 rounded-xl border border-[#FECDCA] bg-[#FEF3F2] text-[13px] font-bold text-[#D92D20]"
                >
                  {t('cancelTrip')}
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Sticky Bottom CTA */}
      <div className="sticky bottom-0 border-t border-[#E4E7EC] bg-white p-4">
        {tab === 'routes' ? (
          <button
            onClick={() => setRouteSheet('new')}
            className="h-12 w-full rounded-xl bg-[#FFBA08] text-[14px] font-bold text-[#1A1A1A]"
          >
            + Add Route
          </button>
        ) : (
          <button
            onClick={() => navigate('/trips/create')}
            className="h-12 w-full rounded-xl bg-[#FFBA08] text-[14px] font-bold text-[#1A1A1A]"
          >
            + {t('createNewTrip')}
          </button>
        )}
      </div>

      <BottomSheet
        open={Boolean(cancelId)}
        onClose={() => setCancelId(null)}
        title="Cancel this trip?"
      >
        <p className="mb-4 text-[13px] text-[#475467]">
          Customers won't be able to book this trip once cancelled.
        </p>
        <div className="flex gap-3">
          <button
            onClick={() => setCancelId(null)}
            className="h-12 flex-1 rounded-xl border border-[#E4E7EC] font-bold text-[#475467]"
          >
            Keep Trip
          </button>
          <button
            onClick={() => {
              if (cancelId) cancelTrip(cancelId);
              setCancelId(null);
            }}
            className="h-12 flex-1 rounded-xl bg-[#D92D20] font-bold text-white"
          >
            Cancel Trip
          </button>
        </div>
      </BottomSheet>

      <BottomSheet
        open={routeSheet !== null}
        onClose={() => setRouteSheet(null)}
        title={routeSheet === 'new' ? 'Add Saved Route' : 'Edit Route'}
      >
        {routeSheet !== null && (
          <RouteForm
            initial={routeSheet === 'new' ? undefined : routeSheet}
            submitLabel={routeSheet === 'new' ? 'Save Route' : 'Save Changes'}
            onSubmit={(values) => {
              if (routeSheet === 'new') addSavedRoute(values);
              else updateSavedRoute(routeSheet.id, values);
              setRouteSheet(null);
            }}
          />
        )}
      </BottomSheet>
    </div>
  );
};
