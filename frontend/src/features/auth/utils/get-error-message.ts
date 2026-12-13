import { ApiError } from "@/services/api-client";

// Uses the message sent by the API ({ error: "..." }) when there is one.
export function getErrorMessage(error: unknown, fallback: string) {
  if (
    error instanceof ApiError &&
    typeof error.body === "object" &&
    error.body !== null &&
    "error" in error.body &&
    typeof error.body.error === "string"
  ) {
    return error.body.error;
  }

  return fallback;
}
