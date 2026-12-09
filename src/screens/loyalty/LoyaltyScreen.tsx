import React from 'react';
import { Award, Gift } from 'lucide-react';
import { useDemoStore } from '../../store/useDemoStore';
import { useT } from '../../i18n/translations';

const REWARDS = [
  { title: '₹200 Fuel Voucher', pts: '500 pts', desc: 'Valid at IndianOil & HPCL pumps' },
  { title: 'Free Toll Pass', pts: '1,000 pts', desc: '1-day FASTag cashback up to ₹300' },
  { title: 'Zero Commission Week', pts: '2,000 pts', desc: '0% platform fee for 7 days' },
];

export const LoyaltyScreen: React.FC = () => {
  const t = useT();
  const loyalty = useDemoStore((s) => s.loyalty);
  const progress = Math.min(100, Math.round((loyalty.points / 2000) * 100));

  return (
    <div className="min-h-full bg-[#F4F6F9] pb-8">
      <div className="rounded-b-[24px] bg-[#0A2472] px-4 pb-12 pt-5 text-white">
        <h1 className="text-[19px] font-bold">{t('loyaltyTitle')}</h1>
      </div>

      <div className="-mt-8 space-y-3 px-4">
        <div className="rounded-2xl border border-[#E4E7EC] bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[12px] font-bold uppercase text-[#667085]">Your Points</p>
              <p className="text-[28px] font-black text-[#101828]">
                {loyalty.points.toLocaleString('en-IN')}
              </p>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full bg-[#FFFBEB] px-3 py-1 text-[12px] font-bold text-[#B45309]">
              <Award className="h-4 w-4" />
              {loyalty.tier} Tier
            </span>
          </div>

          <div className="mt-4">
            <div className="mb-1 flex justify-between text-[11px] font-bold text-[#475467]">
              <span>Progress to Gold</span>
              <span>{loyalty.points} / 2,000 pts</span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-gray-200">
              <div className="h-full bg-[#FFBA08]" style={{ width: `${progress}%` }} />
            </div>
          </div>
        </div>

        <h2 className="pt-2 text-[15px] font-bold text-[#101828]">Available Rewards</h2>
        <div className="space-y-2.5">
          {REWARDS.map((r) => (
            <div
              key={r.title}
              className="flex items-center justify-between rounded-2xl border border-[#E4E7EC] bg-white p-4 shadow-sm"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FFFBEB] text-[#B45309]">
                  <Gift className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-[14px] font-bold text-[#101828]">{r.title}</p>
                  <p className="text-[11px] text-[#667085]">{r.desc}</p>
                </div>
              </div>
              <span className="rounded-full bg-[#F2F4F7] px-2.5 py-1 text-[11px] font-bold text-[#101828]">
                {r.pts}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
