import React, { useState } from 'react';
import { Copy, Share2, Check, UserPlus } from 'lucide-react';
import { useDemoStore } from '../../store/useDemoStore';
import { PageHeader } from '../../components/PageHeader';
import { Pill } from '../../components/Pill';

export const ReferralScreen: React.FC = () => {
  const { referral, showToast } = useDemoStore();
  const [copied, setCopied] = useState(false);

  const shareText = `Join me on Velaan Cargo! Join Velaan Cargo as a Customer or Driver and get referral benefits based on your journey. Join here: https://velaancargo.in/ref/${referral.code}`;

  const handleCopy = () => {
    navigator.clipboard?.writeText(shareText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: 'Velaan Cargo Referral', text: shareText });
        return;
      } catch {
        // fallback to copy
      }
    }
    handleCopy();
    showToast('Referral message copied');
  };

  return (
    <div className="flex min-h-full flex-col bg-[#F4F6F9] animate-slide-in-right">
      <PageHeader title="Referral Program" />

      <div className="flex-1 space-y-4 p-4 pb-10">
        {/* Code Card */}
        <div className="rounded-2xl border border-[#E4E7EC] bg-white p-4 shadow-sm">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#667085]">
            YOUR REFERRAL CODE
          </p>
          <div className="mt-2 flex items-center justify-between rounded-xl border border-dashed border-[#0A2472] bg-[#F4F6F9] px-4 py-3">
            <span className="text-[20px] font-black tracking-widest text-[#0A2472]">
              {referral.code}
            </span>
            <button
              onClick={handleCopy}
              className="flex items-center gap-1 rounded-lg bg-white px-3 py-1.5 text-[12px] font-bold text-[#0A2472] shadow-sm"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-[#027A48]" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? 'Copied!' : 'Copy'}
            </button>
          </div>
          <p className="mt-1.5 text-[11px] text-[#667085]">Tap to copy full message</p>
          <p className="mt-2 text-[13px] text-[#475467]">
            Share with new friends and earn bonuses when they reach Silver tier or higher.
          </p>
          <button
            onClick={handleShare}
            className="mt-3 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#FFBA08] text-[14px] font-bold text-[#1A1A1A]"
          >
            <Share2 className="h-4 w-4" />
            Share code
          </button>
        </div>

        {/* Your Referrals 4-grid */}
        <div className="grid grid-cols-2 gap-3">
          {[
            ['Total Invited', String(referral.invited)],
            ['Completed', String(referral.completed)],
            ['Pending', String(referral.pending)],
            ['Points Earned', `+${referral.points}`],
          ].map(([label, val]) => (
            <div
              key={label}
              className="rounded-2xl border border-[#E4E7EC] bg-white p-3.5 shadow-sm"
            >
              <p className="text-[11px] font-bold text-[#667085]">{label}</p>
              <p className="mt-0.5 text-[20px] font-black text-[#101828]">{val}</p>
            </div>
          ))}
        </div>

        {/* How it works */}
        <div className="rounded-2xl border border-[#E4E7EC] bg-white p-4 shadow-sm">
          <h2 className="mb-3 text-[15px] font-bold text-[#101828]">How it works</h2>
          <div className="space-y-4">
            <div className="flex gap-3">
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#FFBA08] text-[13px] font-black text-[#1A1A1A]">
                1
              </div>
              <p className="text-[13px] text-[#475467]">
                <span className="font-bold text-[#101828]">New driver registers:</span> your friend downloads the app and enters your code
              </p>
            </div>
            <div className="flex gap-3">
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#FFBA08] text-[13px] font-black text-[#1A1A1A]">
                2
              </div>
              <p className="text-[13px] text-[#475467]">
                <span className="font-bold text-[#101828]">They reach SILVER tier:</span> you earn 200 bonus points
              </p>
            </div>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="rounded-2xl border border-[#E4E7EC] bg-white p-4 shadow-sm">
          <h2 className="mb-3 text-[15px] font-bold text-[#101828]">Recent Activity</h2>
          <div className="space-y-3">
            {referral.activity.map((act) => (
              <div key={act.id} className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#F4F6F9] text-[#0A2472]">
                    <UserPlus className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-[13px] font-semibold text-[#101828]">{act.name}</p>
                    <p className="text-[11px] text-[#667085]">{act.date}</p>
                  </div>
                </div>
                <Pill variant={act.status === 'Fully Rewarded' ? 'verified' : 'new'}>
                  {act.status}
                </Pill>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
