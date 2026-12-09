import React, { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  Camera,
  X,
  Mic,
  PenTool,
  Bell,
  ArrowLeft,
  Loader2,
} from 'lucide-react';
import { useDemoStore } from '../../store/useDemoStore';
import { useT } from '../../i18n/translations';
import { Pill } from '../../components/Pill';
import { BottomSheet } from '../../components/BottomSheet';

export const DeliveryConfirmationScreen: React.FC = () => {
  const navigate = useNavigate();
  const t = useT();
  const { activeTrip, notifications, completeDelivery, showToast } = useDemoStore();

  const unreadNotifs = notifications.filter((n) => n.unread).length;
  const isFixed = (activeTrip?.hire ?? 'fixed') === 'fixed';

  const [distanceCovered, setDistanceCovered] = useState(
    activeTrip?.distanceKm ? String(activeTrip.distanceKm) : '328.7',
  );
  const [extraReason, setExtraReason] = useState('');
  const [voiceLang, setVoiceLang] = useState<'EN' | 'TA'>('EN');
  const [listening, setListening] = useState(false);

  const [photos, setPhotos] = useState<string[]>([]);
  const [signature, setSignature] = useState<string | null>(null);
  const [sigError, setSigError] = useState(false);
  const [notes, setNotes] = useState('');

  const [sigPadOpen, setSigPadOpen] = useState(false);
  const [hasDrawn, setHasDrawn] = useState(false);
  const [confirmSheet, setConfirmSheet] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [successSheet, setSuccessSheet] = useState(false);
  const [leaveSheet, setLeaveSheet] = useState(false);

  const sigRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawingRef = useRef(false);
  const fileRef = useRef<HTMLInputElement>(null);

  if (!activeTrip && !successSheet) {
    return (
      <div className="flex min-h-full flex-col items-center justify-center bg-[#F4F6F9] p-6 text-center">
        <p className="mb-3 text-[15px] font-bold text-[#101828]">No active trip to confirm</p>
        <button
          onClick={() => navigate('/')}
          className="rounded-xl bg-[#FFBA08] px-5 py-2.5 text-[13px] font-bold text-[#1A1A1A]"
        >
          Back to Home
        </button>
      </div>
    );
  }

  const hasUnsaved = photos.length > 0 || Boolean(signature) || notes.trim().length > 0 || extraReason.trim().length > 0;

  const handleBack = () => {
    if (hasUnsaved && !successSheet) {
      setLeaveSheet(true);
    } else {
      navigate(-1);
    }
  };

  const handleVoice = () => {
    if (listening) {
      setListening(false);
      return;
    }
    setListening(true);
    setTimeout(() => {
      setListening(false);
      const sample =
        voiceLang === 'EN'
          ? 'Took bypass road due to highway construction.'
          : 'நெடுஞ்சாலை வேலை காரணமாக மாற்று வழியில் சென்றேன்.';
      setExtraReason((prev) => (prev ? `${prev} ${sample}` : sample));
    }, 1500);
  };

  const handlePhotoAdd = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || photos.length >= 3) return;
    const reader = new FileReader();
    reader.onload = () => setPhotos((prev) => [...prev, String(reader.result)]);
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const startDraw = (x: number, y: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    drawingRef.current = true;
    setHasDrawn(true);
    ctx.strokeStyle = '#101828';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const moveDraw = (x: number, y: number) => {
    if (!drawingRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!ctx) return;
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const endDraw = () => {
    drawingRef.current = false;
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx?.clearRect(0, 0, canvas.width, canvas.height);
    setHasDrawn(false);
  };

  const saveSignature = () => {
    const canvas = canvasRef.current;
    if (!canvas || !hasDrawn) return;
    setSignature(canvas.toDataURL('image/png'));
    setSigError(false);
    setSigPadOpen(false);
  };

  const handleConfirmTap = () => {
    if (!signature) {
      setSigError(true);
      showToast(t('signatureRequired'));
      sigRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    setConfirmSheet(true);
  };

  const handleFinalConfirm = () => {
    setConfirmSheet(false);
    setSubmitting(true);
    setTimeout(() => {
      completeDelivery();
      setSubmitting(false);
      setSuccessSheet(true);
    }, 900);
  };

  if (sigPadOpen) {
    return (
      <div className="flex min-h-full flex-col bg-white">
        <div className="flex items-center justify-between bg-[#0A2472] px-4 py-4 text-white">
          <h1 className="text-[18px] font-bold">{t('receiverSignature')}</h1>
          <button
            onClick={() => setSigPadOpen(false)}
            className="rounded-full p-1 hover:bg-white/10"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex flex-1 flex-col p-4">
          <p className="mb-2 text-[12px] font-semibold text-[#667085]">Sign here</p>
          <div className="relative flex-1 overflow-hidden rounded-2xl border-2 border-dashed border-[#D0D5DD] bg-[#F9FAFB]">
            <canvas
              ref={canvasRef}
              width={350}
              height={460}
              className="h-full w-full touch-none"
              onMouseDown={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                startDraw(e.clientX - rect.left, e.clientY - rect.top);
              }}
              onMouseMove={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                moveDraw(e.clientX - rect.left, e.clientY - rect.top);
              }}
              onMouseUp={endDraw}
              onMouseLeave={endDraw}
              onTouchStart={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                const touch = e.touches[0];
                startDraw(touch.clientX - rect.left, touch.clientY - rect.top);
              }}
              onTouchMove={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                const touch = e.touches[0];
                moveDraw(touch.clientX - rect.left, touch.clientY - rect.top);
              }}
              onTouchEnd={endDraw}
            />
          </div>
        </div>

        <div className="flex gap-3 border-t border-[#E4E7EC] bg-white p-4">
          <button
            onClick={clearCanvas}
            className="h-12 flex-1 rounded-xl border border-[#E4E7EC] font-bold text-[#475467]"
          >
            Clear
          </button>
          <button
            disabled={!hasDrawn}
            onClick={saveSignature}
            className={`h-12 flex-[2] rounded-xl font-bold ${
              hasDrawn
                ? 'bg-[#FFBA08] text-[#1A1A1A]'
                : 'cursor-not-allowed bg-gray-200 text-gray-400'
            }`}
          >
            Done
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="relative flex min-h-full flex-col bg-[#F4F6F9] animate-slide-in-right">
      {/* Header */}
      <div className="flex items-center justify-between bg-[#0A2472] px-4 py-4 text-white">
        <div className="flex items-center gap-3">
          <button onClick={handleBack} className="rounded-full p-1 hover:bg-white/10">
            <ArrowLeft className="h-5 w-5" />
          </button>
          <h1 className="text-[18px] font-bold">{t('deliveryConfirmation')}</h1>
        </div>
        <button
          onClick={() => navigate('/notifications')}
          className="relative flex h-9 w-9 items-center justify-center rounded-full bg-white/10"
        >
          <Bell className="h-4 w-4" />
          {unreadNotifs > 0 && (
            <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-[#D92D20]" />
          )}
        </button>
      </div>

      <div className="flex-1 space-y-3 p-4 pb-24">
        {/* Delivered Banner */}
        <div className="flex items-start gap-3 rounded-2xl border border-[#ABEFC6] border-l-4 border-l-[#12B76A] bg-[#ECFDF3] p-4">
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#027A48]" />
          <div>
            <p className="text-[14px] font-bold text-[#027A48]">Ready to confirm delivery</p>
            <p className="text-[12px] text-[#027A48]">
              {new Date().toLocaleDateString('en-GB', {
                day: '2-digit',
                month: 'short',
                year: 'numeric',
              })}
              ,{' '}
              {new Date().toLocaleTimeString('en-US', {
                hour: '2-digit',
                minute: '2-digit',
              })}
            </p>
          </div>
        </div>

        {/* Trip Summary Card */}
        {activeTrip && (
          <div className="rounded-2xl border border-[#E4E7EC] bg-white p-4 shadow-sm">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-[12px] font-bold text-[#667085]">
                Booking #{activeTrip.requestId.toUpperCase()}
              </span>
              <Pill variant={isFixed ? 'fixed' : 'shared'}>
                {isFixed ? t('fixedHire') : t('sharedHire')}
              </Pill>
            </div>
            <p className="text-[15px] font-bold text-[#101828]">{activeTrip.route}</p>
            <p className="text-[12px] text-[#475467]">
              Customer: {activeTrip.customerName}
            </p>
            <div className="mt-3 flex items-center justify-between border-t border-[#E4E7EC] pt-2.5">
              <span className="text-[13px] font-bold text-[#101828]">Total Price</span>
              <span className="text-[17px] font-black text-[#027A48]">
                ₹{activeTrip.amount.toLocaleString('en-IN')}
              </span>
            </div>
          </div>
        )}

        {/* Distance Covered (Fixed Hire only) */}
        {isFixed && (
          <div className="space-y-3 rounded-2xl border border-[#E4E7EC] bg-white p-4 shadow-sm">
            <div>
              <label className="mb-1 block text-[12px] font-bold text-[#475467]">
                {t('distanceCovered')}
              </label>
              <input
                inputMode="decimal"
                value={distanceCovered}
                onChange={(e) => setDistanceCovered(e.target.value)}
                className="h-12 w-full rounded-xl border border-[#D0D5DD] px-3 text-[14px] font-bold"
              />
              <p className="mt-1 text-[11px] text-[#667085]">
                Enter the actual distance travelled for this trip.
              </p>
            </div>

            <div>
              <div className="mb-1 flex items-center justify-between">
                <label className="text-[12px] font-bold text-[#475467]">
                  {t('extraReason')}
                </label>
                <button
                  type="button"
                  onClick={() => setVoiceLang(voiceLang === 'EN' ? 'TA' : 'EN')}
                  className="rounded-md bg-[#F2F4F7] px-2 py-0.5 text-[10px] font-bold text-[#0A2472]"
                >
                  {voiceLang}
                </button>
              </div>
              <div className="relative">
                <textarea
                  rows={2}
                  value={extraReason}
                  onChange={(e) => setExtraReason(e.target.value)}
                  placeholder="Optional justification..."
                  className="w-full rounded-xl border border-[#D0D5DD] p-3 pr-11 text-[13px]"
                />
                <button
                  type="button"
                  onClick={handleVoice}
                  className={`absolute bottom-2.5 right-2.5 flex h-8 w-8 items-center justify-center rounded-full ${
                    listening
                      ? 'animate-pulse bg-[#FEF3F2] text-[#D92D20]'
                      : 'bg-[#F4F6F9] text-[#667085]'
                  }`}
                  aria-label="Voice input"
                >
                  <Mic className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Delivery Images */}
        <div className="rounded-2xl border border-[#E4E7EC] bg-white p-4 shadow-sm">
          <h2 className="text-[14px] font-bold text-[#101828]">{t('deliveryImages')}</h2>
          <p className="mb-3 text-[11px] text-[#667085]">Up to 3 photos (optional)</p>
          <div className="grid grid-cols-3 gap-2.5">
            {[0, 1, 2].map((idx) => {
              const img = photos[idx];
              if (img) {
                return (
                  <div
                    key={idx}
                    className="relative h-24 overflow-hidden rounded-xl border border-[#E4E7EC]"
                  >
                    <img src={img} alt={`Delivery ${idx + 1}`} className="h-full w-full object-cover" />
                    <button
                      onClick={() => setPhotos((p) => p.filter((_, i) => i !== idx))}
                      className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-black/60 text-white"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                );
              }
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className="flex h-24 flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-[#D0D5DD] bg-[#F9FAFB] text-[#667085]"
                >
                  <Camera className="h-5 w-5" />
                  <span className="text-[11px] font-semibold">Add photo</span>
                </button>
              );
            })}
          </div>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            onChange={handlePhotoAdd}
            className="hidden"
          />
        </div>

        {/* Receiver Signature (Required) */}
        <div
          ref={sigRef}
          className={`rounded-2xl border bg-white p-4 shadow-sm ${
            sigError ? 'border-[#D92D20]' : 'border-[#E4E7EC]'
          }`}
        >
          <div className="mb-2 flex items-center justify-between">
            <h2 className="text-[14px] font-bold text-[#101828]">{t('receiverSignature')}</h2>
            <Pill variant="error">Required</Pill>
          </div>
          {signature ? (
            <div>
              <div className="flex h-28 items-center justify-center rounded-xl border border-[#E4E7EC] bg-[#F9FAFB] p-2">
                <img src={signature} alt="Receiver signature" className="max-h-full object-contain" />
              </div>
              <button
                type="button"
                onClick={() => setSigPadOpen(true)}
                className="mt-2 text-[12px] font-bold text-[#0A2472]"
              >
                Re-sign
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setSigPadOpen(true)}
              className="flex h-28 w-full flex-col items-center justify-center gap-1.5 rounded-xl border-2 border-dashed border-[#D0D5DD] bg-[#F9FAFB] text-[#475467]"
            >
              <PenTool className="h-5 w-5 text-[#0A2472]" />
              <span className="text-[13px] font-semibold">Tap to take signature</span>
            </button>
          )}
          {sigError && (
            <p className="mt-1.5 text-[11px] font-bold text-[#D92D20]">
              {t('signatureRequired')}
            </p>
          )}
        </div>

        {/* Delivery Notes */}
        <div className="rounded-2xl border border-[#E4E7EC] bg-white p-4 shadow-sm">
          <label className="mb-1.5 block text-[14px] font-bold text-[#101828]">
            {t('deliveryNotes')}
          </label>
          <textarea
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Enter delivery notes here…"
            className="w-full rounded-xl border border-[#D0D5DD] p-3 text-[13px]"
          />
        </div>
      </div>

      {/* Sticky Bottom Bar */}
      <div className="sticky bottom-0 border-t border-[#E4E7EC] bg-white p-4">
        <button
          onClick={handleConfirmTap}
          className={`h-[52px] w-full rounded-xl text-[15px] font-bold ${
            signature
              ? 'bg-[#FFBA08] text-[#1A1A1A]'
              : 'bg-gray-200 text-gray-500'
          }`}
        >
          {t('confirmDelivery')}
        </button>
      </div>

      {/* Confirm Sheet */}
      <BottomSheet
        open={confirmSheet}
        onClose={() => setConfirmSheet(false)}
        title={`Confirm delivery to ${activeTrip?.customerName ?? 'customer'}?`}
      >
        <p className="mb-3 text-[13px] text-[#475467]">
          This can't be undone. The customer will be notified and asked to pay.
        </p>
        <div className="mb-4 flex flex-wrap gap-2">
          <Pill variant="verified">1 signature</Pill>
          <Pill variant="neutral">{photos.length} photos</Pill>
          <Pill variant="fixed">₹{activeTrip?.amount.toLocaleString('en-IN')}</Pill>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => setConfirmSheet(false)}
            className="h-12 flex-1 rounded-xl border border-[#E4E7EC] font-bold text-[#475467]"
          >
            Go back
          </button>
          <button
            onClick={handleFinalConfirm}
            className="h-12 flex-1 rounded-xl bg-[#FFBA08] font-bold text-[#1A1A1A]"
          >
            Confirm
          </button>
        </div>
      </BottomSheet>

      {/* Submitting Overlay */}
      {submitting && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/50 p-6">
          <div className="w-full max-w-xs rounded-2xl bg-white p-6 text-center shadow-xl">
            <Loader2 className="mx-auto mb-3 h-8 w-8 animate-spin text-[#0A2472]" />
            <p className="text-[15px] font-bold text-[#101828]">{t('confirmingDelivery')}</p>
            <p className="mt-1 text-[12px] text-[#667085]">
              Uploading photos and signature
            </p>
          </div>
        </div>
      )}

      {/* Success Sheet */}
      <BottomSheet open={successSheet} onClose={() => navigate('/')}>
        <div className="text-center">
          <CheckCircle2 className="mx-auto mb-2 h-12 w-12 text-[#12B76A]" />
          <h2 className="text-[17px] font-bold text-[#101828]">{t('deliverySuccess')}</h2>
          <p className="mt-1 text-[13px] text-[#475467]">Customer has been notified</p>
          <div className="my-4 rounded-xl border border-[#ABEFC6] bg-[#ECFDF3] py-2 text-[13px] font-bold text-[#027A48]">
            Trip completed
          </div>
          <button
            onClick={() => navigate('/')}
            className="h-12 w-full rounded-xl bg-[#FFBA08] font-bold text-[#1A1A1A]"
          >
            Collect Payment
          </button>
        </div>
      </BottomSheet>

      {/* Leave Without Confirming Sheet */}
      <BottomSheet
        open={leaveSheet}
        onClose={() => setLeaveSheet(false)}
        title="Leave without confirming?"
      >
        <p className="mb-4 text-[13px] text-[#475467]">
          Your signature and photos will be lost if you go back now.
        </p>
        <div className="flex gap-3">
          <button
            onClick={() => setLeaveSheet(false)}
            className="h-12 flex-1 rounded-xl border border-[#E4E7EC] font-bold text-[#475467]"
          >
            Stay
          </button>
          <button
            onClick={() => navigate(-1)}
            className="h-12 flex-1 rounded-xl bg-[#D92D20] font-bold text-white"
          >
            Leave
          </button>
        </div>
      </BottomSheet>
    </div>
  );
};
