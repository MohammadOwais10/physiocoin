'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Loader2, RefreshCw, ArrowLeft } from 'lucide-react';
import { authService } from '@/services/auth.service';
import { getApiError } from '@/lib/api';
import Link from 'next/link';

const RESEND_COOLDOWN_SECONDS = 60;

function VerifyOTPFormInner() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const email = searchParams.get('email') ?? '';

  const [otp, setOtp] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [otpError, setOtpError] = useState('');

  // Guard: if no email, send back to signup
  useEffect(() => {
    if (!email) {
      toast.error('No email found. Please sign up again.');
      router.replace('/signup');
    }
  }, [email, router]);

  // Resend cooldown countdown
  useEffect(() => {
    if (cooldown <= 0) return;
    const id = setInterval(() => setCooldown((s) => s - 1), 1000);
    return () => clearInterval(id);
  }, [cooldown]);

  const handleVerify = async () => {
    setOtpError('');
    if (otp.length !== 6) {
      setOtpError('Please enter the 6-digit OTP');
      return;
    }

    setIsVerifying(true);
    try {
      // Backend verify-otp does NOT return a token.
      // It just marks the account as verified; user must login separately.
      const res = await authService.verifyOTP({ email, otp });

      if (res.success) {
        toast.success('Email verified! Please sign in to continue.');
        router.replace(`/login?email=${encodeURIComponent(email)}`);
      }
    } catch (err) {
      const msg = getApiError(err);
      setOtpError(msg);
      // Clear OTP on wrong code so user retypes
      if (msg.toLowerCase().includes('invalid') || msg.toLowerCase().includes('expired')) {
        setOtp('');
      }
    } finally {
      setIsVerifying(false);
    }
  };

  const handleResend = async () => {
    if (cooldown > 0) return;
    setIsResending(true);
    try {
      await authService.resendOTP(email);
      toast.success('New OTP sent to your email');
      setCooldown(RESEND_COOLDOWN_SECONDS);
    } catch (err) {
      toast.error(getApiError(err));
    } finally {
      setIsResending(false);
    }
  };

  const handleOtpChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, '').slice(0, 6);
    setOtp(value);
    if (otpError) setOtpError('');
  };

  return (
    <div className="w-full max-w-sm">
      <div className="rounded-2xl border border-emerald-500/20 bg-surface-card p-8 shadow-xl">
        {/* Back link */}
        <Link
          href="/signup"
          className="mb-6 flex items-center gap-1.5 text-xs text-gray-400 hover:text-white transition-colors"
        >
          <ArrowLeft size={14} /> Back to sign up
        </Link>

        {/* Header */}
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/10 text-2xl">
            ✉️
          </div>
          <h1 className="text-2xl font-bold text-white">Check your email</h1>
          <p className="mt-2 text-sm text-gray-400">We sent a 6-digit verification code to</p>
          <p className="mt-1 text-sm font-medium text-emerald-400 break-all">{email}</p>
        </div>

        {/* OTP input */}
        <div className="mb-2">
          <input
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            value={otp}
            onChange={handleOtpChange}
            placeholder="000000"
            aria-label="One-time password"
            aria-invalid={!!otpError}
            className={`w-full rounded-lg border ${
              otpError ? 'border-red-500' : 'border-emerald-500/30'
            } bg-white/5 px-4 py-3 text-center text-2xl font-mono tracking-[0.5em] text-white placeholder-gray-600 outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/50`}
          />
          {otpError && <p className="mt-1.5 text-xs text-red-400 text-center">{otpError}</p>}
        </div>

        {/* Verify button */}
        <button
          onClick={handleVerify}
          disabled={isVerifying || otp.length !== 6}
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-emerald-500 to-emerald-700 py-2.5 text-sm font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isVerifying && <Loader2 size={16} className="animate-spin" />}
          {isVerifying ? 'Verifying…' : 'Verify Email'}
        </button>

        {/* Resend */}
        <div className="mt-5 text-center">
          {cooldown > 0 ? (
            <p className="text-xs text-gray-500">Resend in {cooldown}s</p>
          ) : (
            <button
              onClick={handleResend}
              disabled={isResending}
              className="inline-flex items-center gap-1.5 text-sm text-gray-400 hover:text-emerald-400 transition-colors disabled:opacity-50"
            >
              {isResending ? (
                <Loader2 size={14} className="animate-spin" />
              ) : (
                <RefreshCw size={14} />
              )}
              Resend code
            </button>
          )}
        </div>

        {/* OTP expiry notice */}
        <p className="mt-4 text-center text-xs text-gray-600">
          Code expires in 10 minutes
        </p>
      </div>
    </div>
  );
}

export default function VerifyOTPForm() {
  return (
    <Suspense fallback={null}>
      <VerifyOTPFormInner />
    </Suspense>
  );
}
