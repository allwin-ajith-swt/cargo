import React from 'react';

interface SectionCardProps {
  label?: string;
  children: React.ReactNode;
}

export const SectionCard: React.FC<SectionCardProps> = ({ label, children }) => {
  return (
    <div>
      {label && (
        <p className="mb-2 px-1 text-[12px] font-bold uppercase tracking-wider text-[#667085]">
          {label}
        </p>
      )}
      <div className="divide-y divide-[#E4E7EC] overflow-hidden rounded-2xl border border-[#E4E7EC] bg-white shadow-sm">
        {children}
      </div>
    </div>
  );
};
