import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Home, Truck, Gift, User, SlidersHorizontal, RotateCcw, X } from 'lucide-react';
import { useDemoStore } from '../store/useDemoStore';
import { useT } from '../i18n/translations';

interface PhoneShellProps {
  children: React.ReactNode;
}

export const PhoneShell: React.FC<PhoneShellProps> = ({ children }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const t = useT();
  const toast = useDemoStore((s) => s.toast);
  const lang = useDemoStore((s) => s.driver.language);
  const setLanguage = useDemoStore((s) => s.setLanguage);
  const resetDemo = useDemoStore((s) => s.resetDemo);
  const jumpHomeState = useDemoStore((s) => s.jumpHomeState);
  const jumpVehicleState = useDemoStore((s) => s.jumpVehicleState);
  const jumpMaintenanceState = useDemoStore((s) => s.jumpMaintenanceState);
  const jumpCargoState = useDemoStore((s) => s.jumpCargoState);

  const [demoOpen, setDemoOpen] = useState(false);

  const isPresent = new URLSearchParams(window.location.search).get('present') === '1';

  const tabs = [
    { path: '/', label: t('navHome'), icon: Home },
    { path: '/vehicle', label: t('navVehicle'), icon: Truck },
    { path: '/loyalty', label: t('navLoyalty'), icon: Gift },
    { path: '/profile', label: t('navProfile'), icon: User },
  ];

  const isTabActive = (path: string) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  const showBottomBar = tabs.some((tab) => tab.path === location.pathname);

  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-[#E5E7EB] sm:p-4">
      {/* 390 x 844 Phone Frame on desktop, full screen on <=480px */}
      <div className="relative flex h-screen w-full flex-col overflow-hidden bg-[#F4F6F9] sm:h-[844px] sm:w-[390px] sm:rounded-[36px] sm:border-[6px] sm:border-[#1F2937] sm:shadow-2xl">
        {/* Main scrollable area */}
        <div className="no-scrollbar relative flex-1 overflow-y-auto overflow-x-hidden">
          {children}
        </div>

        {/* Toast */}
        {toast && (
          <div className="pointer-events-none absolute bottom-20 left-4 right-4 z-50 flex justify-center">
            <div className="rounded-xl bg-[#101828] px-4 py-2.5 text-center text-[13px] font-semibold text-white shadow-lg">
              {toast}
            </div>
          </div>
        )}

        {/* Fixed Bottom Tab Bar */}
        {showBottomBar && (
          <nav className="z-30 flex h-16 shrink-0 items-center justify-around border-t border-[#E4E7EC] bg-white px-2">
            {tabs.map((tab) => {
              const active = isTabActive(tab.path);
              const Icon = tab.icon;
              return (
                <button
                  key={tab.path}
                  onClick={() => navigate(tab.path)}
                  className="relative flex h-full flex-1 flex-col items-center justify-center gap-1 focus:outline-none"
                >
                  {active && (
                    <span className="absolute top-0 h-[3px] w-10 rounded-b-full bg-[#0A2472]" />
                  )}
                  <Icon
                    className={`h-5 w-5 ${
                      active ? 'text-[#0A2472]' : 'text-[#667085]'
                    }`}
                  />
                  <span
                    className={`text-[11px] leading-tight ${
                      active ? 'font-bold text-[#0A2472]' : 'font-medium text-[#667085]'
                    }`}
                  >
                    {tab.label}
                  </span>
                </button>
              );
            })}
          </nav>
        )}
      </div>

      {/* Floating Demo Chip (outside phone frame, hidden when ?present=1) */}
      {!isPresent && (
        <div className="fixed bottom-4 right-4 z-50">
          {!demoOpen ? (
            <button
              onClick={() => setDemoOpen(true)}
              className="flex items-center gap-2 rounded-full bg-[#0A2472] px-4 py-2.5 text-[13px] font-bold text-white shadow-lg hover:bg-[#081d5c]"
            >
              <SlidersHorizontal className="h-4 w-4 text-[#FFBA08]" />
              Demo
            </button>
          ) : (
            <div className="w-72 rounded-2xl border border-[#E4E7EC] bg-white p-4 shadow-2xl">
              <div className="mb-3 flex items-center justify-between">
                <span className="text-[14px] font-bold text-[#0A2472]">Demo Controls</span>
                <button
                  onClick={() => setDemoOpen(false)}
                  className="rounded-full p-1 text-[#667085] hover:bg-[#F4F6F9]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Language & Reset */}
              <div className="mb-3 flex gap-2">
                <button
                  onClick={() => setLanguage(lang === 'en' ? 'ta' : 'en')}
                  className="flex-1 rounded-lg border border-[#E4E7EC] bg-[#F4F6F9] px-2.5 py-1.5 text-[12px] font-bold text-[#101828]"
                >
                  Lang: {lang === 'en' ? 'English' : 'தமிழ்'}
                </button>
                <button
                  onClick={() => {
                    resetDemo();
                    navigate('/');
                  }}
                  className="flex items-center gap-1 rounded-lg bg-[#FEF3F2] px-2.5 py-1.5 text-[12px] font-bold text-[#D92D20]"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset
                </button>
              </div>

              {/* Simulated customer reaction to a sent quote */}
              {/* Jump to Home states */}
              <div className="mb-2">
                <p className="mb-1 text-[11px] font-bold uppercase text-[#667085]">Home States</p>
                <div className="flex flex-wrap gap-1.5">
                  {(
                    [
                      ['offline', 'Offline'],
                      ['online_waiting', 'Online Wait'],
                      ['online_requests', 'Requests'],
                      ['paused', 'Paused'],
                      ['active_trip', 'Active Trip'],
                      ['location_off', 'Loc Off'],
                      ['loading', 'Loading'],
                    ] as const
                  ).map(([key, label]) => (
                    <button
                      key={key}
                      onClick={() => {
                        jumpHomeState(key);
                        navigate('/');
                      }}
                      className="rounded-md border border-[#E4E7EC] bg-white px-2 py-1 text-[11px] font-semibold text-[#475467] hover:bg-[#FFBA08] hover:text-[#1A1A1A]"
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Jump to Vehicle states */}
              <div className="mb-2">
                <p className="mb-1 text-[11px] font-bold uppercase text-[#667085]">Vehicle States</p>
                <div className="flex flex-wrap gap-1.5">
                  {(
                    [
                      ['none', 'No Vehicle'],
                      ['verified', 'Verified'],
                      ['pending', 'Pending'],
                      ['rejected', 'Rejected'],
                      ['expiring', 'Doc Expiring'],
                    ] as const
                  ).map(([key, label]) => (
                    <button
                      key={key}
                      onClick={() => {
                        jumpVehicleState(key);
                        navigate('/vehicle');
                      }}
                      className="rounded-md border border-[#E4E7EC] bg-white px-2 py-1 text-[11px] font-semibold text-[#475467] hover:bg-[#FFBA08] hover:text-[#1A1A1A]"
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Jump to Maintenance states */}
              <div className="mb-2">
                <p className="mb-1 text-[11px] font-bold uppercase text-[#667085]">Maintenance</p>
                <div className="flex gap-1.5">
                  <button
                    onClick={() => {
                      jumpMaintenanceState('empty');
                      navigate('/vehicle/maintenance');
                    }}
                    className="rounded-md border border-[#E4E7EC] bg-white px-2 py-1 text-[11px] font-semibold text-[#475467] hover:bg-[#FFBA08]"
                  >
                    Empty
                  </button>
                  <button
                    onClick={() => {
                      jumpMaintenanceState('populated');
                      navigate('/vehicle/maintenance');
                    }}
                    className="rounded-md border border-[#E4E7EC] bg-white px-2 py-1 text-[11px] font-semibold text-[#475467] hover:bg-[#FFBA08]"
                  >
                    Populated
                  </button>
                </div>
              </div>

              {/* Jump to Cargo Settings states */}
              <div>
                <p className="mb-1 text-[11px] font-bold uppercase text-[#667085]">Cargo Settings</p>
                <div className="flex gap-1.5">
                  <button
                    onClick={() => {
                      jumpCargoState('not_set_up');
                      navigate('/profile/cargo-settings');
                    }}
                    className="rounded-md border border-[#E4E7EC] bg-white px-2 py-1 text-[11px] font-semibold text-[#475467] hover:bg-[#FFBA08]"
                  >
                    Not set up
                  </button>
                  <button
                    onClick={() => {
                      jumpCargoState('set_up');
                      navigate('/profile/cargo-settings');
                    }}
                    className="rounded-md border border-[#E4E7EC] bg-white px-2 py-1 text-[11px] font-semibold text-[#475467] hover:bg-[#FFBA08]"
                  >
                    Set up
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
