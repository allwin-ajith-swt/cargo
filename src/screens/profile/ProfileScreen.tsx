import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Truck,
  Sliders,
  MapPin,
  Calendar,
  Bell,
  HelpCircle,
  Settings,
  Gift,
  Shield,
  Trash2,
  LogOut,
} from 'lucide-react';
import { useDemoStore } from '../../store/useDemoStore';
import { useT } from '../../i18n/translations';
import { SectionCard } from '../../components/SectionCard';
import { SettingsRow } from '../../components/SettingsRow';
import { BottomSheet } from '../../components/BottomSheet';

export const ProfileScreen: React.FC = () => {
  const navigate = useNavigate();
  const t = useT();
  const { driver, vehicle, pricing, notifications, logout } = useDemoStore();
  const [logoutSheet, setLogoutSheet] = useState(false);

  const unreadCount = notifications.filter((n) => n.unread).length;
  const fixedHireMissing =
    pricing.fixedHire.basePrice === null || pricing.fixedHire.extraPerKm === null;

  return (
    <div className="min-h-full bg-[#F4F6F9] pb-10">
      {/* Navy curved header */}
      <div className="rounded-b-[24px] bg-[#0A2472] px-4 pb-12 pt-5 text-white">
        <h1 className="text-[19px] font-bold">{t('profileTitle')}</h1>
      </div>

      <div className="-mt-8 space-y-4 px-4">
        {/* Profile Card */}
        <div className="flex items-center justify-between rounded-2xl border border-[#E4E7EC] bg-white p-4 shadow-sm">
          <div className="flex items-center gap-3.5">
            <img
              src={driver.avatar}
              alt={driver.name}
              className="h-[70px] w-[70px] rounded-full border-2 border-[#FFBA08] object-cover"
            />
            <div>
              <h2 className="text-[18px] font-bold text-[#101828]">{driver.name}</h2>
              <p className="text-[13px] font-medium text-[#475467]">{driver.phone}</p>
              <button
                onClick={() => navigate('/profile/edit')}
                className="mt-1 text-[13px] font-semibold text-[#0A2472]"
              >
                Edit profile
              </button>
            </div>
          </div>
        </div>

        {/* MY ACCOUNT */}
        <SectionCard label="MY ACCOUNT">
          <SettingsRow
            icon={<Truck className="h-4 w-4" />}
            title={t('myVehicleTitle')}
            subtitle={
              vehicle
                ? `${vehicle.plate} · ${
                    vehicle.verification === 'verified'
                      ? 'Verified'
                      : vehicle.verification === 'pending'
                        ? 'Verification Pending'
                        : 'Action Needed'
                  }`
                : 'Add your vehicle'
            }
            onClick={() => navigate('/vehicle')}
          />
          <SettingsRow
            icon={<Sliders className="h-4 w-4" />}
            title={t('cargoSettings')}
            subtitle="Set your rates for Fixed Hire and Shared Hire"
            showDot={fixedHireMissing}
            onClick={() => navigate('/profile/cargo-settings')}
          />
        </SectionCard>

        {/* OPERATIONS */}
        <SectionCard label="OPERATIONS">
          <SettingsRow
            icon={<MapPin className="h-4 w-4" />}
            title="Route Management"
            subtitle="Manage your saved Shared Hire routes"
            onClick={() => navigate('/trips?tab=routes')}
          />
          <SettingsRow
            icon={<Calendar className="h-4 w-4" />}
            title={t('tripHistory')}
            subtitle="View completed trips and invoices"
            onClick={() => navigate('/profile/trip-history')}
          />
        </SectionCard>

        {/* SUPPORT */}
        <SectionCard label="SUPPORT">
          <SettingsRow
            icon={<Bell className="h-4 w-4" />}
            title={t('notifications')}
            right={
              unreadCount > 0 ? (
                <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#D92D20] px-1.5 text-[11px] font-bold text-white">
                  {unreadCount}
                </span>
              ) : null
            }
            onClick={() => navigate('/notifications')}
          />
          <SettingsRow
            icon={<HelpCircle className="h-4 w-4" />}
            title={t('helpAndSupport')}
            onClick={() => navigate('/profile/help')}
          />
        </SectionCard>

        {/* SETTINGS */}
        <SectionCard label="SETTINGS">
          <SettingsRow
            icon={<Settings className="h-4 w-4" />}
            title="Settings"
            subtitle="Payment details and app language"
            onClick={() => navigate('/profile/settings')}
          />
          <SettingsRow
            icon={<Gift className="h-4 w-4" />}
            title="Referral Earn"
            subtitle="Invite friends and earn bonus points"
            onClick={() => navigate('/profile/referral')}
          />
          <SettingsRow
            icon={<Shield className="h-4 w-4" />}
            title="Privacy & Security"
            onClick={() => navigate('/profile/privacy')}
          />
          <SettingsRow
            icon={<Trash2 className="h-4 w-4" />}
            title="Delete Account"
            destructive
            onClick={() => navigate('/profile/delete-account')}
          />
          <SettingsRow
            icon={<LogOut className="h-4 w-4" />}
            title="Logout"
            destructive
            onClick={() => setLogoutSheet(true)}
          />
        </SectionCard>
      </div>

      <BottomSheet
        open={logoutSheet}
        onClose={() => setLogoutSheet(false)}
        title="Logout"
      >
        <p className="mb-4 text-[13px] text-[#475467]">
          Are you sure you want to logout?
        </p>
        <div className="flex gap-3">
          <button
            onClick={() => setLogoutSheet(false)}
            className="h-12 flex-1 rounded-xl border border-[#E4E7EC] font-bold text-[#475467]"
          >
            Cancel
          </button>
          <button
            onClick={() => {
              setLogoutSheet(false);
              logout();
              navigate('/login');
            }}
            className="h-12 flex-1 rounded-xl bg-[#D92D20] font-bold text-white"
          >
            Logout
          </button>
        </div>
      </BottomSheet>
    </div>
  );
};
