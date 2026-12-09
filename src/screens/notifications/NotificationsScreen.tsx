import React, { useEffect } from 'react';
import { Bell, CreditCard, Truck, Info } from 'lucide-react';
import { useDemoStore } from '../../store/useDemoStore';
import { useT } from '../../i18n/translations';
import { formatRelativeTime } from '../../utils/format';
import { PageHeader } from '../../components/PageHeader';

export const NotificationsScreen: React.FC = () => {
  const t = useT();
  const { notifications, markNotificationsRead } = useDemoStore();

  useEffect(() => {
    markNotificationsRead();
  }, [markNotificationsRead]);

  const iconFor = (type: string) => {
    if (type === 'payment') return <CreditCard className="h-4 w-4 text-[#027A48]" />;
    if (type === 'request') return <Truck className="h-4 w-4 text-[#0A2472]" />;
    return <Info className="h-4 w-4 text-[#175CD3]" />;
  };

  return (
    <div className="flex min-h-full flex-col bg-[#F4F6F9] animate-slide-in-right">
      <PageHeader title={t('notifications')} />

      <div className="flex-1 space-y-2.5 p-4">
        {notifications.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#D0D5DD] bg-white p-8 text-center">
            <Bell className="mx-auto mb-2 h-8 w-8 text-[#667085]" />
            <p className="text-[14px] font-bold text-[#101828]">No notifications yet</p>
          </div>
        ) : (
          notifications.map((n) => (
            <div
              key={n.id}
              className="flex items-start gap-3 rounded-2xl border border-[#E4E7EC] bg-white p-4 shadow-sm"
            >
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F4F6F9]">
                {iconFor(n.type)}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="truncate text-[14px] font-bold text-[#101828]">{n.title}</p>
                  <span className="shrink-0 text-[11px] text-[#667085]">
                    {formatRelativeTime(n.createdAt)}
                  </span>
                </div>
                <p className="mt-0.5 text-[12px] text-[#475467]">{n.body}</p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
