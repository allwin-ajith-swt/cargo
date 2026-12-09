import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Lock, Upload } from 'lucide-react';
import { useDemoStore } from '../../store/useDemoStore';
import { useT } from '../../i18n/translations';
import { BottomSheet } from '../../components/BottomSheet';

export const EditVehicleScreen: React.FC = () => {
  const navigate = useNavigate();
  const t = useT();
  const { vehicle, trips, activeTrip, updateVehicle, removeVehicle, showToast } =
    useDemoStore();

  const [make, setMake] = useState(vehicle?.make ?? 'Eicher');
  const [model, setModel] = useState(vehicle?.model ?? 'Pro 2059');
  const [type, setType] = useState(vehicle?.type ?? 'Truck');
  const [capacityTons, setCapacityTons] = useState(vehicle?.capacityTons ?? 5.5);
  const [year, setYear] = useState(vehicle?.year ?? 2026);
  const [removeSheet, setRemoveSheet] = useState(false);

  if (!vehicle) {
    navigate('/vehicle');
    return null;
  }

  const hasTrips =
    Boolean(activeTrip) || trips.some((tr) => tr.status !== 'cancelled');

  const handleSave = () => {
    updateVehicle({ make, model, type, capacityTons, year });
    navigate('/vehicle');
  };

  return (
    <div className="flex min-h-full flex-col bg-[#F4F6F9] animate-slide-in-right">
      <div className="flex items-center gap-3 bg-[#0A2472] px-4 py-4 text-white">
        <button onClick={() => navigate(-1)} className="rounded-full p-1 hover:bg-white/10">
          <ArrowLeft className="h-5 w-5" />
        </button>
        <h1 className="text-[18px] font-bold">Edit Vehicle Details</h1>
      </div>

      <div className="flex-1 space-y-3 p-4 pb-24">
        {/* Card 1: Vehicle Info */}
        <div className="space-y-3 rounded-2xl border border-[#E4E7EC] bg-white p-4 shadow-sm">
          <h2 className="text-[15px] font-bold text-[#101828]">Vehicle Information</h2>
          <div>
            <label className="mb-1 block text-[12px] font-bold text-[#475467]">
              Vehicle Number *
            </label>
            <div className="flex h-12 items-center justify-between rounded-xl border border-[#E4E7EC] bg-[#F2F4F7] px-3 text-[14px] font-bold text-[#667085]">
              <span>{vehicle.plate}</span>
              <Lock className="h-4 w-4" />
            </div>
            <button
              type="button"
              onClick={() => showToast('Support notified: 1800-123-4567')}
              className="mt-1 text-[11px] font-bold text-[#175CD3]"
            >
              Wrong number? Contact support
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-[12px] font-bold text-[#475467]">Make *</label>
              <input
                value={make}
                onChange={(e) => setMake(e.target.value)}
                className="h-12 w-full rounded-xl border border-[#D0D5DD] px-3 text-[14px]"
              />
            </div>
            <div>
              <label className="mb-1 block text-[12px] font-bold text-[#475467]">Model *</label>
              <input
                value={model}
                onChange={(e) => setModel(e.target.value)}
                className="h-12 w-full rounded-xl border border-[#D0D5DD] px-3 text-[14px]"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-[12px] font-bold text-[#475467]">Type *</label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="h-12 w-full rounded-xl border border-[#D0D5DD] bg-white px-3 text-[14px]"
            >
              <option>Truck</option>
              <option>Mini Truck</option>
              <option>Container</option>
              <option>Tipper</option>
            </select>
          </div>
        </div>

        {/* Card 2: Specs */}
        <div className="space-y-3 rounded-2xl border border-[#E4E7EC] bg-white p-4 shadow-sm">
          <h2 className="text-[15px] font-bold text-[#101828]">Vehicle Specifications</h2>
          <div>
            <label className="mb-1.5 block text-[12px] font-bold text-[#475467]">
              Load Capacity (Tons) *
            </label>
            <div className="flex items-center justify-between rounded-xl border border-[#E4E7EC] p-3">
              <button
                type="button"
                onClick={() => setCapacityTons(Math.max(0.5, capacityTons - 0.5))}
                className="h-10 w-10 rounded-full bg-[#F4F6F9] text-[18px] font-bold"
              >
                -
              </button>
              <span className="text-[18px] font-black text-[#101828]">
                {capacityTons} Tons
              </span>
              <button
                type="button"
                onClick={() => setCapacityTons(capacityTons + 0.5)}
                className="h-10 w-10 rounded-full bg-[#F4F6F9] text-[18px] font-bold"
              >
                +
              </button>
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {[0.75, 1, 2, 5, 10, 16, 25, 40].map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setCapacityTons(v)}
                  className={`rounded-full px-3 py-1 text-[12px] font-bold ${
                    capacityTons === v
                      ? 'bg-[#FFBA08] text-[#1A1A1A]'
                      : 'bg-[#F2F4F7] text-[#475467]'
                  }`}
                >
                  {v}T
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-1 block text-[12px] font-bold text-[#475467]">
              Year of Manufacture *
            </label>
            <input
              type="number"
              value={year}
              onChange={(e) => setYear(Number(e.target.value))}
              className="h-12 w-full rounded-xl border border-[#D0D5DD] px-3 text-[14px]"
            />
          </div>
        </div>

        {/* Card 3: Documents */}
        <div className="space-y-2 rounded-2xl border border-[#E4E7EC] bg-white p-4 shadow-sm">
          <h2 className="text-[15px] font-bold text-[#101828]">Vehicle Documents</h2>
          <div className="flex items-center justify-between rounded-xl border border-[#E4E7EC] p-3">
            <span className="text-[13px] font-bold text-[#101828]">RC Book</span>
            <button
              type="button"
              onClick={() => {
                updateVehicle({
                  verification: 'pending',
                  documents: { ...vehicle.documents, rc: { status: 'pending' } },
                });
                showToast('RC Book replaced. Verification pending.');
              }}
              className="flex items-center gap-1 rounded-lg bg-[#F4F6F9] px-3 py-1.5 text-[12px] font-bold text-[#0A2472]"
            >
              <Upload className="h-3.5 w-3.5" /> Replace
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setRemoveSheet(true)}
          className="w-full py-3 text-center text-[13px] font-bold text-[#D92D20]"
        >
          Remove vehicle
        </button>
      </div>

      <div className="sticky bottom-0 border-t border-[#E4E7EC] bg-white p-4">
        <button
          onClick={handleSave}
          className="h-12 w-full rounded-xl bg-[#FFBA08] text-[14px] font-bold text-[#1A1A1A]"
        >
          {t('saveChanges')}
        </button>
      </div>

      <BottomSheet
        open={removeSheet}
        onClose={() => setRemoveSheet(false)}
        title="Remove this vehicle?"
      >
        {hasTrips ? (
          <>
            <p className="mb-4 text-[13px] text-[#D92D20]">
              Finish or cancel your trips first before removing your vehicle.
            </p>
            <button
              onClick={() => setRemoveSheet(false)}
              className="h-12 w-full rounded-xl bg-[#0A2472] font-bold text-white"
            >
              Okay
            </button>
          </>
        ) : (
          <>
            <p className="mb-4 text-[13px] text-[#475467]">
              You will need to register a vehicle again to receive requests.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setRemoveSheet(false)}
                className="h-12 flex-1 rounded-xl border border-[#E4E7EC] font-bold text-[#475467]"
              >
                Keep
              </button>
              <button
                onClick={() => {
                  setRemoveSheet(false);
                  removeVehicle();
                  navigate('/vehicle');
                }}
                className="h-12 flex-1 rounded-xl bg-[#D92D20] font-bold text-white"
              >
                Remove
              </button>
            </div>
          </>
        )}
      </BottomSheet>
    </div>
  );
};
