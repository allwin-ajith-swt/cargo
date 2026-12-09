import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CreditCard, Globe, Check, ChevronDown, ChevronUp } from 'lucide-react';
import { useDemoStore } from '../../store/useDemoStore';
import { useT } from '../../i18n/translations';
import { PageHeader } from '../../components/PageHeader';
import { SectionCard } from '../../components/SectionCard';
import { SettingsRow } from '../../components/SettingsRow';

export const SettingsScreen: React.FC = () => {
  const navigate = useNavigate();
  const t = useT();
  const { driver, setLanguage, showToast } = useDemoStore();
  const [langExpanded, setLangExpanded] = useState(false);

  const currentLangLabel = driver.language === 'en' ? 'English (EN)' : 'தமிழ் (TA)';

  return (
    <div className="flex min-h-full flex-col bg-[#F4F6F9] animate-slide-in-right">
      <PageHeader title={t('appSettings')} />

      <div className="flex-1 space-y-4 p-4">
        <SectionCard>
          <SettingsRow
            icon={<CreditCard className="h-4 w-4" />}
            title="Payment Details"
            subtitle="Update your UPI ID and QR code for receiving payments"
            onClick={() => navigate('/profile/settings/payment')}
          />
        </SectionCard>

        <div className="overflow-hidden rounded-2xl border border-[#E4E7EC] bg-white shadow-sm">
          <button
            type="button"
            onClick={() => setLangExpanded(!langExpanded)}
            className="flex min-h-[56px] w-full items-center justify-between gap-3 px-4 py-3 text-left"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F4F6F9] text-[#0A2472]">
                <Globe className="h-4 w-4" />
              </div>
              <div>
                <p className="text-[14px] font-semibold text-[#101828]">{t('language')}</p>
                <p className="text-[12px] text-[#667085]">{currentLangLabel}</p>
              </div>
            </div>
            {langExpanded ? (
              <ChevronUp className="h-4 w-4 text-[#667085]" />
            ) : (
              <ChevronDown className="h-4 w-4 text-[#667085]" />
            )}
          </button>

          {langExpanded && (
            <div className="border-t border-[#E4E7EC] bg-[#F9FAFB] px-4 py-3">
              <p className="mb-2 text-[12px] font-semibold text-[#475467]">
                Choose your preferred app language
              </p>
              <div className="space-y-1.5">
                {(
                  [
                    ['en', 'English'],
                    ['ta', 'தமிழ்'],
                  ] as const
                ).map(([code, label]) => (
                  <button
                    key={code}
                    onClick={() => {
                      setLanguage(code);
                      showToast('Language updated successfully');
                    }}
                    className="flex h-11 w-full items-center justify-between rounded-xl border border-[#E4E7EC] bg-white px-3 text-[14px] font-semibold text-[#101828]"
                  >
                    <span>{label}</span>
                    {driver.language === code && (
                      <Check className="h-4 w-4 text-[#0A2472]" />
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
