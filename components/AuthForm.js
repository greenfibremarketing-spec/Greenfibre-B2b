"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "./AuthContext";
import { sanitizeRedirectPath } from "@/lib/auth";
import {
  validateEmail,
  validateIndianPhone,
  filterPhoneInput,
} from "@/lib/validation";
import {
  Mail,
  User,
  Building,
  Phone,
  Briefcase,
  FileText,
  CheckCircle2,
  ArrowRight,
  Sprout,
  Gift,
  Hotel,
  Coffee,
  Store,
  Leaf,
  AlertCircle,
  Loader2,
  Clock,
  ShieldCheck,
  XCircle,
} from "lucide-react";

const BUSINESS_TYPES = [
  "Corporate Gifting & HR",
  "Hotel & Hospitality",
  "Cafes & Restaurants",
  "Retail Distributor / Reseller",
  "Eco Living Brand",
  "Other Enterprise",
];

function cleanEmailString(val) {
  if (!val) return "";
  let clean = String(val).trim().toLowerCase();
  clean = clean.replace(/,([a-zA-Z0-9-]+)/g, ".$1");
  clean = clean.replace(/,/g, ".");
  return clean;
}

export default function AuthForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTarget = sanitizeRedirectPath(searchParams?.get("redirect") || "/");

  const {
    requestLoginOtp,
    verifyLoginOtp,
    loginWithGoogle,
    submitBusinessDetails,
    logout,
    isAuthenticated,
    user,
    verificationStatus,
    needsBusinessDetails,
    isLoading: authLoading,
  } = useAuth() || {};

  const [otpStep, setOtpStep] = useState("email"); // "email" | "code"
  const [email, setEmail] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [resendCooldown, setResendCooldown] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingText, setLoadingText] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const [bizForm, setBizForm] = useState({
    fullName: "",
    companyName: "",
    phone: "",
    businessType: BUSINESS_TYPES[0],
    gstin: "",
  });

  const googleBtnRef = useRef(null);
  const googleClientId = (process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || "").trim();

  // If already logged in and business details are complete + verified (or user just came to /login), redirect
  useEffect(() => {
    if (
      isAuthenticated &&
      user &&
      !authLoading &&
      !needsBusinessDetails &&
      verificationStatus === "verified" &&
      !successMessage
    ) {
      router.refresh();
      router.push(redirectTarget);
    }
  }, [
    isAuthenticated,
    user,
    authLoading,
    needsBusinessDetails,
    verificationStatus,
    redirectTarget,
    router,
    successMessage,
  ]);

  // Pre-populate business details completion form from authenticated user
  useEffect(() => {
    if (user && needsBusinessDetails) {
      setBizForm((prev) => ({
        ...prev,
        fullName: prev.fullName || user.fullName || user.full_name || "",
        companyName: prev.companyName || user.companyName || "",
        phone: prev.phone || user.phone || "",
        businessType: prev.businessType || user.businessType || BUSINESS_TYPES[0],
        gstin: prev.gstin || user.gstin || "",
      }));
    }
  }, [user, needsBusinessDetails]);

  // Resend Countdown Timer
  useEffect(() => {
    if (resendCooldown <= 0) return;
    const interval = setInterval(() => {
      setResendCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, [resendCooldown]);

  // Google Identity Services button for B2B Sign In
  useEffect(() => {
    if (!googleClientId || !googleBtnRef.current || isAuthenticated) return;

    const initGoogle = () => {
      if (!window.google?.accounts?.id || !googleBtnRef.current) return;
      window.google.accounts.id.initialize({
        client_id: googleClientId,
        callback: async (response) => {
          setErrorMessage("");
          setSuccessMessage("");
          if (!response?.credential) {
            setErrorMessage("Google sign-in did not return a credential.");
            return;
          }
          setIsLoading(true);
          setLoadingText("Signing in with Google...");
          try {
            const res = await loginWithGoogle(response.credential);
            setIsLoading(false);
            if (res?.user?.needsBusinessDetails) {
              setSuccessMessage(
                "Signed in! Please complete your business details for admin approval."
              );
            } else {
              setSuccessMessage("Signed in with Google! Redirecting...");
              setTimeout(() => {
                router.push(redirectTarget);
                router.refresh();
              }, 650);
            }
          } catch (err) {
            setErrorMessage(
              err.message || "Google sign-in failed. Please try again."
            );
            setIsLoading(false);
          }
        },
      });
      googleBtnRef.current.innerHTML = "";
      const containerWidth =
        googleBtnRef.current.parentElement?.clientWidth || 340;
      const btnWidth = Math.min(380, Math.max(240, containerWidth));
      window.google.accounts.id.renderButton(googleBtnRef.current, {
        theme: "outline",
        size: "large",
        shape: "pill",
        text: "continue_with",
        width: btnWidth,
      });
    };

    if (window.google?.accounts?.id) {
      initGoogle();
      return;
    }

    const existing = document.querySelector(
      'script[src="https://accounts.google.com/gsi/client"]'
    );
    if (existing) {
      existing.addEventListener("load", initGoogle);
      return () => existing.removeEventListener("load", initGoogle);
    }
    const script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.defer = true;
    script.onload = initGoogle;
    document.head.appendChild(script);
  }, [googleClientId, isAuthenticated, loginWithGoogle, redirectTarget, router]);

  // -------------------------------------------------------------
  // EMAIL OTP SIGN IN (REQUEST + VERIFY)
  // -------------------------------------------------------------
  const handleRequestLoginOtp = async (e) => {
    e.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");
    const cleanEmail = cleanEmailString(email);
    if (!cleanEmail || !validateEmail(cleanEmail)) {
      setErrorMessage("Please enter a valid corporate work email address.");
      return;
    }
    setEmail(cleanEmail);
    setIsLoading(true);
    setLoadingText("Sending sign-in code...");
    try {
      const res = await requestLoginOtp({ email: cleanEmail });
      setIsLoading(false);
      setOtpStep("code");
      setResendCooldown(res.cooldownSeconds || 20);
      setSuccessMessage(
        res.message || `6-digit sign-in code sent to ${cleanEmail}`
      );
    } catch (err) {
      setErrorMessage(err.message || "Could not send sign-in OTP.");
      setIsLoading(false);
    }
  };

  const handleVerifyLoginOtp = async (e) => {
    e.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");
    const cleanEmail = cleanEmailString(email);
    const code = otpCode.trim();
    if (!code || code.length < 6) {
      setErrorMessage("Please enter the 6-digit verification code.");
      return;
    }
    setIsLoading(true);
    setLoadingText("Verifying code...");
    try {
      const res = await verifyLoginOtp({ email: cleanEmail, otp: code });
      setIsLoading(false);
      if (res?.user?.needsBusinessDetails) {
        setSuccessMessage(
          "Signed in! Please complete your business details for admin approval."
        );
      } else {
        setSuccessMessage("Signed in! Redirecting...");
        setTimeout(() => {
          router.push(redirectTarget);
          router.refresh();
        }, 650);
      }
    } catch (err) {
      setErrorMessage(err.message || "Invalid or expired OTP.");
      setIsLoading(false);
    }
  };

  const handleSaveBusinessDetails = async (e) => {
    e.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");
    if (
      !bizForm.fullName.trim() ||
      !bizForm.companyName.trim() ||
      !bizForm.phone.trim()
    ) {
      setErrorMessage("Full name, company name, and phone number are required.");
      return;
    }
    if (!validateIndianPhone(bizForm.phone)) {
      setErrorMessage("Please enter a valid 10-digit Indian phone number.");
      return;
    }
    setIsLoading(true);
    setLoadingText("Submitting business details...");
    try {
      const res = await submitBusinessDetails(bizForm);
      setIsLoading(false);
      setSuccessMessage(
        res.message || "Business details submitted! Awaiting admin approval."
      );
      if (redirectTarget && redirectTarget !== "/login") {
        setTimeout(() => {
          router.push(redirectTarget);
          router.refresh();
        }, 900);
      }
    } catch (err) {
      setErrorMessage(err.message || "Could not save business details.");
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full min-h-[100dvh] lg:min-h-0 lg:h-full flex items-center justify-center p-2.5 sm:p-4 lg:p-4 xl:p-6">
      <div className="w-full max-w-5xl bg-[#FCF8EF] border border-[rgba(35,69,47,0.12)] rounded-2xl sm:rounded-3xl shadow-xl lg:shadow-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 relative my-auto lg:h-[min(630px,calc(100vh-2.5rem))]">
        {/* Top Active Progress Bar during Loading */}
        {isLoading && (
          <div className="absolute top-0 left-0 right-0 h-1 bg-emerald-200 overflow-hidden z-50">
            <div className="w-full h-full bg-[#16a34a] animate-pulse origin-left" />
          </div>
        )}

        {/* ============================================================ */}
        {/* LEFT COLUMN: Lush Greenery Brand Showcase                    */}
        {/* ============================================================ */}
        <div className="lg:col-span-5 relative overflow-hidden bg-slate-950 flex flex-col justify-between p-4 sm:p-5 lg:p-6 text-white min-h-[175px] sm:min-h-[220px] lg:h-full">
          <div className="absolute inset-0 w-full h-full pointer-events-none">
            <Image
              src="/images/b2b-auth-showcase.jpg"
              alt="Green Fibre Sustainable B2B Tableware & Packaging"
              fill
              sizes="(max-width: 1024px) 100vw, 42vw"
              className="object-cover object-center scale-105 transition-transform duration-1000 ease-out"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-slate-950/30 to-slate-950/10" />
            <div className="absolute inset-0 bg-gradient-to-r from-slate-950/40 via-transparent to-transparent" />
          </div>

          <div className="relative z-10 space-y-1.5 sm:space-y-2.5">
            <Link href="/" className="inline-block group">
              <Image
                src="/images/logo.png"
                alt="Green Fibre Logo"
                width={180}
                height={48}
                className="h-8 sm:h-11 lg:h-12 w-auto max-w-[150px] sm:max-w-[180px] object-contain group-hover:scale-105 transition-transform flex-shrink-0"
              />
            </Link>

            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-slate-900/60 backdrop-blur-md border border-white/20 text-emerald-300 text-[10px] sm:text-xs font-semibold shadow-xs">
              <Sprout className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-emerald-400" />
              <span>100% Upcycled Rice Husk &bull; B2B Portal</span>
            </div>
          </div>

          <div className="relative z-10 space-y-2 sm:space-y-3.5 my-auto pt-1 sm:pt-3">
            <div className="space-y-1 sm:space-y-1.5">
              <h2 className="text-base sm:text-xl lg:text-2xl font-extrabold text-white tracking-tight leading-snug drop-shadow-md">
                Better Choices. Naturally.
              </h2>
              <p className="text-[11px] sm:text-xs text-slate-100 leading-relaxed font-normal max-w-md hidden sm:block drop-shadow-xs">
                Thoughtfully made products crafted from sustainable materials, designed for everyday living with less impact on our planet.
              </p>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-1 gap-1.5 sm:gap-2 pt-0.5">
              <div className="flex items-center gap-1.5 sm:gap-2 text-[10.5px] sm:text-xs text-white font-medium drop-shadow-xs">
                <span className="w-3.5 h-3.5 sm:w-4 sm:h-4 rounded-full bg-emerald-500/30 border border-emerald-400/50 flex items-center justify-center text-emerald-300 text-[9px] sm:text-[10px] font-bold flex-shrink-0">
                  ✓
                </span>
                <span className="truncate lg:whitespace-normal">
                  <span className="lg:hidden">Natural &amp; renewable</span>
                  <span className="hidden lg:inline">Made with natural &amp; renewable materials</span>
                </span>
              </div>
              <div className="flex items-center gap-1.5 sm:gap-2 text-[10.5px] sm:text-xs text-white font-medium drop-shadow-xs">
                <span className="w-3.5 h-3.5 sm:w-4 sm:h-4 rounded-full bg-emerald-500/30 border border-emerald-400/50 flex items-center justify-center text-emerald-300 text-[9px] sm:text-[10px] font-bold flex-shrink-0">
                  ✓
                </span>
                <span className="truncate lg:whitespace-normal">
                  <span className="lg:hidden">Everyday durable use</span>
                  <span className="hidden lg:inline">Designed for everyday use</span>
                </span>
              </div>
              <div className="flex items-center gap-1.5 sm:gap-2 text-[10.5px] sm:text-xs text-white font-medium drop-shadow-xs">
                <span className="w-3.5 h-3.5 sm:w-4 sm:h-4 rounded-full bg-emerald-500/30 border border-emerald-400/50 flex items-center justify-center text-emerald-300 text-[9px] sm:text-[10px] font-bold flex-shrink-0">
                  ✓
                </span>
                <span className="truncate lg:whitespace-normal">
                  <span className="lg:hidden">Conscious choice</span>
                  <span className="hidden lg:inline">A more conscious choice for your home</span>
                </span>
              </div>
              <div className="flex items-center gap-1.5 sm:gap-2 text-[10.5px] sm:text-xs text-white font-medium drop-shadow-xs">
                <span className="w-3.5 h-3.5 sm:w-4 sm:h-4 rounded-full bg-emerald-500/30 border border-emerald-400/50 flex items-center justify-center text-emerald-300 text-[9px] sm:text-[10px] font-bold flex-shrink-0">
                  ✓
                </span>
                <span className="truncate lg:whitespace-normal">
                  <span className="lg:hidden">Made in India</span>
                  <span className="hidden lg:inline">Made in India with sustainability in mind</span>
                </span>
              </div>
            </div>

            <div className="hidden lg:block bg-slate-900/60 backdrop-blur-md border border-white/15 rounded-xl p-3 text-xs text-slate-100 space-y-1 shadow-lg">
              <p className="italic leading-relaxed text-slate-100 text-[11px]">
                &ldquo;Small changes in what we choose every day can make a meaningful difference. Green Fibre makes sustainable living feel simple, practical, and beautiful.&rdquo;
              </p>
              <div className="flex items-center justify-between pt-1 border-t border-white/10 text-[10px] text-slate-300">
                <span className="font-bold text-emerald-300">Rohit Malhotra</span>
              </div>
            </div>
          </div>
        </div>

        {/* ============================================================ */}
        {/* RIGHT COLUMN: Google + Email OTP Sign In / Business Profile  */}
        {/* ============================================================ */}
        <div className="lg:col-span-7 p-4 sm:p-6 lg:p-8 flex flex-col justify-center bg-[#FCF8EF] overflow-y-auto max-h-full no-scrollbar">
          <div className="w-full max-w-md mx-auto my-auto">
            {/* Feedback Alerts */}
            {errorMessage && (
              <div className="mb-3 p-2.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            {successMessage && (
              <div className="mb-3 p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                <span>{successMessage}</span>
              </div>
            )}

            {/* ======================================================== */}
            {/* SIGNED IN: BUSINESS DETAILS & ADMIN APPROVAL STATUS      */}
            {/* ======================================================== */}
            {isAuthenticated && user ? (
              needsBusinessDetails ? (
                <form onSubmit={handleSaveBusinessDetails} className="space-y-3">
                  <div className="space-y-1">
                    <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
                      <Clock className="w-3.5 h-3.5" />
                      <span>
                        {verificationStatus === "rejected"
                          ? "Application Rejected — Update Details"
                          : "Complete Business Details"}
                      </span>
                    </div>
                    <h3 className="text-lg sm:text-xl font-extrabold text-slate-900 tracking-tight">
                      Tell Us About Your Business
                    </h3>
                    <p className="text-xs text-slate-500">
                      Submit your business details for admin approval to unlock wholesale rates.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div className="relative flex items-center">
                      <User className="w-3.5 h-3.5 text-slate-400 absolute left-3 pointer-events-none" />
                      <input
                        type="text"
                        required
                        placeholder="Full Name *"
                        value={bizForm.fullName}
                        onChange={(e) => setBizForm({ ...bizForm, fullName: e.target.value })}
                        className="w-full text-xs pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 outline-none focus:bg-white focus:border-[#16a34a]"
                      />
                    </div>
                    <div className="relative flex items-center">
                      <Building className="w-3.5 h-3.5 text-slate-400 absolute left-3 pointer-events-none" />
                      <input
                        type="text"
                        required
                        placeholder="Company / Organization *"
                        value={bizForm.companyName}
                        onChange={(e) => setBizForm({ ...bizForm, companyName: e.target.value })}
                        className="w-full text-xs pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 outline-none focus:bg-white focus:border-[#16a34a]"
                      />
                    </div>
                    <div className="relative flex items-center">
                      <Phone className="w-3.5 h-3.5 text-slate-400 absolute left-3 pointer-events-none" />
                      <input
                        type="tel"
                        required
                        placeholder="Phone Number *"
                        value={bizForm.phone}
                        onChange={(e) =>
                          setBizForm({ ...bizForm, phone: filterPhoneInput(e.target.value) })
                        }
                        className="w-full text-xs pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 outline-none focus:bg-white focus:border-[#16a34a]"
                      />
                    </div>
                    <div className="relative flex items-center">
                      <FileText className="w-3.5 h-3.5 text-slate-400 absolute left-3 pointer-events-none" />
                      <input
                        type="text"
                        placeholder="GSTIN (Optional)"
                        value={bizForm.gstin}
                        onChange={(e) =>
                          setBizForm({ ...bizForm, gstin: e.target.value.toUpperCase() })
                        }
                        className="w-full text-xs font-mono uppercase pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 outline-none focus:bg-white focus:border-[#16a34a]"
                      />
                    </div>
                  </div>

                  <div className="relative flex items-center">
                    <Briefcase className="w-3.5 h-3.5 text-slate-400 absolute left-3 pointer-events-none" />
                    <select
                      value={bizForm.businessType}
                      onChange={(e) => setBizForm({ ...bizForm, businessType: e.target.value })}
                      className="w-full text-xs pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 outline-none focus:bg-white focus:border-[#16a34a]"
                    >
                      {BUSINESS_TYPES.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                  </div>

                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full py-2.5 px-4 bg-[#23452F] hover:bg-[#2F5A3E] text-[#F5EDDC] font-bold text-xs sm:text-sm rounded-xl shadow-md transition-all duration-300 ease-out flex items-center justify-center gap-2 cursor-pointer"
                  >
                    {isLoading ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <span>Submit for Admin Approval</span>
                    )}
                  </button>
                </form>
              ) : (
                <div className="space-y-4">
                  <div
                    className={`inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full border ${
                      verificationStatus === "verified"
                        ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                        : verificationStatus === "rejected"
                          ? "bg-red-50 text-red-700 border-red-200"
                          : "bg-amber-50 text-amber-800 border-amber-200"
                    }`}
                  >
                    {verificationStatus === "verified" ? (
                      <>
                        <ShieldCheck className="w-3.5 h-3.5" />
                        <span>Approved for Wholesale</span>
                      </>
                    ) : verificationStatus === "rejected" ? (
                      <>
                        <XCircle className="w-3.5 h-3.5" />
                        <span>Application Rejected</span>
                      </>
                    ) : (
                      <>
                        <Clock className="w-3.5 h-3.5" />
                        <span>Pending Admin Approval</span>
                      </>
                    )}
                  </div>

                  <div className="space-y-1">
                    <h3 className="text-lg sm:text-xl font-extrabold text-slate-900">
                      {user.companyName || user.fullName || user.email}
                    </h3>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      {verificationStatus === "verified"
                        ? "Your B2B account is approved. You have full access to wholesale tier pricing."
                        : verificationStatus === "rejected"
                          ? user.b2bProfile?.verificationNotes ||
                            "Your B2B application was not approved. Contact support or update your business details."
                          : "Your business details are under review by our admin team. You can still browse products and submit quote requests."}
                    </p>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-2.5">
                    <button
                      type="button"
                      onClick={() => router.push(redirectTarget)}
                      className="flex-1 py-2.5 px-4 bg-[#23452F] hover:bg-[#2F5A3E] text-[#F5EDDC] font-bold text-xs sm:text-sm rounded-xl shadow-sm transition-all duration-300 ease-out flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <span>Continue</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={logout}
                      className="py-2.5 px-4 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold text-xs sm:text-sm rounded-xl transition-all cursor-pointer"
                    >
                      Sign Out
                    </button>
                  </div>
                </div>
              )
            ) : (
              /* ======================================================== */
              /* SIGNED OUT: GOOGLE AT TOP -> "or" -> EMAIL OTP           */
              /* ======================================================== */
              <div className="space-y-4">
                <div className="space-y-1 text-center sm:text-left">
                  <h3 className="text-lg sm:text-2xl font-extrabold text-slate-900 tracking-tight">
                    Sign In to Green Fibre B2B
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-500">
                    Sign in with Google or Email OTP to access your B2B account.
                  </p>
                </div>

                {/* 1) Continue with Google at the top */}
                <div className="space-y-2">
                  {googleClientId ? (
                    <div className="flex justify-center min-h-[44px]">
                      <div ref={googleBtnRef} />
                    </div>
                  ) : (
                    <div className="w-full py-2.5 px-4 rounded-xl border border-slate-200 bg-slate-50 text-center text-xs text-slate-500">
                      Google Sign-In unavailable (missing NEXT_PUBLIC_GOOGLE_CLIENT_ID)
                    </div>
                  )}
                </div>

                {/* 2) Divider: "or" */}
                <div className="relative flex items-center">
                  <div className="flex-grow border-t border-slate-200" />
                  <span className="flex-shrink mx-3 text-xs uppercase tracking-wider text-slate-400 font-semibold">
                    or
                  </span>
                  <div className="flex-grow border-t border-slate-200" />
                </div>

                {/* 3) Email field + Continue with Email OTP */}
                {otpStep === "email" ? (
                  <form noValidate onSubmit={handleRequestLoginOtp} className="space-y-3">
                    <div className="space-y-1">
                      <label
                        htmlFor="b2b-otp-email"
                        className="block text-[11px] font-bold uppercase tracking-wider text-slate-700"
                      >
                        Corporate Work Email
                      </label>
                      <div className="relative flex items-center">
                        <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none" />
                        <input
                          id="b2b-otp-email"
                          type="email"
                          inputMode="email"
                          autoComplete="email"
                          required
                          disabled={isLoading}
                          placeholder="name@company.com"
                          value={email}
                          onBlur={() => setEmail((prev) => cleanEmailString(prev))}
                          onChange={(e) => setEmail(e.target.value)}
                          className="w-full text-[16px] sm:text-sm pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder:text-slate-400 focus:bg-white focus:ring-2 focus:ring-[#16a34a]/20 focus:border-[#16a34a] outline-none transition-all"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={isLoading}
                      className="w-full py-3 px-4 bg-[#23452F] hover:bg-[#2F5A3E] text-[#F5EDDC] font-bold text-xs sm:text-sm rounded-xl shadow-md hover:shadow-lg transition-all duration-300 ease-out active:scale-[0.98] flex items-center justify-center gap-2 cursor-pointer"
                    >
                      {isLoading ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>{loadingText || "Sending OTP..."}</span>
                        </>
                      ) : (
                        <>
                          <span>Continue with Email OTP</span>
                          <ArrowRight className="w-4 h-4" />
                        </>
                      )}
                    </button>
                  </form>
                ) : (
                  <form noValidate onSubmit={handleVerifyLoginOtp} className="space-y-3">
                    <div className="space-y-1">
                      <div className="flex items-center justify-between">
                        <label
                          htmlFor="b2b-otp-code"
                          className="block text-[11px] font-bold uppercase tracking-wider text-slate-700"
                        >
                          6-Digit Verification Code
                        </label>
                        <button
                          type="button"
                          onClick={() => {
                            setOtpStep("email");
                            setOtpCode("");
                            setErrorMessage("");
                          }}
                          className="text-xs font-semibold text-[#16a34a] hover:underline cursor-pointer"
                        >
                          Change email
                        </button>
                      </div>
                      <input
                        id="b2b-otp-code"
                        type="text"
                        inputMode="numeric"
                        maxLength={6}
                        required
                        disabled={isLoading}
                        placeholder="Enter 6-digit OTP"
                        value={otpCode}
                        onChange={(e) =>
                          setOtpCode(e.target.value.replace(/\D/g, "").slice(0, 6))
                        }
                        className="w-full text-center tracking-[0.3em] font-mono text-base py-2.5 px-4 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white focus:ring-2 focus:ring-[#16a34a]/20 focus:border-[#16a34a] outline-none"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={isLoading}
                      className="w-full py-3 px-4 bg-[#23452F] hover:bg-[#2F5A3E] text-[#F5EDDC] font-bold text-xs sm:text-sm rounded-xl shadow-md transition-all duration-300 ease-out flex items-center justify-center gap-2 cursor-pointer"
                    >
                      {isLoading ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>{loadingText || "Verifying..."}</span>
                        </>
                      ) : (
                        <span>Verify &amp; Sign In</span>
                      )}
                    </button>

                    <button
                      type="button"
                      disabled={resendCooldown > 0 || isLoading}
                      onClick={handleRequestLoginOtp}
                      className="w-full text-xs font-semibold text-slate-600 hover:text-[#16a34a] disabled:opacity-50 cursor-pointer"
                    >
                      {resendCooldown > 0
                        ? `Resend code in ${resendCooldown}s`
                        : "Resend OTP"}
                    </button>
                  </form>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
