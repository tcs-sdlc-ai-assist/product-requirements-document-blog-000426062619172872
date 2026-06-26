// ============================================================
// Blog Platform — Shared TypeScript Types
// Mirrors the API contract at code/contract/API_CONTRACT.md
// ============================================================

// ---- Role ----
export type Role = 'admin' | 'viewer';

// ---- API Error ----
export interface ApiError {
  error: string;
  status: number;
}

// ---- User ----
export interface User {
  id: string;
  displayName: string;
  username: string;
  role: Role;
  isSeeded: boolean;
  createdAt: string; // ISO 8601 UTC
}

// ---- Auth User (login / me responses — no isSeeded, no createdAt) ----
export interface AuthUser {
  id: string;
  displayName: string;
  username: string;
  role: Role;
}

// ---- Register User (register response — no isSeeded) ----
export interface RegisterUser {
  id: string;
  displayName: string;
  username: string;
  role: Role;
  createdAt: string; // ISO 8601 UTC
}

// ---- Post ----
export interface Post {
  id: string;
  title: string;
  content: string;
  authorId: string;
  authorName: string;
  createdAt: string; // ISO 8601 UTC
  updatedAt: string; // ISO 8601 UTC
}

// ---- Stats ----
export interface Stats {
  totalPosts: number;
  totalUsers: number;
  totalAdmins: number;
  totalViewers: number;
}

// ---- Request Bodies ----

export interface LoginRequest {
  username: string;
  password: string;
}

export interface RegisterRequest {
  displayName: string;
  username: string;
  password: string;
  confirmPassword: string;
}

export interface UserCreateRequest {
  displayName: string;
  username: string;
  password: string;
  role: Role;
}

export interface PostCreateRequest {
  title: string;   // 1–200 chars
  content: string; // 1–50000 chars
}

export interface PostUpdateRequest {
  title: string;   // 1–200 chars
  content: string; // 1–50000 chars
}
