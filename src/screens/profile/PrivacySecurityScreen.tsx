import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, Smartphone, FileText, Trash2, AlertTriangle } from 'lucide-react';
import { useDemoStore } from '../../store/useDemoStore';
import { TERMS_SECTIONS } from '../../config/app';
import { formatRelativeTime } from '../../utils/format';
import { PageHeader } from '../../components/PageHeader';
import { Pill } from '../../components/Pill';
import { Toggle } from '../../components/Toggle';
import { BottomSheet } from '../../components/BottomSheet';

export const PrivacySecurityScreen: React.FC = () => {
  const navigate = useNavigate();
  const {
    driver,
    devices,
    privacy,
    logoutDevice,
    logoutAllDevices,
    toggleMetaSharing,
    showToast,
  } = useDemoStore();

  const [logoutDevId, setLogoutDevId] = useState<string | null>(null);
  const [logoutAllSheet, setLogoutAllSheet] = useState(false);
  const [termsOpen, setTermsOpen] = useState(false);

  const otherDevices = devices.filter((d) => !d.isThisDevice);
  const targetDevice = devices.find((d) => d.id === logoutDevId);

  if (termsOpen) {
    return (
      <div className="flex min-h-full flex-col bg-[#F4F6F9] animate-slide-in-right">
        <PageHeader title="Terms of Service" onBack={() => setTermsOpen(false)} />
        <div className="flex-1 space-y-4 p-4 pb-10">
          <div className="rounded-2xl border border-[#E4E7EC] bg-white p-4 shadow-sm">
            <h2 className="text-[16px] font-bold text-[#101828]">
              Fleet Owner Terms of Service - 2026
            </h2>
            <p className="mt-1 text-[12px] text-[#667085]">
              Accepted on 02 Jan 2026 · Version 1.0
            </p>
            <div className="mt-4 space-y-4">
              {TERMS_SECTIONS.map((s) => (
                <div key={s.heading}>
                  <h3 className="text-[14px] font-bold text-[#0A2472]">{s.heading}</h3>
                  <p className="mt-1 text-[13px] leading-relaxed text-[#475467]">{s.body}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-full flex-col bg-[#F4F6F9] animate-slide-in-right">
      <PageHeader title="Privacy & Security" />

      <div className="flex-1 space-y-4 p-4 pb-10">
        {/* Hero */}
        <div className="flex items-center gap-3 rounded-2xl border border-[#ABEFC6] bg-[#ECFDF3] p-4">
          <ShieldCheck className="h-6 w-6 shrink-0 text-[#027A48]" />
          <div>
            <p className="text-[14px] font-bold text-[#027A48]">Your account is protected</p>
            <p className="text-[12px] text-[#027A48]">
              Signed in with OTP verification on {driver.phone}
            </p>
          </div>
        </div>

        {/* Logged-in Devices */}
        <div>
          <p className="mb-1 px-1 text-[12px] font-bold uppercase tracking-wider text-[#667085]">
            LOGGED-IN DEVICES
          </p>
          <p className="mb-2 px-1 text-[12px] text-[#667085]">
            These devices are signed in to your account. Log out any device you don't recognise.
          </p>
          <div className="divide-y divide-[#E4E7EC] rounded-2xl border border-[#E4E7EC] bg-white shadow-sm">
            {devices.map((d) => (
              <div key={d.id} className="flex items-center justify-between p-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F4F6F9] text-[#0A2472]">
                    <Smartphone className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-[14px] font-bold text-[#101828]">{d.name}</p>
                    <p className="text-[12px] text-[#667085]">
                      {d.isThisDevice
                        ? 'Last active now'
                        : `Last active ${formatRelativeTime(d.lastActiveAt)}`}
                    </p>
                  </div>
                </div>
                {!d.isThisDevice && (
                  <button
                    onClick={() => setLogoutDevId(d.id)}
                    className="rounded-lg border border-[#FECDCA] bg-[#FEF3F2] px-3 py-1.5 text-[12px] font-bold text-[#D92D20]"
                  >
                    Log out
                  </button>
                )}
              </div>
            ))}
            {otherDevices.length === 0 ? (
              <p className="p-3 text-center text-[12px] text-[#667085]">
                No other devices are signed in.
              </p>
            ) : (
              <div className="p-3">
                <button
                  onClick={() => setLogoutAllSheet(true)}
                  className="h-11 w-full rounded-xl border border-[#FECDCA] bg-[#FEF3F2] text-[13px] font-bold text-[#D92D20]"
                >
                  Log out of all devices
                </button>
              </div>
            )}
          </div>
        </div>

        {/* App Permissions */}
        <div>
          <p className="mb-1 px-1 text-[12px] font-bold uppercase tracking-wider text-[#667085]">
            APP PERMISSIONS
          </p>
          <p className="mb-2 px-1 text-[12px] text-[#667085]">
            Control what Velaan Cargo can access on this phone.
          </p>
          <div className="divide-y divide-[#E4E7EC] rounded-2xl border border-[#E4E7EC] bg-white shadow-sm">
            {[
              ['Location', 'Pickup and drop points, live trip tracking', true],
              ['Camera', 'Delivery photos and document uploads', true],
              ['Notifications', 'Trip updates, quotes and payment alerts', true],
            ].map(([title, desc, allowed]) => (
              <div key={String(title)} className="flex items-center justify-between gap-3 p-4">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-[14px] font-bold text-[#101828]">{title}</span>
                    <Pill variant={allowed ? 'verified' : 'error'}>
                      {allowed ? 'Allowed' : 'Not allowed'}
                    </Pill>
                  </div>
                  <p className="mt-0.5 text-[12px] text-[#667085]">{desc}</p>
                </div>
                <button
                  onClick={() => showToast('Open your phone settings to change this')}
                  className="text-[12px] font-bold text-[#0A2472]"
                >
                  Manage
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Legal & Policies */}
        <div>
          <p className="mb-2 px-1 text-[12px] font-bold uppercase tracking-wider text-[#667085]">
            LEGAL & POLICIES
          </p>
          <button
            onClick={() => setTermsOpen(true)}
            className="flex w-full items-center gap-3 rounded-2xl border border-[#E4E7EC] bg-white p-4 text-left shadow-sm"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F4F6F9] text-[#0A2472]">
              <FileText className="h-4 w-4" />
            </div>
            <div>
              <p className="text-[14px] font-bold text-[#101828]">
                Fleet Owner Terms of Service - 2026
              </p>
              <p className="text-[12px] text-[#667085]">Accepted on 02 Jan 2026 · Version 1.0</p>
            </div>
          </button>
        </div>

        {/* Your Data */}
        <div>
          <p className="mb-2 px-1 text-[12px] font-bold uppercase tracking-wider text-[#667085]">
            YOUR DATA
          </p>
          <button
            onClick={() => navigate('/profile/delete-account')}
            className="flex w-full items-center gap-3 rounded-2xl border border-[#E4E7EC] bg-white p-4 text-left shadow-sm"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FEF3F2] text-[#D92D20]">
              <Trash2 className="h-4 w-4" />
            </div>
            <div>
              <p className="text-[14px] font-bold text-[#D92D20]">Delete account</p>
              <p className="text-[12px] text-[#667085]">
                Permanently delete your account and personal data
              </p>
            </div>
          </button>
        </div>

        {/* Advertising & Analytics */}
        <div>
          <p className="mb-1 px-1 text-[12px] font-bold uppercase tracking-wider text-[#667085]">
            ADVERTISING & ANALYTICS
          </p>
          <p className="mb-2 px-1 text-[12px] text-[#667085]">
            Control third-party advertising and analytics data sharing.
          </p>
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-[#E4E7EC] bg-white p-4 shadow-sm">
            <div>
              <p className="text-[14px] font-bold text-[#101828]">
                Share usage data with Meta (Facebook)
              </p>
              <p className="mt-0.5 text-[12px] text-[#667085]">
                Helps us measure app installs and improve relevant offers.
              </p>
            </div>
            <Toggle
              checked={privacy.metaSharing}
              onChange={() => toggleMetaSharing(!privacy.metaSharing)}
            />
          </div>
        </div>

        {/* Stay Safe */}
        <div className="rounded-2xl border border-[#FDE68A] bg-[#FFFBEB] p-4">
          <div className="mb-2 flex items-center gap-2 text-[#B45309]">
            <AlertTriangle className="h-4 w-4" />
            <span className="text-[14px] font-bold">Stay safe</span>
          </div>
          <ul className="list-disc space-y-1 pl-4 text-[12px] text-[#B45309]">
            <li>Never share your OTP with anyone. Velaan Cargo staff will never ask for it.</li>
            <li>Make payments only through the app or to the details shown on your trip.</li>
            <li>Noticed something suspicious? Contact us from Help & Support.</li>
          </ul>
        </div>
      </div>

      <BottomSheet
        open={Boolean(logoutDevId)}
        onClose={() => setLogoutDevId(null)}
        title="Log out this device?"
      >
        <p className="mb-4 text-[13px] text-[#475467]">
          {targetDevice?.name} will be logged out and will need an OTP to sign in again.
        </p>
        <div className="flex gap-3">
          <button
            onClick={() => setLogoutDevId(null)}
            className="h-12 flex-1 rounded-xl border border-[#E4E7EC] font-bold text-[#475467]"
          >
            Cancel
          </button>
          <button
            onClick={() => {
              if (logoutDevId) logoutDevice(logoutDevId);
              setLogoutDevId(null);
            }}
            className="h-12 flex-1 rounded-xl bg-[#D92D20] font-bold text-white"
          >
            Log out
          </button>
        </div>
      </BottomSheet>

      <BottomSheet
        open={logoutAllSheet}
        onClose={() => setLogoutAllSheet(false)}
        title="Log out everywhere?"
      >
        <p className="mb-4 text-[13px] text-[#475467]">
          All other devices will be signed out immediately.
        </p>
        <div className="flex gap-3">
          <button
            onClick={() => setLogoutAllSheet(false)}
            className="h-12 flex-1 rounded-xl border border-[#E4E7EC] font-bold text-[#475467]"
          >
            Cancel
          </button>
          <button
            onClick={() => {
              logoutAllDevices();
              setLogoutAllSheet(false);
            }}
            className="h-12 flex-1 rounded-xl bg-[#D92D20] font-bold text-white"
          >
            Log out all
          </button>
        </div>
      </BottomSheet>
    </div>
  );
};
