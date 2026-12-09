import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Truck } from 'lucide-react';
import { useDemoStore } from '../../store/useDemoStore';

export const LoginScreen: React.FC = () => {
  const navigate = useNavigate();
  const login = useDemoStore((s) => s.login);

  const [step, setStep] = useState<'phone' | 'otp'>('phone');
  const [phone, setPhone] = useState('9876543210');
  const [otp, setOtp] = useState('');
  const [timer, setTimer] = useState(30);

  useEffect(() => {
    if (step !== 'otp' || timer <= 0) return;
    const id = setInterval(() => setTimer((t) => t - 1), 1000);
    return () => clearInterval(id);
  }, [step, timer]);

  const handleGetOtp = () => {
    if (phone.length !== 10) return;
    setTimer(30);
    setStep('otp');
  };

  const handleVerify = () => {
    if (otp.length !== 6) return;
    login(phone);
    navigate('/');
  };

  return (
    <div className="flex min-h-full flex-col justify-between bg-white p-6">
      <div>
        <div className="mt-10 flex items-center gap-2.5">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#0A2472] text-[#FFBA08]">
            <Truck className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-[22px] font-black text-[#0A2472]">Velaan Cargo</h1>
            <p className="text-[12px] font-semibold text-[#667085]">Driver Partner</p>
          </div>
        </div>

        {step === 'phone' ? (
          <div className="mt-10">
            <h2 className="text-[20px] font-bold text-[#101828]">Enter your mobile number</h2>
            <p className="mt-1 text-[13px] text-[#667085]">
              We will send a 6-digit OTP to verify your number.
            </p>
            <div className="mt-5 flex h-12 items-center rounded-xl border border-[#D0D5DD] px-3 focus-within:border-[#0A2472]">
              <span className="mr-2 font-bold text-[#475467]">+91</span>
              <input
                inputMode="numeric"
                maxLength={10}
                value={phone}
                onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                placeholder="98765 43210"
                className="flex-1 text-[16px] font-bold text-[#101828] focus:outline-none"
              />
            </div>
          </div>
        ) : (
          <div className="mt-10">
            <h2 className="text-[20px] font-bold text-[#101828]">Verify OTP</h2>
            <p className="mt-1 text-[13px] text-[#667085]">
              Enter the OTP sent to +91 {phone}
            </p>
            <input
              inputMode="numeric"
              maxLength={6}
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
              placeholder="● ● ● ● ● ●"
              className="mt-5 h-14 w-full rounded-xl border border-[#D0D5DD] text-center text-[22px] font-black tracking-[0.5em] text-[#101828] focus:border-[#0A2472] focus:outline-none"
            />
            <div className="mt-3 text-center">
              {timer > 0 ? (
                <span className="text-[12px] text-[#667085]">Resend OTP in {timer}s</span>
              ) : (
                <button
                  onClick={() => setTimer(30)}
                  className="text-[12px] font-bold text-[#0A2472]"
                >
                  Resend OTP
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      <button
        disabled={step === 'phone' ? phone.length !== 10 : otp.length !== 6}
        onClick={step === 'phone' ? handleGetOtp : handleVerify}
        className={`h-12 w-full rounded-xl text-[15px] font-bold ${
          (step === 'phone' ? phone.length === 10 : otp.length === 6)
            ? 'bg-[#FFBA08] text-[#1A1A1A]'
            : 'cursor-not-allowed bg-gray-200 text-gray-400'
        }`}
      >
        {step === 'phone' ? 'Get OTP' : 'Verify'}
      </button>
    </div>
  );
};
