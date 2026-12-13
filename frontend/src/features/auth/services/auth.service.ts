import { apiFetch } from "@/services/api-client";

export type LoginRequest = {
  email: string;
  password: string;
};

export type RegisterRequest = {
  name: string;
  email: string;
  password: string;
};

export function register(data: RegisterRequest): Promise<void> {
  return apiFetch<void>("/users", {
    method: "POST",
    body: data,
  });
}

// The session is expected to come back as an httpOnly cookie, so no token
// is read or stored here. Revisit when the backend auth contract exists.
export function login(credentials: LoginRequest): Promise<void> {
  return apiFetch<void>("/auth/login", {
    method: "POST",
    body: credentials,
  });
}
