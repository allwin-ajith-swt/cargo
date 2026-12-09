import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

interface PageHeaderProps {
  title: string;
  right?: React.ReactNode;
  onBack?: () => void;
}

export const PageHeader: React.FC<PageHeaderProps> = ({ title, right, onBack }) => {
  const navigate = useNavigate();
  return (
    <div className="flex items-center justify-between bg-[#0A2472] px-4 py-4 text-white">
      <div className="flex items-center gap-3">
        <button
          onClick={() => (onBack ? onBack() : navigate(-1))}
          className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-white/10"
          aria-label="Back"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <h1 className="text-[18px] font-bold leading-tight">{title}</h1>
      </div>
      {right && <div>{right}</div>}
    </div>
  );
};
