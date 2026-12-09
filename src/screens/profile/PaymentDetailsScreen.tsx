import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Upload, Trash2 } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { useDemoStore } from '../../store/useDemoStore';
import { PageHeader } from '../../components/PageHeader';

export const PaymentDetailsScreen: React.FC = () => {
  const navigate = useNavigate();
  const { driver, savePayment } = useDemoStore();

  const [upiId, setUpiId] = useState(driver.upiId);
  const [upiQr, setUpiQr] = useState(driver.upiQr ?? '');
  const [saving, setSaving] = useState(false);

  const upiValid = /^[\w.\-]+@[\w]+$/.test(upiId.trim());
  const upiUri = `upi://pay?pa=${encodeURIComponent(upiId.trim() || 'john@upi')}&pn=${encodeURIComponent(driver.name)}&cu=INR`;

  const handleQrUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setUpiQr(String(reader.result));
    reader.readAsDataURL(file);
  };

  const handleSave = () => {
    if (!upiValid) return;
    setSaving(true);
    setTimeout(() => {
      savePayment(upiId.trim(), upiQr || undefined);
      setSaving(false);
      navigate(-1);
    }, 350);
  };

  return (
    <div className="flex min-h-full flex-col bg-[#F4F6F9] animate-slide-in-right">
      <PageHeader title="Payment Details" />

      <div className="flex-1 space-y-4 p-4 pb-24">
        <div className="space-y-3 rounded-2xl border border-[#E4E7EC] bg-white p-4 shadow-sm">
          <div>
            <label className="mb-1 block text-[12px] font-bold text-[#475467]">
              UPI ID *
            </label>
            <input
              value={upiId}
              onChange={(e) => setUpiId(e.target.value)}
              placeholder="name@bank"
              className="h-12 w-full rounded-xl border border-[#D0D5DD] px-3 text-[14px] font-semibold focus:border-[#0A2472] focus:outline-none"
            />
            {!upiValid && (
              <p className="mt-1 text-[11px] font-bold text-[#D92D20]">
                Enter a valid UPI ID (example: john@upi)
              </p>
            )}
          </div>

          <div className="pt-2">
            <label className="mb-2 block text-[12px] font-bold text-[#475467]">
              Your QR code
            </label>
            <div className="flex flex-col items-center rounded-2xl border border-[#E4E7EC] bg-[#F4F6F9] p-4">
              {upiQr ? (
                <img
                  src={upiQr}
                  alt="Uploaded UPI QR"
                  className="h-40 w-40 rounded-xl object-contain"
                />
              ) : (
                <div className="rounded-xl bg-white p-3 shadow-sm">
                  <QRCodeSVG value={upiUri} size={144} />
                </div>
              )}
              <p className="mt-3 text-center text-[12px] text-[#475467]">
                Customers scan this to pay you. You can use your bank app's QR or the one we make from your UPI ID.
              </p>

              <div className="mt-3 flex gap-2">
                <label className="flex h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-[#E4E7EC] bg-white px-3 text-[12px] font-bold text-[#0A2472]">
                  <Upload className="h-3.5 w-3.5" />
                  {upiQr ? 'Change QR image' : 'Upload bank QR'}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleQrUpload}
                    className="hidden"
                  />
                </label>
                {upiQr && (
                  <button
                    type="button"
                    onClick={() => setUpiQr('')}
                    className="flex h-10 items-center gap-1 rounded-xl border border-[#FECDCA] bg-[#FEF3F2] px-3 text-[12px] font-bold text-[#D92D20]"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Use auto QR
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="sticky bottom-0 border-t border-[#E4E7EC] bg-white p-4">
        <button
          disabled={!upiValid || saving}
          onClick={handleSave}
          className={`h-12 w-full rounded-xl text-[14px] font-bold ${
            upiValid && !saving
              ? 'bg-[#FFBA08] text-[#1A1A1A]'
              : 'cursor-not-allowed bg-gray-200 text-gray-400'
          }`}
        >
          {saving ? 'Saving...' : 'Save'}
        </button>
      </div>
    </div>
  );
};
