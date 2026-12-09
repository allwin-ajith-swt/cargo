import React, { useState } from 'react';
import { Plus, X } from 'lucide-react';
import { to12, to24 } from '../utils/time';

export interface RouteValues {
  from: string;
  via: string[];
  to: string;
  startTime: string; // "09:30 PM"
  endTime: string;
}

interface RouteFormProps {
  initial?: Partial<RouteValues>;
  submitLabel: string;
  onSubmit: (route: RouteValues) => void;
}

const MAX_STOPS = 5;
const inputCls =
  'h-12 w-full rounded-xl border border-[#D0D5DD] bg-white px-3 text-[14px] text-[#101828] outline-none focus:border-[#0A2472]';

/** Start, optional stops, destination, and start/arrival time. Used for Add / Edit route. */
export const RouteForm: React.FC<RouteFormProps> = ({ initial, submitLabel, onSubmit }) => {
  const [from, setFrom] = useState(initial?.from ?? '');
  const [to, setTo] = useState(initial?.to ?? '');
  const [via, setVia] = useState<string[]>(initial?.via ?? []);
  const [start, setStart] = useState(to24(initial?.startTime ?? '09:00 AM'));
  const [end, setEnd] = useState(to24(initial?.endTime ?? '02:00 PM'));

  const valid = from.trim() && to.trim() && start && end;

  return (
    <div className="space-y-3">
      <div>
        <label className="mb-1 block text-[12px] font-bold text-[#475467]">Start location *</label>
        <input
          value={from}
          onChange={(e) => setFrom(e.target.value)}
          placeholder="e.g. Tirunelveli"
          className={inputCls}
        />
      </div>

      {via.map((stop, i) => (
        <div key={i}>
          <label className="mb-1 block text-[12px] font-bold text-[#475467]">Stop {i + 1}</label>
          <div className="flex items-center gap-2">
            <input
              value={stop}
              onChange={(e) => setVia(via.map((v, idx) => (idx === i ? e.target.value : v)))}
              placeholder="e.g. Kovilpatti"
              className={inputCls}
            />
            <button
              type="button"
              onClick={() => setVia(via.filter((_, idx) => idx !== i))}
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#FECDCA] bg-[#FEF3F2] text-[#D92D20]"
              aria-label={`Remove stop ${i + 1}`}
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      ))}

      {via.length < MAX_STOPS && (
        <button
          type="button"
          onClick={() => setVia([...via, ''])}
          className="flex items-center gap-1 text-[13px] font-bold text-[#175CD3]"
        >
          <Plus className="h-4 w-4" /> Add stop
        </button>
      )}

      <div>
        <label className="mb-1 block text-[12px] font-bold text-[#475467]">
          Final destination *
        </label>
        <input
          value={to}
          onChange={(e) => setTo(e.target.value)}
          placeholder="e.g. Madurai"
          className={inputCls}
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="mb-1 block text-[12px] font-bold text-[#475467]">Start time *</label>
          <input type="time" value={start} onChange={(e) => setStart(e.target.value)} className={inputCls} />
        </div>
        <div>
          <label className="mb-1 block text-[12px] font-bold text-[#475467]">Arrival time *</label>
          <input type="time" value={end} onChange={(e) => setEnd(e.target.value)} className={inputCls} />
        </div>
      </div>

      <button
        disabled={!valid}
        onClick={() =>
          onSubmit({
            from: from.trim(),
            to: to.trim(),
            via: via.map((v) => v.trim()).filter(Boolean),
            startTime: to12(start),
            endTime: to12(end),
          })
        }
        className="h-12 w-full rounded-xl bg-[#FFBA08] font-bold text-[#1A1A1A] disabled:bg-gray-200 disabled:text-[#98A2B3]"
      >
        {submitLabel}
      </button>
    </div>
  );
};
