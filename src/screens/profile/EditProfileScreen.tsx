import React, { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Camera, Phone, CheckCircle2, ChevronDown } from 'lucide-react';
import { useDemoStore } from '../../store/useDemoStore';
import { STATES_DISTRICTS } from '../../config/app';
import { PageHeader } from '../../components/PageHeader';
import { BottomSheet } from '../../components/BottomSheet';

export const EditProfileScreen: React.FC = () => {
  const navigate = useNavigate();
  const { driver, saveProfile } = useDemoStore();

  const [avatar, setAvatar] = useState(driver.avatar);
  const [name, setName] = useState(driver.name);
  const [email, setEmail] = useState(driver.email ?? '');
  const [address, setAddress] = useState(driver.address ?? '');
  const [state, setState] = useState(driver.state ?? 'Tamil Nadu');
  const [district, setDistrict] = useState(driver.district ?? 'Tirunelveli');
  const [pincode, setPincode] = useState(driver.pincode ?? '627003');

  const [photoSheet, setPhotoSheet] = useState(false);
  const [stateSheet, setStateSheet] = useState(false);
  const [districtSheet, setDistrictSheet] = useState(false);
  const [saving, setSaving] = useState(false);

  const cameraRef = useRef<HTMLInputElement>(null);
  const galleryRef = useRef<HTMLInputElement>(null);

  const emailValid = !email.trim() || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  const pincodeValid = /^\d{6}$/.test(pincode);
  const nameValid = name.trim().length > 0;
  const addressValid = address.trim().length > 0;
  const districtValid = district.trim().length > 0;

  const isValid = nameValid && emailValid && addressValid && Boolean(state) && districtValid && pincodeValid;

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setAvatar(String(reader.result));
    reader.readAsDataURL(file);
    setPhotoSheet(false);
  };

  const handleSave = () => {
    if (!isValid) return;
    setSaving(true);
    setTimeout(() => {
      saveProfile({
        avatar,
        name: name.trim(),
        email: email.trim() || undefined,
        address: address.trim(),
        state,
        district,
        pincode,
        city: `${district}, ${state}`,
      });
      setSaving(false);
      navigate(-1);
    }, 350);
  };

  return (
    <div className="flex min-h-full flex-col bg-[#F4F6F9] animate-slide-in-right">
      <PageHeader title="Edit Profile" />

      <div className="flex-1 space-y-4 p-4 pb-24">
        {/* Photo Card */}
        <div className="flex flex-col items-center rounded-2xl border border-[#E4E7EC] bg-white p-5 shadow-sm">
          <button
            type="button"
            onClick={() => setPhotoSheet(true)}
            className="relative"
          >
            <img
              src={avatar}
              alt={name}
              className="h-[88px] w-[88px] rounded-full border-2 border-[#FFBA08] object-cover"
            />
            <span className="absolute bottom-0 right-0 flex h-7 w-7 items-center justify-center rounded-full bg-[#0A2472] text-white shadow">
              <Camera className="h-3.5 w-3.5" />
            </span>
          </button>
          <button
            type="button"
            onClick={() => setPhotoSheet(true)}
            className="mt-2 text-[13px] font-bold text-[#0A2472]"
          >
            Upload photo
          </button>
        </div>

        {/* Personal Information */}
        <div className="space-y-3 rounded-2xl border border-[#E4E7EC] bg-white p-4 shadow-sm">
          <h2 className="text-[15px] font-bold text-[#101828]">Personal information</h2>
          <div>
            <label className="mb-1 block text-[12px] font-bold text-[#475467]">
              Full name *
            </label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="h-12 w-full rounded-xl border border-[#D0D5DD] px-3 text-[14px] focus:border-[#0A2472] focus:outline-none"
            />
            {!nameValid && (
              <p className="mt-1 text-[11px] font-bold text-[#D92D20]">Enter your full name</p>
            )}
          </div>

          <div>
            <label className="mb-1 block text-[12px] font-bold text-[#475467]">
              Mobile number *
            </label>
            <div className="flex h-12 items-center justify-between rounded-xl border border-[#E4E7EC] bg-[#F2F4F7] px-3">
              <div className="flex items-center gap-2 text-[14px] font-semibold text-[#475467]">
                <Phone className="h-4 w-4" />
                <span>{driver.phone}</span>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#ECFDF3] px-2 py-0.5 text-[11px] font-bold text-[#027A48]">
                <CheckCircle2 className="h-3 w-3" /> Verified
              </span>
            </div>
            <p className="mt-1 text-[11px] text-[#667085]">Verified with OTP</p>
          </div>

          <div>
            <label className="mb-1 block text-[12px] font-bold text-[#475467]">
              Email address
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Optional"
              className="h-12 w-full rounded-xl border border-[#D0D5DD] px-3 text-[14px] focus:border-[#0A2472] focus:outline-none"
            />
            {!emailValid && (
              <p className="mt-1 text-[11px] font-bold text-[#D92D20]">
                Enter a valid email address
              </p>
            )}
          </div>
        </div>

        {/* Address Details */}
        <div className="space-y-3 rounded-2xl border border-[#E4E7EC] bg-white p-4 shadow-sm">
          <h2 className="text-[15px] font-bold text-[#101828]">Address details</h2>
          <div>
            <label className="mb-1 block text-[12px] font-bold text-[#475467]">
              Address *
            </label>
            <textarea
              rows={2}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="House no, street, area"
              className="w-full rounded-xl border border-[#D0D5DD] p-3 text-[14px] focus:border-[#0A2472] focus:outline-none"
            />
            {!addressValid && (
              <p className="mt-1 text-[11px] font-bold text-[#D92D20]">Enter your address</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-[12px] font-bold text-[#475467]">State *</label>
              <button
                type="button"
                onClick={() => setStateSheet(true)}
                className="flex h-12 w-full items-center justify-between rounded-xl border border-[#D0D5DD] bg-white px-3 text-[13px] font-semibold text-[#101828]"
              >
                <span className="truncate">{state}</span>
                <ChevronDown className="h-4 w-4 text-[#667085]" />
              </button>
            </div>

            <div>
              <label className="mb-1 block text-[12px] font-bold text-[#475467]">Pincode *</label>
              <input
                inputMode="numeric"
                maxLength={6}
                value={pincode}
                onChange={(e) => setPincode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                className="h-12 w-full rounded-xl border border-[#D0D5DD] px-3 text-[14px] focus:border-[#0A2472] focus:outline-none"
              />
            </div>
          </div>
          {!pincodeValid && (
            <p className="text-[11px] font-bold text-[#D92D20]">Enter a 6 digit pincode</p>
          )}

          <div>
            <label className="mb-1 block text-[12px] font-bold text-[#475467]">District *</label>
            <button
              type="button"
              onClick={() => setDistrictSheet(true)}
              className="flex h-12 w-full items-center justify-between rounded-xl border border-[#D0D5DD] bg-white px-3 text-[14px] font-semibold text-[#101828]"
            >
              <span>{district || 'Choose your district'}</span>
              <ChevronDown className="h-4 w-4 text-[#667085]" />
            </button>
            {!districtValid && (
              <p className="mt-1 text-[11px] font-bold text-[#D92D20]">Choose your district</p>
            )}
          </div>
        </div>
      </div>

      {/* Sticky Save */}
      <div className="sticky bottom-0 border-t border-[#E4E7EC] bg-white p-4">
        <button
          disabled={!isValid || saving}
          onClick={handleSave}
          className={`h-12 w-full rounded-xl text-[14px] font-bold ${
            isValid && !saving
              ? 'bg-[#FFBA08] text-[#1A1A1A]'
              : 'cursor-not-allowed bg-gray-200 text-gray-400'
          }`}
        >
          {saving ? 'Saving...' : 'Save Changes'}
        </button>
      </div>

      {/* Photo Sheet */}
      <BottomSheet open={photoSheet} onClose={() => setPhotoSheet(false)} title="Upload photo">
        <div className="space-y-2">
          <button
            onClick={() => cameraRef.current?.click()}
            className="h-12 w-full rounded-xl bg-[#FFBA08] font-bold text-[#1A1A1A]"
          >
            Camera
          </button>
          <button
            onClick={() => galleryRef.current?.click()}
            className="h-12 w-full rounded-xl border border-[#E4E7EC] font-bold text-[#101828]"
          >
            Gallery
          </button>
          <button
            onClick={() => setPhotoSheet(false)}
            className="h-12 w-full rounded-xl font-bold text-[#667085]"
          >
            Cancel
          </button>
        </div>
        <input
          ref={cameraRef}
          type="file"
          accept="image/*"
          capture="user"
          onChange={handleFile}
          className="hidden"
        />
        <input
          ref={galleryRef}
          type="file"
          accept="image/*"
          onChange={handleFile}
          className="hidden"
        />
      </BottomSheet>

      {/* State Sheet */}
      <BottomSheet open={stateSheet} onClose={() => setStateSheet(false)} title="Select State">
        <div className="space-y-1">
          {Object.keys(STATES_DISTRICTS).map((st) => (
            <button
              key={st}
              onClick={() => {
                setState(st);
                setDistrict('');
                setStateSheet(false);
              }}
              className="flex h-12 w-full items-center justify-between rounded-xl px-3 text-[14px] font-semibold text-[#101828] hover:bg-[#F4F6F9]"
            >
              <span>{st}</span>
              {state === st && <CheckCircle2 className="h-4 w-4 text-[#0A2472]" />}
            </button>
          ))}
        </div>
      </BottomSheet>

      {/* District Sheet */}
      <BottomSheet
        open={districtSheet}
        onClose={() => setDistrictSheet(false)}
        title="Select District"
      >
        <div className="space-y-1">
          {(STATES_DISTRICTS[state] ?? []).map((dist) => (
            <button
              key={dist}
              onClick={() => {
                setDistrict(dist);
                setDistrictSheet(false);
              }}
              className="flex h-12 w-full items-center justify-between rounded-xl px-3 text-[14px] font-semibold text-[#101828] hover:bg-[#F4F6F9]"
            >
              <span>{dist}</span>
              {district === dist && <CheckCircle2 className="h-4 w-4 text-[#0A2472]" />}
            </button>
          ))}
        </div>
      </BottomSheet>
    </div>
  );
};
