import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Pencil,
  Wrench,
  ClipboardList,
  ChevronRight,
  AlertTriangle,
  Truck,
  CheckCircle2,
  Upload,
} from 'lucide-react';
import { TRUCK_PLACEHOLDER, useDemoStore } from '../../store/useDemoStore';
import { useT } from '../../i18n/translations';
import { Pill } from '../../components/Pill';

export const MyVehicleScreen: React.FC = () => {
  const navigate = useNavigate();
  const t = useT();
  const { vehicle, maintenance, trips, registerVehicle, updateVehicle, showToast } =
    useDemoStore();

  // 3-step Register Vehicle state when vehicle === null
  const [regOpen, setRegOpen] = useState(false);
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [plate, setPlate] = useState('TN72KK1516');
  const [make, setMake] = useState('Eicher');
  const [model, setModel] = useState('Pro 2059');
  const [type, setType] = useState('Truck');
  const [capacityTons, setCapacityTons] = useState(5.5);
  const [year, setYear] = useState(2026);

  const scheduledCount = trips.filter(
    (tr) => tr.date === 'Today' && tr.status !== 'cancelled',
  ).length;

  const latestWithNext = maintenance.find((m) => Boolean(m.nextServiceDate));

  if (!vehicle) {
    if (!regOpen) {
      return (
        <div className="min-h-full bg-[#F4F6F9] pb-8">
          <div className="rounded-b-[24px] bg-[#0A2472] px-4 pb-10 pt-5 text-white">
            <h1 className="text-[19px] font-bold">{t('myVehicleTitle')}</h1>
          </div>
          <div className="-mt-6 px-4">
            <div className="rounded-2xl border border-[#E4E7EC] bg-white p-6 text-center shadow-sm">
              <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-[#EFF8FF]">
                <Truck className="h-8 w-8 text-[#0A2472]" />
              </div>
              <h2 className="text-[17px] font-bold text-[#101828]">Register your vehicle</h2>
              <p className="mt-1 text-[13px] text-[#475467]">
                Add your truck details and RC Book to start receiving trip requests.
              </p>
              <button
                onClick={() => {
                  setStep(1);
                  setRegOpen(true);
                }}
                className="mt-5 h-12 w-full rounded-xl bg-[#FFBA08] text-[14px] font-bold text-[#1A1A1A]"
              >
                Register Vehicle
              </button>
            </div>
          </div>
        </div>
      );
    }

    return (
      <div className="flex min-h-full flex-col bg-[#F4F6F9]">
        <div className="bg-[#0A2472] px-4 py-4 text-white">
          <div className="flex items-center justify-between">
            <h1 className="text-[18px] font-bold">Register Vehicle</h1>
            <span className="text-[12px] font-bold text-[#FFBA08]">Step {step} of 3</span>
          </div>
        </div>

        <div className="flex-1 p-4">
          {step === 1 && (
            <div className="space-y-3 rounded-2xl border border-[#E4E7EC] bg-white p-4">
              <h2 className="text-[15px] font-bold text-[#101828]">Vehicle Information</h2>
              <div>
                <label className="mb-1 block text-[12px] font-bold text-[#475467]">
                  Vehicle Number *
                </label>
                <input
                  value={plate}
                  onChange={(e) => setPlate(e.target.value.toUpperCase())}
                  className="h-12 w-full rounded-xl border border-[#D0D5DD] px-3 text-[14px] font-bold"
                />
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
          )}

          {step === 2 && (
            <div className="space-y-4 rounded-2xl border border-[#E4E7EC] bg-white p-4">
              <h2 className="text-[15px] font-bold text-[#101828]">Vehicle Specifications</h2>
              <div>
                <label className="mb-2 block text-[12px] font-bold text-[#475467]">
                  Load Capacity (Tons) *
                </label>
                <div className="flex items-center justify-between rounded-xl border border-[#E4E7EC] p-3">
                  <button
                    onClick={() => setCapacityTons(Math.max(0.5, capacityTons - 0.5))}
                    className="h-10 w-10 rounded-full bg-[#F4F6F9] text-[18px] font-bold"
                  >
                    -
                  </button>
                  <span className="text-[18px] font-black text-[#101828]">
                    {capacityTons} Tons
                  </span>
                  <button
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
          )}

          {step === 3 && (
            <div className="space-y-3 rounded-2xl border border-[#E4E7EC] bg-white p-4">
              <h2 className="text-[15px] font-bold text-[#101828]">Vehicle Documents</h2>
              <div className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-[#D0D5DD] bg-[#F4F6F9] p-6 text-center">
                <Upload className="mb-2 h-7 w-7 text-[#0A2472]" />
                <p className="text-[13px] font-bold text-[#101828]">Upload RC Book *</p>
                <p className="text-[11px] text-[#667085]">Clear photo of front & back</p>
                <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-[#ECFDF3] px-3 py-1 text-[11px] font-bold text-[#027A48]">
                  <CheckCircle2 className="h-3.5 w-3.5" /> RC_Book_Sample.jpg
                </span>
              </div>
            </div>
          )}
        </div>

        <div className="sticky bottom-0 flex gap-3 border-t border-[#E4E7EC] bg-white p-4">
          <button
            onClick={() => (step === 1 ? setRegOpen(false) : setStep((step - 1) as 1 | 2))}
            className="h-12 flex-1 rounded-xl border border-[#E4E7EC] font-bold text-[#475467]"
          >
            Back
          </button>
          <button
            onClick={() => {
              if (step < 3) {
                setStep((step + 1) as 2 | 3);
              } else {
                registerVehicle({
                  plate,
                  make,
                  model,
                  type,
                  capacityTons,
                  year,
                  photo: TRUCK_PLACEHOLDER,
                  verification: 'pending',
                  documents: { rc: { status: 'pending' } },
                });
                setRegOpen(false);
              }
            }}
            className="h-12 flex-[2] rounded-xl bg-[#FFBA08] font-bold text-[#1A1A1A]"
          >
            {step < 3 ? 'Continue' : 'Submit Vehicle'}
          </button>
        </div>
      </div>
    );
  }

  const isDocExpiring = vehicle.documents.rc.expiry?.includes('Expiring');

  return (
    <div className="min-h-full bg-[#F4F6F9] pb-8">
      {/* Header */}
      <div className="rounded-b-[24px] bg-[#0A2472] px-4 pb-12 pt-5 text-white">
        <h1 className="text-[19px] font-bold">{t('myVehicleTitle')}</h1>
      </div>

      <div className="-mt-8 space-y-3 px-4">
        {/* Document Expiring Alert */}
        {isDocExpiring && (
          <div className="flex items-center gap-2 rounded-xl border border-[#F59E0B] bg-[#FFFBEB] p-3 text-[12px] font-bold text-[#B45309]">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            RC Book {vehicle.documents.rc.expiry}. Update soon.
          </div>
        )}

        {/* Hero Vehicle Card */}
        <div className="rounded-2xl border border-[#E4E7EC] bg-white p-4 shadow-sm">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <img
                src={vehicle.photo}
                alt={vehicle.plate}
                className="h-16 w-16 rounded-xl border border-[#E4E7EC] object-cover"
              />
              <div>
                <span className="inline-block rounded-lg bg-[#F2F4F7] px-2.5 py-0.5 text-[14px] font-black text-[#101828]">
                  {vehicle.plate}
                </span>
                <p className="mt-1 text-[14px] font-bold text-[#101828]">
                  {vehicle.make} {vehicle.model} · {vehicle.type}
                </p>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  <Pill
                    variant={
                      vehicle.verification === 'verified'
                        ? 'verified'
                        : vehicle.verification === 'rejected'
                          ? 'error'
                          : 'new'
                    }
                  >
                    {vehicle.verification === 'verified'
                      ? t('verified')
                      : vehicle.verification === 'rejected'
                        ? t('rejected')
                        : t('pending')}
                  </Pill>
                  <Pill variant="neutral">{vehicle.capacityTons} Ton</Pill>
                  <Pill variant="neutral">{vehicle.year}</Pill>
                </div>
              </div>
            </div>

            <button
              onClick={() => navigate('/vehicle/edit')}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#F4F6F9] text-[#0A2472]"
              aria-label="Edit Vehicle"
            >
              <Pencil className="h-4 w-4" />
            </button>
          </div>

          <p className="mt-3 text-[12px] font-semibold text-[#475467]">
            124 trips · ★ 4.7 · ₹48,200 this month
          </p>

          <div className="my-3 h-px bg-[#E4E7EC]" />

          {/* 2 Equal Action Buttons */}
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => navigate('/vehicle/maintenance')}
              className="relative flex h-12 items-center justify-center gap-2 rounded-xl border border-[#E4E7EC] bg-[#F4F6F9] text-[13px] font-bold text-[#101828]"
            >
              <Wrench className="h-4 w-4 text-[#0A2472]" />
              {t('maintenance')}
              {latestWithNext && (
                <span className="h-2 w-2 rounded-full bg-[#F59E0B]" />
              )}
            </button>
            <button
              onClick={() => navigate('/trips')}
              className="flex h-12 items-center justify-center gap-2 rounded-xl border border-[#E4E7EC] bg-[#F4F6F9] text-[13px] font-bold text-[#101828]"
            >
              <ClipboardList className="h-4 w-4 text-[#0A2472]" />
              {t('trips')}
              {scheduledCount > 0 && (
                <span className="rounded-full bg-[#0A2472] px-1.5 py-0.5 text-[10px] text-white">
                  {scheduledCount} today
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Next Service Card */}
        <div className="rounded-2xl border border-[#E4E7EC] bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="text-[15px] font-bold text-[#101828]">{t('nextService')}</h2>
            <button
              onClick={() => navigate('/vehicle/maintenance')}
              className="text-[12px] font-bold text-[#0A2472]"
            >
              {t('viewLog')}
            </button>
          </div>
          {latestWithNext ? (
            <div className="mt-2 flex items-center justify-between">
              <div>
                <p className="text-[14px] font-bold text-[#101828]">
                  {latestWithNext.nextServiceDate}
                </p>
                <p className="text-[12px] text-[#667085]">
                  Last: {latestWithNext.odometer.toLocaleString('en-IN')} km · {latestWithNext.type}
                </p>
              </div>
              <Pill variant="new">On track</Pill>
            </div>
          ) : (
            <div className="mt-2">
              <p className="text-[12px] text-[#475467]">
                Log oil changes, tyres, and repairs to get service reminders.
              </p>
              <button
                onClick={() => navigate('/vehicle/maintenance/add')}
                className="mt-2.5 h-10 rounded-xl bg-[#FFBA08] px-4 text-[12px] font-bold text-[#1A1A1A]"
              >
                + {t('addMaintenance')}
              </button>
            </div>
          )}
        </div>

        {/* Documents Card */}
        <div className="rounded-2xl border border-[#E4E7EC] bg-white p-4 shadow-sm">
          <h2 className="mb-2 text-[15px] font-bold text-[#101828]">{t('documents')}</h2>
          <div
            onClick={() => navigate('/vehicle/edit')}
            className="flex cursor-pointer items-center justify-between py-2"
          >
            <span className="text-[13px] font-semibold text-[#101828]">{t('rcBook')}</span>
            <div className="flex items-center gap-2">
              <Pill
                variant={
                  vehicle.documents.rc.status === 'verified'
                    ? 'verified'
                    : vehicle.documents.rc.status === 'rejected'
                      ? 'error'
                      : 'new'
                }
              >
                {vehicle.documents.rc.status === 'verified'
                  ? t('verified')
                  : vehicle.documents.rc.status === 'rejected'
                    ? 'Rejected'
                    : 'Pending'}
              </Pill>
              <ChevronRight className="h-4 w-4 text-[#667085]" />
            </div>
          </div>

          {vehicle.verification === 'pending' && (
            <p className="mt-2 rounded-xl bg-[#FFFBEB] p-2.5 text-[12px] font-medium text-[#B45309]">
              Documents are being verified. Usually takes 24–48 hours.
            </p>
          )}

          {vehicle.verification === 'rejected' && (
            <div className="mt-2 rounded-xl bg-[#FEF3F2] p-3">
              <p className="text-[12px] font-bold text-[#D92D20]">
                {vehicle.rejectReason || 'RC Book photo was rejected.'}
              </p>
              <button
                onClick={() => {
                  updateVehicle({
                    verification: 'pending',
                    rejectReason: undefined,
                    documents: { ...vehicle.documents, rc: { status: 'pending' } },
                  });
                  showToast('RC Book re-uploaded!');
                }}
                className="mt-2 rounded-lg bg-[#D92D20] px-3 py-1.5 text-[12px] font-bold text-white"
              >
                Re-upload RC Book
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
