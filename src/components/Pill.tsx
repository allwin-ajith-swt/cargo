import React from 'react';

type PillVariant =
  | 'fixed'
  | 'shared'
  | 'demand'
  | 'new'
  | 'paused'
  | 'verified'
  | 'error'
  | 'neutral';

const STYLES: Record<PillVariant, string> = {
  fixed: 'bg-[#ECFDF3] border-[#ABEFC6] text-[#027A48]',
  shared: 'bg-[#EFF8FF] border-[#B2DDFF] text-[#175CD3]',
  demand: 'bg-[#F5F3FF] border-[#DDD6FE] text-[#6D28D9]',
  new: 'bg-[#FFFBEB] border-[#F59E0B] text-[#B45309]',
  paused: 'bg-[#FFF7ED] border-[#F97316] text-[#C2410C]',
  verified: 'bg-[#ECFDF3] border-[#ABEFC6] text-[#027A48]',
  error: 'bg-[#FEF3F2] border-[#FECDCA] text-[#D92D20]',
  neutral: 'bg-[#F2F4F7] border-[#E4E7EC] text-[#475467]',
};

interface PillProps {
  variant?: PillVariant;
  children: React.ReactNode;
  className?: string;
}

export const Pill: React.FC<PillProps> = ({
  variant = 'neutral',
  children,
  className = '',
}) => {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold leading-tight ${STYLES[variant]} ${className}`}
    >
      {children}
    </span>
  );
};
