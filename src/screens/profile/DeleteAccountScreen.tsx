import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertTriangle } from 'lucide-react';
import { useDemoStore } from '../../store/useDemoStore';
import { PageHeader } from '../../components/PageHeader';
import { BottomSheet } from '../../components/BottomSheet';

export const DeleteAccountScreen: React.FC = () => {
  const navigate = useNavigate();
  const { activeTrip, trips, actionNeeded, deleteAccount } = useDemoStore();

  const [confirmed, setConfirmed] = useState(false);
  const [confirmSheet, setConfirmSheet] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const hasBookedTrips =
    Boolean(activeTrip) ||
    trips.some((t) => t.status !== 'cancelled' && t.bookedKg > 0);
  const hasPendingPayment = actionNeeded.some((a) => a.type === 'payment');
  const blocked = hasBookedTrips || hasPendingPayment;

  const handleDelete = () => {
    setConfirmSheet(false);
    setDeleting(true);
    setTimeout(() => {
      deleteAccount();
      setDeleting(false);
      navigate('/login');
    }, 600);
  };

  return (
    <div className="flex min-h-full flex-col bg-[#F4F6F9] animate-slide-in-right">
      <PageHeader title="Delete Account" />

      <div className="flex-1 space-y-4 p-4 pb-24">
        <div className="flex items-start gap-3 rounded-2xl border border-[#FECDCA] bg-[#FEF3F2] p-4">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#D92D20]" />
          <p className="text-[13px] font-bold text-[#D92D20]">
            Deleting your account is permanent. You will lose access to your profile and trips.
          </p>
        </div>

        <div className="rounded-2xl border border-[#E4E7EC] bg-white p-4 shadow-sm">
          <h2 className="mb-2 text-[14px] font-bold text-[#101828]">What will be deleted</h2>
          <ul className="list-disc space-y-1 pl-4 text-[13px] text-[#475467]">
            <li>Your name, mobile number, email and address</li>
            <li>Profile photo, RC book and vehicle photos</li>
            <li>Bank account, UPI ID and QR code</li>
            <li>Routes and notifications you added</li>
          </ul>
        </div>

        <div className="rounded-2xl border border-[#E4E7EC] bg-white p-4 shadow-sm">
          <h2 className="mb-2 text-[14px] font-bold text-[#101828]">What we keep</h2>
          <p className="text-[13px] leading-relaxed text-[#475467]">
            Completed trip and payment records are kept without your personal details, as required for tax (GST) and legal purposes, and because they are also part of the other party's history.
          </p>
        </div>

        {blocked ? (
          <div className="rounded-2xl border border-[#FECDCA] bg-[#FEF3F2] p-4">
            <p className="text-[14px] font-bold text-[#D92D20]">
              You can't delete your account yet
            </p>
            <ul className="mt-2 list-disc space-y-1 pl-4 text-[12px] text-[#D92D20]">
              {hasBookedTrips && (
                <li>
                  You have trips that are running or have booked shipments. Please complete them first.
                </li>
              )}
              {hasPendingPayment && (
                <li>
                  You have delivered trips with pending payment. Please complete or confirm the payment first.
                </li>
              )}
            </ul>
          </div>
        ) : (
          <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-[#E4E7EC] bg-white p-4 shadow-sm">
            <input
              type="checkbox"
              checked={confirmed}
              onChange={(e) => setConfirmed(e.target.checked)}
              className="mt-0.5 h-5 w-5 accent-[#D92D20]"
            />
            <span className="text-[13px] font-semibold text-[#101828]">
              I understand that my account will be permanently deleted.
            </span>
          </label>
        )}
      </div>

      <div className="sticky bottom-0 border-t border-[#E4E7EC] bg-white p-4">
        <button
          disabled={blocked || !confirmed || deleting}
          onClick={() => setConfirmSheet(true)}
          className={`h-12 w-full rounded-xl text-[14px] font-bold ${
            !blocked && confirmed && !deleting
              ? 'bg-[#D92D20] text-white'
              : 'cursor-not-allowed bg-gray-200 text-gray-400'
          }`}
        >
          {deleting ? 'Deleting your account...' : 'Delete My Account'}
        </button>
      </div>

      <BottomSheet
        open={confirmSheet}
        onClose={() => setConfirmSheet(false)}
        title="Delete account?"
      >
        <p className="mb-4 text-[13px] text-[#475467]">
          This is permanent and cannot be undone. You will be logged out immediately.
        </p>
        <div className="flex gap-3">
          <button
            onClick={() => setConfirmSheet(false)}
            className="h-12 flex-1 rounded-xl border border-[#E4E7EC] font-bold text-[#475467]"
          >
            Cancel
          </button>
          <button
            onClick={handleDelete}
            className="h-12 flex-1 rounded-xl bg-[#D92D20] font-bold text-white"
          >
            Delete
          </button>
        </div>
      </BottomSheet>
    </div>
  );
};
