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

// The session comes back as an HttpOnly cookie, which the browser keeps and
// sends by itself: no token is read or stored here.
export function login(credentials: LoginRequest): Promise<void> {
  return apiFetch<void>("/auth/login", {
    method: "POST",
    body: credentials,
  });
}

// Ends the session on the API, which also clears the cookie.
export function logout(): Promise<void> {
  return apiFetch<void>("/auth/logout", { method: "POST" });
}
