import React from 'react';

interface ToggleProps {
  checked: boolean;
  disabled?: boolean;
  onChange: () => void;
  label?: string;
}

export const Toggle: React.FC<ToggleProps> = ({
  checked,
  disabled = false,
  onChange,
  label,
}) => {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label || 'Toggle'}
      disabled={disabled}
      onClick={onChange}
      className={`relative inline-flex h-8 w-14 shrink-0 items-center rounded-full transition-colors duration-200 focus:outline-none ${
        disabled
          ? 'cursor-not-allowed bg-gray-300 opacity-60'
          : checked
            ? 'cursor-pointer bg-[#12B76A]'
            : 'cursor-pointer bg-gray-300'
      }`}
    >
      <span
        className={`inline-block h-6 w-6 transform rounded-full bg-white shadow transition-transform duration-200 ${
          checked ? 'translate-x-7' : 'translate-x-1'
        }`}
      />
    </button>
  );
};
