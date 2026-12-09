import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Leaf, Scale } from 'lucide-react';
import { useDemoStore } from '../../store/useDemoStore';
import { PageHeader } from '../../components/PageHeader';
import { Pill } from '../../components/Pill';
import { BottomSheet } from '../../components/BottomSheet';

const DIST_RANGES = ['0-50', '51-150', '151-300', '300+'];
const WT_RANGES = ['0-100', '101-500', '501-1000', '1000+'];

export const CategoryEditorScreen: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { pricing, saveCategoryRates, showToast } = useDemoStore();

  const cat = pricing.categories.find((c) => c.id === id);
  const [rates, setRates] = useState<Record<string, number>>(cat?.rates ?? {});
  const [dirty, setDirty] = useState(false);
  const [discardSheet, setDiscardSheet] = useState(false);

  if (!cat) {
    navigate('/profile/cargo-settings');
    return null;
  }

  const updateCell = (key: string, val: string) => {
    setDirty(true);
    const num = Number(val);
    setRates((prev) => {
      const next = { ...prev };
      if (val.trim() === '' || isNaN(num)) {
        delete next[key];
      } else {
        next[key] = num;
      }
      return next;
    });
  };

  const handleSave = () => {
    if (Object.keys(rates).length === 0) {
      showToast('Enter at least one rate before saving.');
      return;
    }
    saveCategoryRates(cat.id, rates);
    navigate(-1);
  };

  const handleBack = () => {
    if (dirty) {
      setDiscardSheet(true);
    } else {
      navigate(-1);
    }
  };

  return (
    <div className="flex min-h-full flex-col bg-[#F4F6F9] animate-slide-in-right">
      <PageHeader title="Edit Category Rates" onBack={handleBack} />

      <div className="flex-1 space-y-4 p-4 pb-24">
        <div className="flex items-center gap-3 rounded-2xl border border-[#E4E7EC] bg-white p-4 shadow-sm">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F4F6F9] text-[#0A2472]">
            {cat.type === 'distance_count' ? (
              <Leaf className="h-5 w-5" />
            ) : (
              <Scale className="h-5 w-5" />
            )}
          </div>
          <div>
            <h2 className="text-[16px] font-bold text-[#101828]">{cat.name}</h2>
            <Pill variant={cat.type === 'distance_count' ? 'fixed' : 'shared'}>
              {cat.type === 'distance_count'
                ? 'Distance x Count Pricing'
                : 'Distance x Weight Pricing'}
            </Pill>
          </div>
        </div>

        <div className="rounded-2xl border border-[#E4E7EC] bg-white p-4 shadow-sm">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h3 className="text-[15px] font-bold text-[#101828]">Your Custom Rates</h3>
              <p className="text-[12px] text-[#667085]">Tap any box to change the rate</p>
            </div>
            <Pill variant="neutral">₹ INR</Pill>
          </div>

          {cat.type === 'distance_count' ? (
            <div className="grid grid-cols-2 gap-3">
              {DIST_RANGES.map((d) => (
                <div
                  key={d}
                  className="rounded-xl border border-[#E4E7EC] bg-[#F9FAFB] p-3"
                >
                  <p className="text-[12px] font-bold text-[#0A2472]">{d} km</p>
                  <p className="mb-1.5 text-[11px] text-[#667085]">Per unit rate</p>
                  <input
                    inputMode="decimal"
                    value={rates[d] ?? ''}
                    onChange={(e) => updateCell(d, e.target.value)}
                    placeholder="₹ 0"
                    className="h-10 w-full rounded-lg border border-[#D0D5DD] bg-white px-2.5 text-[14px] font-bold"
                  />
                </div>
              ))}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-[12px]">
                <thead>
                  <tr>
                    <th className="sticky left-0 bg-[#F4F6F9] p-2 text-left font-bold text-[#0A2472]">
                      Dist ↓ / Wt →
                    </th>
                    {WT_RANGES.map((w) => (
                      <th key={w} className="p-2 text-center font-bold text-[#475467]">
                        {w} kg
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {DIST_RANGES.map((d) => (
                    <tr key={d} className="border-t border-[#E4E7EC]">
                      <td className="sticky left-0 bg-white p-2 font-bold text-[#101828]">
                        {d} km
                      </td>
                      {WT_RANGES.map((w) => {
                        const key = `${d}|${w}`;
                        return (
                          <td key={key} className="p-1.5">
                            <input
                              inputMode="decimal"
                              value={rates[key] ?? ''}
                              onChange={(e) => updateCell(key, e.target.value)}
                              placeholder="₹"
                              className="h-10 w-20 rounded-lg border border-[#D0D5DD] px-2 text-center text-[13px] font-bold"
                            />
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <p className="mt-3 text-[11px] text-[#667085]">
            These rates are used automatically when a customer asks to move {cat.name}.
          </p>
        </div>
      </div>

      <div className="sticky bottom-0 flex gap-3 border-t border-[#E4E7EC] bg-white p-4">
        <button
          onClick={handleBack}
          className="h-12 flex-1 rounded-xl border border-[#E4E7EC] font-bold text-[#475467]"
        >
          Cancel
        </button>
        <button
          onClick={handleSave}
          className="h-12 flex-[2] rounded-xl bg-[#FFBA08] font-bold text-[#1A1A1A]"
        >
          Save changes
        </button>
      </div>

      <BottomSheet
        open={discardSheet}
        onClose={() => setDiscardSheet(false)}
        title="Discard changes?"
      >
        <p className="mb-4 text-[13px] text-[#475467]">
          You have unsaved rate changes. Are you sure you want to leave?
        </p>
        <div className="flex gap-3">
          <button
            onClick={() => setDiscardSheet(false)}
            className="h-12 flex-1 rounded-xl border border-[#E4E7EC] font-bold text-[#475467]"
          >
            Stay
          </button>
          <button
            onClick={() => navigate(-1)}
            className="h-12 flex-1 rounded-xl bg-[#D92D20] font-bold text-white"
          >
            Discard
          </button>
        </div>
      </BottomSheet>
    </div>
  );
};
