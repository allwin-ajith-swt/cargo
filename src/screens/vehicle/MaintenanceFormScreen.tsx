import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Upload } from 'lucide-react';
import { useDemoStore } from '../../store/useDemoStore';
import { useT } from '../../i18n/translations';
import { Toggle } from '../../components/Toggle';
import type { MaintenanceRecord } from '../../types/demo';

const TYPES: MaintenanceRecord['type'][] = [
  'Oil Change',
  'Tyres',
  'Brakes',
  'General Service',
  'Engine',
  'Other',
];

export const MaintenanceFormScreen: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const t = useT();
  const { maintenance, addMaintenance, updateMaintenance } = useDemoStore();

  const existing = id ? maintenance.find((m) => m.id === id) : undefined;
  const lastOdo = maintenance[0]?.odometer ?? 78200;

  const [type, setType] = useState<MaintenanceRecord['type']>(existing?.type ?? 'Oil Change');
  const [date, setDate] = useState(existing?.date ?? new Date().toISOString().split('T')[0]);
  const [description, setDescription] = useState(existing?.description ?? '');
  const [cost, setCost] = useState(existing ? String(existing.cost) : '');
  const [provider, setProvider] = useState(existing?.provider ?? '');
  const [odometer, setOdometer] = useState(existing ? String(existing.odometer) : '');
  const [nextServiceDate, setNextServiceDate] = useState(existing?.nextServiceDate ?? '');
  const [remind, setRemind] = useState(existing?.remind ?? true);
  const [billPhoto, setBillPhoto] = useState(existing?.billPhoto ?? '');

  const isValid =
    Boolean(date) &&
    description.trim().length > 0 &&
    Number(cost) > 0 &&
    provider.trim().length > 0 &&
    Number(odometer) > 0;

  const addMonths = (months: number) => {
    const d = new Date(date || Date.now());
    d.setMonth(d.getMonth() + months);
    setNextServiceDate(d.toISOString().split('T')[0]);
  };

  const handlePhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setBillPhoto(String(reader.result));
    reader.readAsDataURL(file);
  };

  const handleSave = () => {
    if (!isValid) return;
    const payload = {
      type,
      date,
      description: description.trim(),
      cost: Number(cost),
      provider: provider.trim(),
      odometer: Number(odometer),
      nextServiceDate: nextServiceDate || undefined,
      remind,
      billPhoto: billPhoto || undefined,
    };
    if (existing) {
      updateMaintenance(existing.id, payload);
    } else {
      addMaintenance(payload);
    }
    navigate('/vehicle/maintenance');
  };

  return (
    <div className="flex min-h-full flex-col bg-[#F4F6F9] animate-slide-in-right">
      <div className="flex items-center gap-3 bg-[#0A2472] px-4 py-4 text-white">
        <button onClick={() => navigate(-1)} className="rounded-full p-1 hover:bg-white/10">
          <ArrowLeft className="h-5 w-5" />
        </button>
        <h1 className="text-[18px] font-bold">
          {existing ? 'Edit Maintenance' : t('addMaintenance')}
        </h1>
      </div>

      <div className="flex-1 p-4 pb-24">
        <div className="space-y-4 rounded-2xl border border-[#E4E7EC] bg-white p-4 shadow-sm">
          <div>
            <label className="mb-1.5 block text-[12px] font-bold text-[#475467]">Type *</label>
            <div className="flex flex-wrap gap-1.5">
              {TYPES.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setType(item)}
                  className={`rounded-full px-3 py-1.5 text-[12px] font-bold ${
                    type === item
                      ? 'bg-[#FFBA08] text-[#1A1A1A]'
                      : 'border border-[#E4E7EC] bg-[#F4F6F9] text-[#475467]'
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-1 block text-[12px] font-bold text-[#475467]">Date *</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="h-12 w-full rounded-xl border border-[#D0D5DD] px-3 text-[14px]"
            />
          </div>

          <div>
            <label className="mb-1 block text-[12px] font-bold text-[#475467]">Description *</label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Enter details..."
              className="w-full rounded-xl border border-[#D0D5DD] p-3 text-[14px]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-[12px] font-bold text-[#475467]">Cost (₹) *</label>
              <input
                type="number"
                value={cost}
                onChange={(e) => setCost(e.target.value)}
                placeholder="0.00"
                className="h-12 w-full rounded-xl border border-[#D0D5DD] px-3 text-[14px] font-bold"
              />
            </div>
            <div>
              <label className="mb-1 block text-[12px] font-bold text-[#475467]">Provider *</label>
              <input
                value={provider}
                onChange={(e) => setProvider(e.target.value)}
                placeholder="Workshop Name"
                className="h-12 w-full rounded-xl border border-[#D0D5DD] px-3 text-[14px]"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-[12px] font-bold text-[#475467]">
              Odometer (km) *
            </label>
            <input
              type="number"
              value={odometer}
              onChange={(e) => setOdometer(e.target.value)}
              placeholder="e.g. 85000"
              className="h-12 w-full rounded-xl border border-[#D0D5DD] px-3 text-[14px]"
            />
            <p className="mt-1 text-[11px] text-[#667085]">
              Last: {lastOdo.toLocaleString('en-IN')} km
            </p>
          </div>

          <div>
            <label className="mb-1 block text-[12px] font-bold text-[#475467]">
              Next Service Date
            </label>
            <input
              type="date"
              value={nextServiceDate}
              onChange={(e) => setNextServiceDate(e.target.value)}
              className="h-12 w-full rounded-xl border border-[#D0D5DD] px-3 text-[14px]"
            />
            <div className="mt-2 flex gap-2">
              {[
                ['+3 months', 3],
                ['+6 months', 6],
                ['+1 year', 12],
              ].map(([label, m]) => (
                <button
                  key={String(label)}
                  type="button"
                  onClick={() => addMonths(Number(m))}
                  className="rounded-full border border-[#E4E7EC] bg-[#F4F6F9] px-2.5 py-1 text-[11px] font-bold text-[#0A2472]"
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between border-t border-[#E4E7EC] pt-3">
            <span className="text-[13px] font-bold text-[#101828]">
              Remind me 7 days before
            </span>
            <Toggle checked={remind} onChange={() => setRemind(!remind)} />
          </div>

          <div>
            <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-[#D0D5DD] bg-[#F4F6F9] py-3 text-[12px] font-bold text-[#0A2472]">
              <Upload className="h-4 w-4" />
              {billPhoto ? 'Bill photo attached (Change)' : 'Attach bill photo (optional)'}
              <input type="file" accept="image/*" onChange={handlePhoto} className="hidden" />
            </label>
          </div>
        </div>
      </div>

      <div className="sticky bottom-0 border-t border-[#E4E7EC] bg-white p-4">
        <button
          disabled={!isValid}
          onClick={handleSave}
          className={`h-12 w-full rounded-xl text-[14px] font-bold ${
            isValid
              ? 'bg-[#FFBA08] text-[#1A1A1A]'
              : 'cursor-not-allowed bg-gray-200 text-gray-400'
          }`}
        >
          {t('saveRecord')}
        </button>
      </div>
    </div>
  );
};
