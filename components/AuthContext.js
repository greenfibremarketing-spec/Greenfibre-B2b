"use client";

import { createContext, useContext, useEffect, useState, useCallback } from "react";
import {
  clearLegacyClientStorage,
  loginB2B,
  registerB2B,
  verifySignupOtp as verifySignupOtpApi,
  resendSignupOtp as resendSignupOtpApi,
  requestLoginOtp as requestLoginOtpApi,
  verifyLoginOtp as verifyLoginOtpApi,
  loginWithGoogle as loginWithGoogleApi,
  sendForgotPasswordOtp as sendForgotPasswordOtpApi,
  resetPassword as resetPasswordApi,
  submitBusinessDetails as submitBusinessDetailsApi,
  fetchB2BProfile,
  refreshB2BToken,
  logoutB2B,
} from "@/lib/auth";

const AuthContext = createContext(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    clearLegacyClientStorage();
    async function initAuth() {
      try {
        const freshUser = await fetchB2BProfile();
        setUser(freshUser || null);
      } catch {
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    }
    initAuth();
  }, []);

  // Periodic session refresh every 12 hours when signed in
  useEffect(() => {
    if (!user) return;
    const interval = setInterval(async () => {
      const refreshedUser = await refreshB2BToken();
      if (refreshedUser) {
        setUser(refreshedUser);
      }
    }, 12 * 60 * 60 * 1000);
    return () => clearInterval(interval);
  }, [user]);

  const login = useCallback(async (credentials) => {
    setIsLoading(true);
    try {
      const result = await loginB2B(credentials);
      setUser(result.user);
      setIsLoading(false);
      return result;
    } catch (err) {
      setIsLoading(false);
      throw err;
    }
  }, []);

  const register = useCallback(async (userData) => {
    return await registerB2B(userData);
  }, []);

  const verifySignupOtp = useCallback(async (params) => {
    setIsLoading(true);
    try {
      const result = await verifySignupOtpApi(params);
      setUser(result.user);
      setIsLoading(false);
      return result;
    } catch (err) {
      setIsLoading(false);
      throw err;
    }
  }, []);

  const resendSignupOtp = useCallback(async (params) => {
    return await resendSignupOtpApi(params);
  }, []);

  const requestLoginOtp = useCallback(async (params) => {
    return await requestLoginOtpApi(params);
  }, []);

  const verifyLoginOtp = useCallback(async (params) => {
    setIsLoading(true);
    try {
      const result = await verifyLoginOtpApi(params);
      setUser(result.user);
      setIsLoading(false);
      return result;
    } catch (err) {
      setIsLoading(false);
      throw err;
    }
  }, []);

  const loginWithGoogle = useCallback(async (credential) => {
    setIsLoading(true);
    try {
      const result = await loginWithGoogleApi(credential);
      setUser(result.user);
      setIsLoading(false);
      return result;
    } catch (err) {
      setIsLoading(false);
      throw err;
    }
  }, []);

  const sendForgotPasswordOtp = useCallback(async (params) => {
    return await sendForgotPasswordOtpApi(params);
  }, []);

  const resetPassword = useCallback(async (params) => {
    return await resetPasswordApi(params);
  }, []);

  const submitBusinessDetails = useCallback(async (details) => {
    const result = await submitBusinessDetailsApi(details);
    if (result.user) {
      setUser((prev) => ({ ...(prev || {}), ...result.user }));
    }
    return result;
  }, []);

  const logout = useCallback(async () => {
    await logoutB2B();
    setUser(null);
    if (typeof window !== "undefined") {
      window.location.href = "/login";
    }
  }, []);

  const refreshProfile = useCallback(async () => {
    const freshUser = await fetchB2BProfile();
    setUser(freshUser || null);
    return freshUser;
  }, []);

  const verificationStatus =
    user?.verificationStatus ||
    user?.b2bProfile?.verificationStatus ||
    "pending";

  const isB2BVerified = Boolean(
    user?.isB2BVerified && verificationStatus === "verified"
  );

  const needsBusinessDetails = Boolean(
    user &&
      (user.needsBusinessDetails ||
        !user.companyName ||
        !user.phone ||
        !(user.fullName || user.full_name))
  );

  const value = {
    user,
    isAuthenticated: Boolean(user),
    isB2BVerified,
    verificationStatus,
    needsBusinessDetails,
    isLoading,
    login,
    register,
    verifySignupOtp,
    resendSignupOtp,
    requestLoginOtp,
    verifyLoginOtp,
    loginWithGoogle,
    sendForgotPasswordOtp,
    resetPassword,
    submitBusinessDetails,
    logout,
    refreshProfile,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
