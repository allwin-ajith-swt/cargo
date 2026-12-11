import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Truck,
  Package,
  Layers,
  Check,
  Trash2,
  Plus,
  X,
  Leaf,
  Scale,
  ChevronRight,
} from 'lucide-react';
import { useDemoStore } from '../../store/useDemoStore';
import { useT } from '../../i18n/translations';
import { PageHeader } from '../../components/PageHeader';
import { Pill } from '../../components/Pill';
import { Toggle } from '../../components/Toggle';
import { BottomSheet } from '../../components/BottomSheet';

const ALL_UNITS = ['Bag', 'Box', 'Crate', 'Piece', 'Bundle', 'Quintal', 'Tonne', 'Litre'];

export const CargoSettingsScreen: React.FC = () => {
  const navigate = useNavigate();
  const t = useT();
  const {
    pricing,
    saveFixedHire,
    setLoadUnloadEnabled,
    upsertLoadUnloadCharge,
    deleteLoadUnloadCharge,
    enableCategory,
  } = useDemoStore();

  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 380);
    return () => clearTimeout(timer);
  }, []);

  // Fixed Hire local state
  const fh = pricing.fixedHire;
  const [basePrice, setBasePrice] = useState(fh.basePrice != null ? String(fh.basePrice) : '');
  const [includedKm, setIncludedKm] = useState(fh.includedKm != null ? String(fh.includedKm) : '');
  const [extraPerKm, setExtraPerKm] = useState(fh.extraPerKm != null ? String(fh.extraPerKm) : '');
  const [serviceRadius, setServiceRadius] = useState(
    fh.serviceRadius != null ? String(fh.serviceRadius) : '10',
  );
  const [labourPerKg, setLabourPerKg] = useState(
    fh.labourPerKg != null ? String(fh.labourPerKg) : '',
  );
  const [savingFh, setSavingFh] = useState(false);

  // Sync if store resets
  useEffect(() => {
    setBasePrice(fh.basePrice != null ? String(fh.basePrice) : '');
    setIncludedKm(fh.includedKm != null ? String(fh.includedKm) : '');
    setExtraPerKm(fh.extraPerKm != null ? String(fh.extraPerKm) : '');
    setServiceRadius(fh.serviceRadius != null ? String(fh.serviceRadius) : '10');
    setLabourPerKg(fh.labourPerKg != null ? String(fh.labourPerKg) : '');
  }, [fh]);

  const baseNum = Number(basePrice);
  const incNum = Number(includedKm);
  const extNum = Number(extraPerKm);
  const radNum = Number(serviceRadius);
  const labNum = labourPerKg.trim() === '' ? null : Number(labourPerKg);

  const fhValid =
    basePrice.trim() !== '' &&
    baseNum > 0 &&
    includedKm.trim() !== '' &&
    incNum >= 0 &&
    extraPerKm.trim() !== '' &&
    extNum >= 0 &&
    radNum >= 1 &&
    radNum <= 100 &&
    (labNum === null || labNum >= 0);

  const fhChanged =
    baseNum !== (fh.basePrice ?? NaN) ||
    incNum !== (fh.includedKm ?? NaN) ||
    extNum !== (fh.extraPerKm ?? NaN) ||
    radNum !== (fh.serviceRadius ?? NaN) ||
    labNum !== fh.labourPerKg;

  const handleSaveFixed = () => {
    if (!fhValid || !fhChanged) return;
    setSavingFh(true);
    setTimeout(() => {
      saveFixedHire({
        basePrice: baseNum,
        includedKm: incNum,
        extraPerKm: extNum,
        serviceRadius: radNum,
        labourPerKg: labNum,
      });
      setSavingFh(false);
    }, 350);
  };

  // Loading & Unloading state
  const [editingUnitId, setEditingUnitId] = useState<string | null>(null);
  const [editingRate, setEditingRate] = useState('');
  const [removeChargeId, setRemoveChargeId] = useState<string | null>(null);
  const [addUnitOpen, setAddUnitOpen] = useState(false);
  const [newUnit, setNewUnit] = useState<string | null>(null);
  const [newUnitRate, setNewUnitRate] = useState('');

  // Highlight newly enabled category
  const [highlightCatId, setHighlightCatId] = useState<string | null>(null);

  const usedUnits = pricing.loadUnload.charges.map((c) => c.unit);
  const unusedUnits = ALL_UNITS.filter((u) => !usedUnits.includes(u));
  const removeTarget = pricing.loadUnload.charges.find((c) => c.id === removeChargeId);

  const enabledCats = pricing.categories.filter((c) => c.enabled);
  const availableCats = pricing.categories.filter((c) => !c.enabled);

  return (
    <div className="flex min-h-full flex-col bg-[#F4F6F9] animate-slide-in-right">
      <PageHeader title={t('cargoSettings')} />

      {loading ? (
        <div className="space-y-4 p-4">
          <div className="h-64 animate-pulse rounded-2xl bg-white" />
          <div className="h-36 animate-pulse rounded-2xl bg-white" />
          <div className="h-48 animate-pulse rounded-2xl bg-white" />
        </div>
      ) : (
        <div className="flex-1 space-y-5 p-4 pb-10">
          {/* 1. Fixed Hire Pricing Card */}
          <div className="rounded-2xl border border-[#E4E7EC] bg-white p-4 shadow-sm">
            <div className="mb-3 flex items-start justify-between gap-2">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#ECFDF3] text-[#027A48]">
                  <Truck className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-[15px] font-bold text-[#101828]">
                    {t('fixedHirePricing')}
                  </h2>
                  <p className="text-[12px] text-[#667085]">
                    Set once and use for all your Fixed Hire trips
                  </p>
                </div>
              </div>
              <Pill variant="fixed" className="shrink-0 whitespace-nowrap">FIXED HIRE</Pill>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[12px] font-bold text-[#475467]">
                  {t('baseFare')} *
                </label>
                <p className="mb-1 text-[11px] text-[#667085]">The minimum charge for a trip</p>
                <input
                  inputMode="decimal"
                  value={basePrice}
                  onChange={(e) => setBasePrice(e.target.value)}
                  placeholder="1000"
                  className="h-12 w-full rounded-xl border border-[#D0D5DD] px-3 text-[14px] font-bold focus:border-[#0A2472] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[12px] font-bold text-[#475467]">
                  {t('includedKm')} *
                </label>
                <p className="mb-1 text-[11px] text-[#667085]">Distance covered by base fare</p>
                <input
                  inputMode="decimal"
                  value={includedKm}
                  onChange={(e) => setIncludedKm(e.target.value)}
                  placeholder="10"
                  className="h-12 w-full rounded-xl border border-[#D0D5DD] px-3 text-[14px] font-bold focus:border-[#0A2472] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[12px] font-bold text-[#475467]">
                  {t('extraPerKm')} *
                </label>
                <p className="mb-1 text-[11px] text-[#667085]">Charge for each km after that</p>
                <input
                  inputMode="decimal"
                  value={extraPerKm}
                  onChange={(e) => setExtraPerKm(e.target.value)}
                  placeholder="10"
                  className="h-12 w-full rounded-xl border border-[#D0D5DD] px-3 text-[14px] font-bold focus:border-[#0A2472] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[12px] font-bold text-[#475467]">
                  {t('serviceRadius')} *
                </label>
                <p className="mb-1 text-[11px] text-[#667085]">Customers within this distance</p>
                <input
                  inputMode="numeric"
                  value={serviceRadius}
                  onChange={(e) => setServiceRadius(e.target.value.replace(/\D/g, ''))}
                  placeholder="10"
                  className="h-12 w-full rounded-xl border border-[#D0D5DD] px-3 text-[14px] font-bold focus:border-[#0A2472] focus:outline-none"
                />
              </div>
            </div>

            <div className="mt-3">
              <label className="block text-[12px] font-bold text-[#475467]">
                {t('labourCharges')}
              </label>
              <p className="mb-1 text-[11px] text-[#667085]">
                Loading and unloading, per kg. Leave empty if you don't do labour
              </p>
              <input
                inputMode="decimal"
                value={labourPerKg}
                onChange={(e) => setLabourPerKg(e.target.value)}
                placeholder="Optional (e.g. 5)"
                className="h-12 w-full rounded-xl border border-[#D0D5DD] px-3 text-[14px] font-bold focus:border-[#0A2472] focus:outline-none"
              />
            </div>

            {fhValid && (
              <div className="mt-3 rounded-xl border border-[#FDE68A] bg-[#FFFBEB] p-3 text-[12px] font-medium text-[#B45309]">
                Example: ₹{baseNum.toLocaleString('en-IN')} for the first {incNum} km, then ₹
                {extNum} per km · Bookings within {radNum} km
              </div>
            )}

            <button
              disabled={!fhValid || !fhChanged || savingFh}
              onClick={handleSaveFixed}
              className={`mt-4 h-12 w-full rounded-xl text-[14px] font-bold ${
                fhValid && fhChanged && !savingFh
                  ? 'bg-[#FFBA08] text-[#1A1A1A]'
                  : 'cursor-not-allowed bg-gray-200 text-gray-400'
              }`}
            >
              {savingFh ? 'Saving...' : 'Save Fixed Hire Pricing'}
            </button>
          </div>

          {/* 2. SHARED HIRE PRICING */}
          <div className="flex items-center justify-between px-1 pt-1">
            <p className="text-[12px] font-bold uppercase tracking-wider text-[#667085]">
              {t('sharedHirePricing')}
            </p>
            <Pill variant="shared" className="shrink-0 whitespace-nowrap">SHARED HIRE</Pill>
          </div>

          {/* A. Loading & Unloading Charges */}
          <div className="rounded-2xl border border-[#E4E7EC] bg-white p-4 shadow-sm">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F4F6F9] text-[#0A2472]">
                  <Package className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-[15px] font-bold text-[#101828]">
                    {t('loadingUnloadingCharges')}
                  </h3>
                  <p className="text-[12px] text-[#667085]">
                    One charge per unit. Customers see it when they book a Shared trip.
                  </p>
                </div>
              </div>
              <Toggle
                checked={pricing.loadUnload.enabled}
                onChange={() => setLoadUnloadEnabled(!pricing.loadUnload.enabled)}
              />
            </div>

            {pricing.loadUnload.enabled && (
              <div className="mt-3 border-t border-[#E4E7EC] pt-3">
                <p className="mb-2.5 text-[11px] text-[#667085]">
                  Tap a rate to change it. Tap the bin to remove a unit.
                </p>
                <div className="flex flex-wrap gap-2">
                  {pricing.loadUnload.charges.map((c) => {
                    const isEditing = editingUnitId === c.id;
                    return (
                      <div
                        key={c.id}
                        className="flex items-center gap-1.5 rounded-xl border border-[#E4E7EC] bg-[#F4F6F9] px-2.5 py-1.5"
                      >
                        <span className="text-[12px] font-bold text-[#101828]">
                          {c.unit} ₹
                        </span>
                        <input
                          inputMode="decimal"
                          value={isEditing ? editingRate : String(c.rate)}
                          onFocus={() => {
                            setEditingUnitId(c.id);
                            setEditingRate(String(c.rate));
                          }}
                          onChange={(e) => setEditingRate(e.target.value)}
                          className="h-7 w-12 rounded-lg border border-[#D0D5DD] bg-white px-1.5 text-center text-[12px] font-bold"
                        />
                        {isEditing && Number(editingRate) !== c.rate ? (
                          <button
                            onClick={() => {
                              if (Number(editingRate) > 0) {
                                upsertLoadUnloadCharge(c.unit, Number(editingRate), c.id);
                              }
                              setEditingUnitId(null);
                            }}
                            className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#ECFDF3] text-[#027A48]"
                          >
                            <Check className="h-3.5 w-3.5" />
                          </button>
                        ) : (
                          <button
                            onClick={() => setRemoveChargeId(c.id)}
                            className="flex h-7 w-7 items-center justify-center rounded-lg text-[#D92D20] hover:bg-[#FEF3F2]"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    );
                  })}

                  <button
                    onClick={() => {
                      setNewUnit(null);
                      setNewUnitRate('');
                      setAddUnitOpen(true);
                    }}
                    className="flex items-center gap-1 rounded-xl border border-dashed border-[#0A2472] px-3 py-1.5 text-[12px] font-bold text-[#0A2472]"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add unit
                  </button>
                </div>

                {addUnitOpen && (
                  <div className="mt-3 rounded-xl border border-[#E4E7EC] bg-[#F9FAFB] p-3">
                    {unusedUnits.length === 0 ? (
                      <p className="text-[12px] font-medium text-[#475467]">
                        All units already have a charge. Ask Velaan support to add a new unit.
                      </p>
                    ) : !newUnit ? (
                      <>
                        <div className="mb-2 flex items-center justify-between">
                          <span className="text-[12px] font-bold text-[#101828]">
                            Choose a unit
                          </span>
                          <button onClick={() => setAddUnitOpen(false)}>
                            <X className="h-4 w-4 text-[#667085]" />
                          </button>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {unusedUnits.map((u) => (
                            <button
                              key={u}
                              onClick={() => setNewUnit(u)}
                              className="rounded-full border border-[#E4E7EC] bg-white px-3 py-1 text-[12px] font-bold text-[#101828]"
                            >
                              {u}
                            </button>
                          ))}
                        </div>
                      </>
                    ) : (
                      <div className="flex items-center gap-2">
                        <span className="rounded-lg bg-[#0A2472] px-2.5 py-1 text-[12px] font-bold text-white">
                          {newUnit}
                        </span>
                        <input
                          inputMode="decimal"
                          value={newUnitRate}
                          onChange={(e) => setNewUnitRate(e.target.value)}
                          placeholder="₹ rate"
                          className="h-9 flex-1 rounded-lg border border-[#D0D5DD] bg-white px-2.5 text-[13px] font-bold"
                        />
                        <button
                          onClick={() => {
                            if (Number(newUnitRate) > 0) {
                              upsertLoadUnloadCharge(newUnit, Number(newUnitRate));
                              setAddUnitOpen(false);
                            }
                          }}
                          className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#ECFDF3] text-[#027A48]"
                        >
                          <Check className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => setAddUnitOpen(false)}
                          className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#FEF3F2] text-[#D92D20]"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* B. Category Rate Card */}
          <div className="rounded-2xl border border-[#E4E7EC] bg-white p-4 shadow-sm">
            <div className="mb-3 flex items-start justify-between gap-2">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EFF8FF] text-[#175CD3]">
                  <Layers className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-[15px] font-bold text-[#101828]">
                    {t('categoryRateCard')}
                  </h3>
                  <p className="text-[12px] text-[#667085]">
                    Turn on the goods you usually carry, then set your rates
                  </p>
                </div>
              </div>
              <Pill variant="verified">{enabledCats.length} Active</Pill>
            </div>

            {/* Enabled Categories */}
            <p className="mb-2 text-[11px] font-bold uppercase text-[#027A48]">
              ENABLED CATEGORIES ({enabledCats.length})
            </p>
            <div className="mb-4 space-y-2">
              {enabledCats.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => navigate(`/profile/cargo-settings/category/${cat.id}`)}
                  className={`flex w-full items-center justify-between rounded-xl border p-3 text-left transition ${
                    highlightCatId === cat.id
                      ? 'border-2 border-[#12B76A] bg-[#ECFDF3]'
                      : 'border-[#E4E7EC] bg-white'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F4F6F9] text-[#0A2472]">
                      {cat.type === 'distance_count' ? (
                        <Leaf className="h-4 w-4" />
                      ) : (
                        <Scale className="h-4 w-4" />
                      )}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-[14px] font-bold text-[#101828]">{cat.name}</span>
                        <span className="text-[11px] font-bold text-[#027A48]">Enabled ✓</span>
                      </div>
                      <p className="text-[11px] text-[#667085]">
                        Tap to view / edit your rates ›
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-[#98A2B3]" />
                </button>
              ))}
            </div>

            {/* Available Categories */}
            {availableCats.length > 0 && (
              <>
                <p className="mb-2 text-[11px] font-bold uppercase text-[#667085]">
                  AVAILABLE CATEGORIES ({availableCats.length})
                </p>
                <div className="space-y-2">
                  {availableCats.map((cat) => (
                    <div
                      key={cat.id}
                      className="flex items-center justify-between rounded-xl border border-[#E4E7EC] bg-[#F9FAFB] p-3"
                    >
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-[#475467]">
                          {cat.type === 'distance_count' ? (
                            <Leaf className="h-4 w-4" />
                          ) : (
                            <Scale className="h-4 w-4" />
                          )}
                        </div>
                        <div>
                          <p className="text-[14px] font-bold text-[#101828]">{cat.name}</p>
                          <Pill variant={cat.type === 'distance_count' ? 'fixed' : 'shared'}>
                            {cat.type === 'distance_count'
                              ? 'Distance x Count'
                              : 'Distance x Weight'}
                          </Pill>
                        </div>
                      </div>
                      <button
                        onClick={() => {
                          enableCategory(cat.id);
                          setHighlightCatId(cat.id);
                          setTimeout(() => setHighlightCatId(null), 2500);
                        }}
                        className="rounded-xl bg-[#FFBA08] px-3.5 py-2 text-[12px] font-bold text-[#1A1A1A]"
                      >
                        {t('enable')}
                      </button>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      )}

      <BottomSheet
        open={Boolean(removeChargeId)}
        onClose={() => setRemoveChargeId(null)}
        title={`Remove ${removeTarget?.unit ?? ''} charge?`}
      >
        <p className="mb-4 text-[13px] text-[#475467]">
          Customers will no longer see a loading charge for {removeTarget?.unit}.
        </p>
        <div className="flex gap-3">
          <button
            onClick={() => setRemoveChargeId(null)}
            className="h-12 flex-1 rounded-xl border border-[#E4E7EC] font-bold text-[#475467]"
          >
            Cancel
          </button>
          <button
            onClick={() => {
              if (removeChargeId) deleteLoadUnloadCharge(removeChargeId);
              setRemoveChargeId(null);
            }}
            className="h-12 flex-1 rounded-xl bg-[#D92D20] font-bold text-white"
          >
            Remove
          </button>
        </div>
      </BottomSheet>
    </div>
  );
};
