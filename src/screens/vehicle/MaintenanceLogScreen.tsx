import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Wrench, MoreVertical } from 'lucide-react';
import { useDemoStore } from '../../store/useDemoStore';
import { useT } from '../../i18n/translations';
import { Pill } from '../../components/Pill';
import { BottomSheet } from '../../components/BottomSheet';

export const MaintenanceLogScreen: React.FC = () => {
  const navigate = useNavigate();
  const t = useT();
  const { vehicle, maintenance, deleteMaintenance } = useDemoStore();

  const [typeFilter, setTypeFilter] = useState<string>('All');
  const [menuId, setMenuId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const totalSpent = maintenance.reduce((acc, m) => acc + m.cost, 0);
  const lastService = maintenance[0];
  const nextDue = maintenance.find((m) => m.nextServiceDate)?.nextServiceDate;

  const filtered = maintenance.filter((m) =>
    typeFilter === 'All' ? true : m.type === typeFilter,
  );

  return (
    <div className="flex min-h-full flex-col bg-[#F4F6F9] animate-slide-in-right">
      {/* Header */}
      <div className="flex items-center justify-between bg-[#0A2472] px-4 py-4 text-white">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate('/vehicle')} className="rounded-full p-1 hover:bg-white/10">
            <ArrowLeft className="h-5 w-5" />
          </button>
          <h1 className="text-[18px] font-bold">Maintenance Log</h1>
        </div>
        {vehicle && (
          <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-bold">
            {vehicle.plate}
          </span>
        )}
      </div>

      <div className="flex-1 space-y-3 p-4 pb-24">
        {/* Summary Strip */}
        <div className="grid grid-cols-3 gap-2 rounded-2xl border border-[#E4E7EC] bg-white p-3 text-center shadow-sm">
          <div>
            <p className="text-[10px] font-bold uppercase text-[#667085]">Total Spent</p>
            <p className="text-[14px] font-black text-[#101828]">
              ₹{totalSpent.toLocaleString('en-IN')}
            </p>
          </div>
          <div className="border-x border-[#E4E7EC]">
            <p className="text-[10px] font-bold uppercase text-[#667085]">Last Service</p>
            <p className="text-[12px] font-bold text-[#101828]">
              {lastService ? lastService.date : '—'}
            </p>
          </div>
          <div>
            <p className="text-[10px] font-bold uppercase text-[#667085]">Next Due</p>
            <p className="text-[12px] font-bold text-[#027A48]">{nextDue || '—'}</p>
          </div>
        </div>

        {/* Type Filter Chips */}
        {maintenance.length > 0 && (
          <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
            {['All', 'Oil Change', 'Tyres', 'General Service', 'Brakes'].map((type) => (
              <button
                key={type}
                onClick={() => setTypeFilter(type)}
                className={`shrink-0 rounded-full px-3 py-1 text-[12px] font-bold ${
                  typeFilter === type
                    ? 'bg-[#FFBA08] text-[#1A1A1A]'
                    : 'border border-[#E4E7EC] bg-white text-[#475467]'
                }`}
              >
                {type}
              </button>
            ))}
          </div>
        )}

        {/* List or Empty */}
        {filtered.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#D0D5DD] bg-white p-8 text-center">
            <Wrench className="mx-auto mb-2 h-8 w-8 text-[#667085]" />
            <p className="text-[14px] font-bold text-[#101828]">No maintenance records yet</p>
            <p className="mt-1 text-[12px] text-[#667085]">
              Track your service history and get timely reminders.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((m) => (
              <div
                key={m.id}
                className="relative rounded-2xl border border-[#E4E7EC] bg-white p-4 shadow-sm"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2">
                    <Pill variant="shared">{m.type}</Pill>
                    <span className="text-[12px] text-[#667085]">{m.date}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[15px] font-black text-[#101828]">
                      ₹{m.cost.toLocaleString('en-IN')}
                    </span>
                    <button
                      onClick={() => setMenuId(menuId === m.id ? null : m.id)}
                      className="rounded-full p-1 text-[#667085] hover:bg-[#F4F6F9]"
                    >
                      <MoreVertical className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <p className="mt-2 text-[13px] font-medium text-[#475467]">{m.description}</p>
                <p className="mt-2 text-[11px] text-[#667085]">
                  {m.provider} · {m.odometer.toLocaleString('en-IN')} km
                  {m.nextServiceDate ? ` · Next: ${m.nextServiceDate}` : ''}
                </p>

                {menuId === m.id && (
                  <div className="absolute right-4 top-10 z-20 w-32 rounded-xl border border-[#E4E7EC] bg-white py-1 shadow-lg">
                    <button
                      onClick={() => {
                        setMenuId(null);
                        navigate(`/vehicle/maintenance/edit/${m.id}`);
                      }}
                      className="block w-full px-3 py-2 text-left text-[12px] font-bold text-[#101828] hover:bg-[#F4F6F9]"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => {
                        setMenuId(null);
                        setConfirmDeleteId(m.id);
                      }}
                      className="block w-full px-3 py-2 text-left text-[12px] font-bold text-[#D92D20] hover:bg-[#FEF3F2]"
                    >
                      Delete
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Sticky Bottom CTA */}
      <div className="sticky bottom-0 border-t border-[#E4E7EC] bg-white p-4">
        <button
          onClick={() => navigate('/vehicle/maintenance/add')}
          className="h-12 w-full rounded-xl bg-[#FFBA08] text-[14px] font-bold text-[#1A1A1A]"
        >
          + {t('addMaintenanceRecord')}
        </button>
      </div>

      <BottomSheet
        open={Boolean(confirmDeleteId)}
        onClose={() => setConfirmDeleteId(null)}
        title="Delete record?"
      >
        <p className="mb-4 text-[13px] text-[#475467]">
          This maintenance record will be permanently removed.
        </p>
        <div className="flex gap-3">
          <button
            onClick={() => setConfirmDeleteId(null)}
            className="h-12 flex-1 rounded-xl border border-[#E4E7EC] font-bold text-[#475467]"
          >
            Cancel
          </button>
          <button
            onClick={() => {
              if (confirmDeleteId) deleteMaintenance(confirmDeleteId);
              setConfirmDeleteId(null);
            }}
            className="h-12 flex-1 rounded-xl bg-[#D92D20] font-bold text-white"
          >
            Delete
          </button>
        </div>
      </BottomSheet>
    </div>
  );
};
