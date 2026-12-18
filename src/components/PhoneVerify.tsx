"use client";
import { useEffect, useRef, useState } from "react";
import { markPhoneVerified } from "@/lib/data/profile";
import { demoOtpProvider, normalizeIndianMobile, otpProvider, requestOtp, verifyOtp } from "@/lib/otp/demo";
import { isSupabaseConfigured } from "@/lib/config";
import { Button } from "./Button";

/** True whenever the OTP is not a real SMS check. Today it is always a demo OTP. */
export const phoneVerifyIsDemo = () => otpProvider === demoOtpProvider || !isSupabaseConfigured();
export const verifiedLabel = () => (phoneVerifyIsDemo() ? "Verified (demo)" : "Phone verified");

/** Requires a saved profile (markPhoneVerified). Demo OTP: nothing is sent, code is 123456. */
export function PhoneVerify({ onVerified, large }: { onVerified: (e164: string) => void; large?: boolean }) {
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [stage, setStage] = useState<"phone" | "code">("phone");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [wrongKey, setWrongKey] = useState(0);
  const [wait, setWait] = useState(0);
  const codeRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (wait <= 0) return;
    const t = setTimeout(() => setWait((w) => w - 1), 1000);
    return () => clearTimeout(t);
  }, [wait]);

  async function send() {
    setError("");
    if (!normalizeIndianMobile(phone)) return setError("Enter a 10-digit mobile number.");
    setBusy(true);
    try {
      await requestOtp(phone);
      setStage("code");
      setWait(30);
      setCode("");
      setTimeout(() => codeRef.current?.focus(), 0);
    } catch {
      setError("Enter a 10-digit mobile number.");
    } finally {
      setBusy(false);
    }
  }

  async function verify() {
    setError("");
    setBusy(true);
    try {
      if (!(await verifyOtp(phone, code))) {
        setError("That code isn't right. Try again.");
        setWrongKey((k) => k + 1);
        return;
      }
      const e164 = normalizeIndianMobile(phone)!;
      await markPhoneVerified(e164);
      onVerified(e164);
    } catch {
      setError("We couldn't save that. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  const input = `min-h-12 w-full rounded-md border border-line bg-paper px-3 ${large ? "text-lg" : "text-base"}`;
  return (
    <div className="space-y-3">
      {stage === "phone" ? (
        <>
          <label htmlFor="phone" className="block font-semibold">Phone number</label>
          <div className="flex gap-2">
            <span className={`flex items-center rounded-md border border-line bg-paper px-3 ${large ? "text-lg" : ""}`}>+91</span>
            <input id="phone" type="tel" inputMode="tel" autoComplete="tel-national" maxLength={14} value={phone}
              onChange={(e) => setPhone(e.target.value)} className={input} aria-describedby="phone-err" />
          </div>
          <Button onClick={send} loading={busy} fullWidth>Send code</Button>
        </>
      ) : (
        <>
          <label htmlFor="otp" className="block font-semibold">Enter the 6-digit code</label>
          <div key={wrongKey} className={`relative ${wrongKey ? "shake" : ""}`}>
            <div className="flex gap-2" aria-hidden="true">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className={`grid h-14 flex-1 place-items-center rounded-md border text-xl font-semibold ${i === code.length ? "border-ink" : "border-line"} bg-paper`}>{code[i] ?? ""}</div>
              ))}
            </div>
            <input ref={codeRef} id="otp" inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
              className="absolute inset-0 h-full w-full opacity-0" aria-describedby="phone-err otp-note" />
          </div>
          <p id="otp-note" className="text-sm text-ink-2">Demo: no SMS is sent. Use code 123456.</p>
          <Button onClick={verify} loading={busy} disabled={code.length !== 6} fullWidth>Verify</Button>
          <button type="button" onClick={send} disabled={wait > 0 || busy} className="min-h-12 text-sm font-semibold underline underline-offset-4 disabled:text-ink-2 disabled:no-underline">
            {wait > 0 ? `Resend code in ${wait}s` : "Resend code"}
          </button>
        </>
      )}
      <p id="phone-err" aria-live="polite" className="min-h-5 text-sm font-medium text-error">{error}</p>
    </div>
  );
}
