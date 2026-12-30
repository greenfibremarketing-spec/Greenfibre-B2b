// Green Fibre B2B Authentication Client Helpers
// All sessions are backed by HttpOnly Secure cookies via /api/auth/* (shared backend).

export function sanitizeEmail(val) {
  if (!val) return "";
  let clean = String(val).trim().toLowerCase();
  clean = clean.replace(/,([a-zA-Z0-9-]+)/g, ".$1");
  clean = clean.replace(/,/g, ".");
  return clean;
}

export function sanitizeRedirectPath(raw) {
  if (typeof raw !== "string") return "/";
  const trimmed = raw.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//") || trimmed.startsWith("/\\")) {
    return "/";
  }
  return trimmed;
}

// Legacy cleanup: ensure no old tokens remain in localStorage
export const clearLegacyClientStorage = () => {
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem("b2b_token");
    localStorage.removeItem("b2b_user");
  } catch {}
};

async function postAuth(path, payload = {}) {
  const res = await fetch(`/api/auth/${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify(payload),
  });
  const data = await res.json().catch(() => ({}));
  if (res.ok && data.success !== false) {
    return data;
  }
  const err = new Error(data.message || data.error || `Request failed (${res.status})`);
  err.code = data.code;
  err.retryAfterSeconds = data.retryAfterSeconds;
  throw err;
}

export async function registerB2B(userData) {
  const email = sanitizeEmail(userData.email);
  const payload = {
    fullName: (userData.fullName || userData.full_name || "").trim(),
    full_name: (userData.fullName || userData.full_name || "").trim(),
    companyName: (userData.companyName || "").trim(),
    email,
    phone: (userData.phone || "").trim(),
    businessType: userData.businessType || "Corporate Gifting & HR",
    gstin: (userData.gstin || "").trim().toUpperCase(),
    password: userData.password,
    rememberMe: Boolean(userData.rememberMe ?? true),
  };
  const data = await postAuth("register", payload);
  return {
    success: true,
    requiresEmailVerification: true,
    message: data.message || "Verification code sent to your email.",
  };
}

export async function verifySignupOtp({ email, otp }) {
  const data = await postAuth("verify-otp", {
    email: sanitizeEmail(email),
    otp: String(otp).trim(),
  });
  return {
    success: true,
    user: data.user,
    message: data.message || "Email verified successfully",
  };
}

export async function resendSignupOtp({ email }) {
  const data = await postAuth("resend-otp", {
    email: sanitizeEmail(email),
  });
  return {
    success: true,
    message: data.message || "Verification code resent",
  };
}

export async function requestLoginOtp({ email }) {
  const data = await postAuth("otp/request", {
    email: sanitizeEmail(email),
  });
  return {
    success: true,
    cooldownSeconds: data.cooldownSeconds || 20,
    message: data.message || "OTP sent to your email",
  };
}

export async function verifyLoginOtp({ email, otp }) {
  const data = await postAuth("otp/verify", {
    email: sanitizeEmail(email),
    otp: String(otp).trim(),
  });
  return {
    success: true,
    user: data.user,
    message: data.message || "Signed in successfully",
  };
}

export async function loginWithGoogle(credential) {
  const data = await postAuth("google", { credential });
  return {
    success: true,
    user: data.user,
    message: data.message || "Signed in with Google",
  };
}

export async function loginB2B(credentials) {
  const data = await postAuth("login", {
    email: sanitizeEmail(credentials.email),
    password: credentials.password,
    rememberMe: Boolean(credentials.rememberMe ?? true),
  });
  return {
    success: true,
    user: data.user,
    message: data.message || "Sign in successful",
  };
};

export async function sendForgotPasswordOtp({ email }) {
  const data = await postAuth("forgot-password", {
    email: sanitizeEmail(email),
  });
  return {
    success: true,
    message: data.message || "Password reset OTP sent to your email.",
  };
}

export async function resetPassword({ email, otp, newPassword }) {
  const data = await postAuth("reset-password", {
    email: sanitizeEmail(email),
    otp: String(otp).trim(),
    newPassword,
  });
  return {
    success: true,
    message: data.message || "Password reset successfully",
  };
}

export async function submitBusinessDetails(details) {
  const res = await fetch("/api/auth/b2b/profile", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({
      fullName: (details.fullName || "").trim(),
      companyName: (details.companyName || "").trim(),
      phone: (details.phone || "").trim(),
      businessType: details.businessType || "Corporate Gifting & HR",
      gstin: (details.gstin || "").trim().toUpperCase(),
    }),
  });
  const data = await res.json().catch(() => ({}));
  if (res.ok && data.success !== false) {
    return {
      success: true,
      user: data.user,
      b2bProfile: data.b2bProfile,
      message: data.message || "Business details submitted for admin approval.",
    };
  }
  throw new Error(data.message || "Could not update business details.");
}

export async function fetchB2BProfile() {
  try {
    const res = await fetch("/api/auth/me", {
      method: "GET",
      credentials: "include",
      cache: "no-store",
    });
    if (res.ok) {
      const data = await res.json();
      return data.user || null;
    }
    return null;
  } catch {
    return null;
  }
}

export async function refreshB2BToken() {
  try {
    const res = await fetch("/api/auth/refresh-token", {
      method: "POST",
      credentials: "include",
    });
    if (res.ok) {
      const data = await res.json();
      return data.user || null;
    }
    return null;
  } catch {
    return null;
  }
}

export async function logoutB2B() {
  try {
    await fetch("/api/auth/logout", {
      method: "POST",
      credentials: "include",
    });
  } catch {}
  clearLegacyClientStorage();
}
