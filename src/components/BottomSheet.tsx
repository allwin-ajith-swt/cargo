import React from 'react';
import { X } from 'lucide-react';

interface BottomSheetProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
}

export const BottomSheet: React.FC<BottomSheetProps> = ({
  open,
  onClose,
  title,
  children,
}) => {
  if (!open) return null;

  return (
    <div className="absolute inset-0 z-50 flex flex-col justify-end">
      <div
        className="absolute inset-0 bg-black/45 transition-opacity"
        onClick={onClose}
      />
      <div className="relative z-10 max-h-[85%] w-full overflow-y-auto rounded-t-2xl bg-white p-4 pb-6 shadow-xl animate-slide-up-sheet">
        <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-gray-300" />
        {title && (
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-[16px] font-bold text-[#101828]">{title}</h3>
            <button
              onClick={onClose}
              className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F4F6F9] text-[#475467]"
              aria-label="Close"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}
        {children}
      </div>
    </div>
  );
};
