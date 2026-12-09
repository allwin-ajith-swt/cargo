import React from 'react';
import { ChevronRight } from 'lucide-react';

interface SettingsRowProps {
  icon: React.ReactNode;
  title: string;
  subtitle?: string;
  right?: React.ReactNode;
  destructive?: boolean;
  showDot?: boolean;
  onClick?: () => void;
}

export const SettingsRow: React.FC<SettingsRowProps> = ({
  icon,
  title,
  subtitle,
  right,
  destructive = false,
  showDot = false,
  onClick,
}) => {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex min-h-[56px] w-full items-center justify-between gap-3 px-4 py-3 text-left transition hover:bg-[#F9FAFB]"
    >
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <div
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
            destructive ? 'bg-[#FEF3F2] text-[#D92D20]' : 'bg-[#F4F6F9] text-[#0A2472]'
          }`}
        >
          {icon}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <span
              className={`truncate text-[14px] font-semibold ${
                destructive ? 'text-[#D92D20]' : 'text-[#101828]'
              }`}
            >
              {title}
            </span>
            {showDot && <span className="h-2 w-2 shrink-0 rounded-full bg-[#F59E0B]" />}
          </div>
          {subtitle && (
            <p className="truncate text-[12px] text-[#667085]">{subtitle}</p>
          )}
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-2">
        {right}
        <ChevronRight className="h-4 w-4 text-[#98A2B3]" />
      </div>
    </button>
  );
};
