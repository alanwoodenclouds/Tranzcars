import type { Branch, Car, Faq, Testimonial } from "@/content/site";
import {
  isPortalLive,
  portalAuthConfig,
  portalBindMobileSend,
  portalBindMobileVerify,
  portalBranches,
  portalCancelBooking,
  portalCreateBooking,
  portalGetBooking,
  portalGoogleLogin,
  portalListBookings,
  portalMe,
  portalPatchMe,
  portalPasswordLogin,
  portalSendEmailOtp,
  portalSendMobileOtp,
  portalSetPassword,
  portalSettings,
  portalVariants,
  portalVerifyEmailOtp,
  portalVerifyMobileOtp,
  type CarFilters,
  type PortalAuthConfig,
  type PortalAuthResult,
  type PortalTrip,
  type PortalRentalSettings,
} from "@/lib/api/portal";

/** Live WoQuick portal only — no mock catalogs. */
function requireLive() {
  return isPortalLive();
}

export async function getBranches(): Promise<Branch[]> {
  if (!requireLive()) return [];
  return portalBranches();
}

export async function getCars(filters?: CarFilters): Promise<Car[]> {
  if (!requireLive()) return [];
  return portalVariants(filters || {});
}

export async function getCarBySlug(slug: string): Promise<Car | undefined> {
  if (!requireLive()) return undefined;
  const data = await portalVariants({ slug });
  return data[0];
}

export async function getPopularCars(): Promise<Car[]> {
  const cars = await getCars();
  const popular = cars.filter((c) => c.popular);
  return popular.length ? popular : cars.slice(0, 4);
}

/** WoQuick has no testimonials API yet — never invent rows. */
export async function getTestimonials(): Promise<Testimonial[]> {
  return [];
}

/** WoQuick has no FAQ API yet — never invent rows. */
export async function getFaqs(): Promise<Faq[]> {
  return [];
}

export type SiteSettings = {
  delivery_charge: number;
  km_per_day: number;
  min_rental_hours: number;
  senior_discount_percent: number;
  lady_discount_percent: number;
};

export async function getSettings(): Promise<SiteSettings | null> {
  if (!requireLive()) return null;
  const live: PortalRentalSettings | null = await portalSettings();
  if (!live) return null;
  return {
    delivery_charge: Number(live.delivery_charge) || 0,
    km_per_day: live.km_per_day || 0,
    min_rental_hours: live.min_rental_hours || 24,
    senior_discount_percent: Number(live.senior_discount_percent) || 0,
    lady_discount_percent: Number(live.lady_discount_percent) || 0,
  };
}

export type OtpSendResult = { ok: boolean; message: string };
export type OtpVerifyResult = {
  ok: boolean;
  message: string;
  token?: string;
  refresh?: string;
  name?: string;
  email?: string;
  mobile?: string | null;
  mobile_bound?: boolean;
  account?: PortalAuthResult["account"];
};

function toVerifyResult(res: PortalAuthResult): OtpVerifyResult {
  if (!res.ok || !res.access) {
    return { ok: false, message: res.message };
  }
  return {
    ok: true,
    message: res.message,
    token: res.access,
    refresh: res.refresh,
    name: res.account?.name,
    email: res.account?.email,
    mobile: res.account?.mobile,
    mobile_bound: Boolean(res.account?.mobile),
    account: res.account,
  };
}

export async function getAuthConfig(): Promise<PortalAuthConfig> {
  if (!requireLive()) {
    return {
      email_password_login_enabled: false,
      email_otp_login_enabled: false,
      phone_otp_login_enabled: false,
      google_login_enabled: false,
      apple_login_enabled: false,
      google_client_id: "",
      enabled_methods: [],
    };
  }
  return (
    (await portalAuthConfig()) || {
      email_password_login_enabled: false,
      email_otp_login_enabled: false,
      phone_otp_login_enabled: true,
      google_login_enabled: false,
      apple_login_enabled: false,
      google_client_id: "",
      enabled_methods: ["Phone OTP"],
    }
  );
}

