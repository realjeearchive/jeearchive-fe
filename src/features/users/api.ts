// src/features/users/api.ts

import { api } from "@/lib/api/client";

// --- TYPES ---
export interface StageNumberResponse {
  message: string;
  data: number;
  success?: boolean;
}

export interface Stage1Input {
  className: string;
}

export interface Stage2Input {
  category: string;
  gender: string;
}

export interface Stage3Input {
  countryCode: string;
  mobileNumber: number;
}

// 🔥 NEW: Update Profile Input matching your Postman payload
export interface UpdateProfileInput {
  name: string;
  mobileNumber: number;
  countryCode: string;
  gender: string;
  category: string;
  className: string;
}

export interface GenericSuccessResponse {
  message: string;
  success?: boolean;
}

export interface StudentProfile {
  id: string;
  name: string;
  email: string;
  className?: string;
  class?: string; // Sometimes returned as 'class' by backend GET request
  category?: string;
  gender?: string;
  mobileNumber?: number | string;
  countryCode?: string;
  stageNumber: number;
}

export interface ProfileResponse {
  data: StudentProfile;
  message?: string;
}

// --- API REQUESTS ---

export async function getStageNumberRequest() {
  return api.get<StageNumberResponse>("/user/stageNumber");
}

export async function submitStage1Request(payload: Stage1Input) {
  return api.post<GenericSuccessResponse>("/user/stage1", payload);
}

export async function submitStage2Request(payload: Stage2Input) {
  return api.post<GenericSuccessResponse>("/user/stage2", payload);
}

export async function submitStage3Request(payload: Stage3Input) {
  return api.post<GenericSuccessResponse>("/user/stage3", payload);
}

export async function getStudentProfileRequest() {
  return api.get<ProfileResponse>("/user/get");
}

// 🔥 NEW: Update Profile Request
export async function updateProfileRequest(payload: UpdateProfileInput) {
  return api.post<GenericSuccessResponse>("/user/update", payload);
}