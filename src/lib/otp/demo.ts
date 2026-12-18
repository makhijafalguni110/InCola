// DEMO ONLY – replace with real SMS provider (requires DLT registration in India) before launch.
// Nothing here sends an SMS. The only valid code is "123456".

export interface OtpProvider {
  requestOtp(phone: string): Promise<void>;
  verifyOtp(phone: string, code: string): Promise<boolean>;
}

/** Indian mobile: optional +91 / 91 / 0 prefix, then 10 digits starting 6-9. Returns E.164 or null. */
export function normalizeIndianMobile(phone: string): string | null {
  const digits = phone.replace(/[\s-]/g, "");
  const m = digits.match(/^(?:\+91|91|0)?([6-9]\d{9})$/);
  return m ? `+91${m[1]}` : null;
}

export const demoOtpProvider: OtpProvider = {
  async requestOtp(phone) {
    if (!normalizeIndianMobile(phone)) {
      throw new Error("Enter a valid 10-digit Indian mobile number.");
    }
  },
  async verifyOtp(phone, code) {
    return normalizeIndianMobile(phone) !== null && code === "123456";
  },
};

// Swap the provider here when a real one exists.
export const otpProvider: OtpProvider = demoOtpProvider;
export const requestOtp = (phone: string) => otpProvider.requestOtp(phone);
export const verifyOtp = (phone: string, code: string) => otpProvider.verifyOtp(phone, code);
