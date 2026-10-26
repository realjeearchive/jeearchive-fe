// src/features/auth/api.ts
import { api, request, getRefreshToken } from "@/lib/api/client";
import type { SignupInput, LoginInput } from './schemas';

// --- TYPES ---
// Each wraps the backend's {message, data} envelope; callers read res.data.
export interface SignupResponse { message: string; }
export interface VerifyOtpResponse { message: string; data: { accessToken: string }; }
export interface LoginResponse { message: string; data: { accessToken: string }; }
export interface PasswordEmailVerificationResponse { message: string; }
export interface PasswordChangeResponse { message: string; }
export interface VerifyPasswordOtpResponse { message: string; data: { accessToken: string }; }
export interface RefreshTokenResponse { accessToken: string; message: string; }

// --- AUTH REQUESTS ---
export async function signupRequest(payload: SignupInput) {
  return api.post<SignupResponse>("/auth/signup", payload, { auth: false });
}

export async function verifyOtpRequest(params: { email: string; otp: string }) {
  return api.post<VerifyOtpResponse>("/auth/verifySignUpOTP", params, { auth: false });
}

export async function loginRequest(payload: LoginInput & { remberMe?: boolean }) {
  return api.post<LoginResponse>("/auth/login", payload, { auth: false });
}

export async function passwordEmailVerificationRequest(params: { email: string }) {
  return api.post<PasswordEmailVerificationResponse>("/auth/passwordEmailVerification", params, { auth: false });
}

export async function verifyPasswordOtpRequest(params: { email: string; otp: string }) {
  return api.post<VerifyPasswordOtpResponse>("/auth/verifyPasswordOTP", params, { auth: false });
}

export async function passwordChangeRequest(params: { password: string; accessToken: string }) {
  return request<PasswordChangeResponse>("/auth/passwordChange", {
    method: "POST",
    auth: false,
    headers: { Authorization: `Bearer ${params.accessToken}` },
    body: JSON.stringify({ password: params.password }),
  });
}

export async function refreshTokenRequest() {
  const accessToken = await getRefreshToken();
  return { accessToken, message: "Token refreshed" };
}

export async function googleLoginRequest(params: { idToken: string }) {
  return api.post<LoginResponse>("/auth/google", params, { auth: false });
}