export async function sendOtp(mobile: string): Promise<OtpSendResult> {
  if (!/^[6-9]\d{9}$/.test(mobile)) {
    return { ok: false, message: "Enter a valid 10-digit Indian mobile number." };
  }
  if (!requireLive()) {
    return { ok: false, message: "WoQuick portal is not configured." };
  }
  return portalSendMobileOtp(mobile);
}

export async function verifyOtp(mobile: string, otp: string): Promise<OtpVerifyResult> {
  if (!requireLive()) {
    return { ok: false, message: "WoQuick portal is not configured." };
  }
  return toVerifyResult(await portalVerifyMobileOtp(mobile, otp));
}

export async function sendEmailOtp(email: string): Promise<OtpSendResult> {
  if (!email.includes("@")) {
    return { ok: false, message: "Enter a valid email address." };
  }
  if (!requireLive()) {
    return { ok: false, message: "WoQuick portal is not configured." };
  }
  return portalSendEmailOtp(email);
}

export async function verifyEmailOtp(
  email: string,
  otp: string
): Promise<OtpVerifyResult> {
  if (!requireLive()) {
    return { ok: false, message: "WoQuick portal is not configured." };
  }
  return toVerifyResult(await portalVerifyEmailOtp(email, otp));
}

export async function passwordLogin(
  email: string,
  password: string
): Promise<OtpVerifyResult> {
  if (!requireLive()) {
    return { ok: false, message: "WoQuick portal is not configured." };
  }
  return toVerifyResult(await portalPasswordLogin(email, password));
}

export async function googleLogin(idToken: string): Promise<OtpVerifyResult> {
  if (!requireLive()) {
    return { ok: false, message: "WoQuick portal is not configured." };
  }
  return toVerifyResult(await portalGoogleLogin(idToken));
}

export async function bindMobileSend(
  token: string,
  mobile: string
): Promise<OtpSendResult> {
  if (!/^[6-9]\d{9}$/.test(mobile)) {
    return { ok: false, message: "Enter a valid 10-digit Indian mobile number." };
  }
  if (!requireLive()) {
    return { ok: false, message: "WoQuick portal is not configured." };
  }
  return portalBindMobileSend(token, mobile);
}

export async function bindMobileVerify(
  token: string,
  mobile: string,
  otp: string
): Promise<OtpVerifyResult> {
  if (!requireLive()) {
    return { ok: false, message: "WoQuick portal is not configured." };
  }
  return toVerifyResult(await portalBindMobileVerify(token, mobile, otp));
}

export async function fetchPortalMe(token: string) {
  if (!requireLive()) return null;
  return portalMe(token);
}

export async function updatePortalMe(
  token: string,
  body: { name?: string; email?: string }
) {
  if (!requireLive()) return null;
  return portalPatchMe(token, body);
}

export async function setPortalPassword(token: string, password: string) {
  if (!requireLive()) {
    return { ok: false, message: "WoQuick portal is not configured." };
  }
  return portalSetPassword(token, password);
}

export async function fetchPortalBookings(
  token: string,
  status?: string
): Promise<PortalTrip[]> {
  if (!requireLive()) return [];
  return portalListBookings(token, status);
}

export async function fetchPortalBooking(
  token: string,
  id: string
): Promise<PortalTrip | null> {
  if (!requireLive()) return null;
  return portalGetBooking(token, id);
}

export async function cancelPortalBooking(token: string, id: string) {
  if (!requireLive()) {
    return {
      ok: false as const,
      status: 503,
      message: "WoQuick portal is not configured.",
      booking: null,
    };
  }
  return portalCancelBooking(token, id);
}

export async function createPortalBooking(
  token: string,
  body: Record<string, unknown>
) {
  if (!requireLive()) {
    return {
      ok: false,
      status: 503,
      data: { detail: "WoQuick portal is not configured." },
    };
  }
  return portalCreateBooking(token, body);
}
