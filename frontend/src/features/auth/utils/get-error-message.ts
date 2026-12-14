import { ApiError } from "@/services/api-client";

// Uses the message sent by the API when there is one. The API answers errors
// with { statusCode, message }, where message is a string or, for a form
// with several invalid fields, a list of strings: the first one is shown.
export function getErrorMessage(error: unknown, fallback: string) {
  if (
    !(error instanceof ApiError) ||
    typeof error.body !== "object" ||
    error.body === null ||
    !("message" in error.body)
  ) {
    return fallback;
  }

  const { message } = error.body;
  const first: unknown = Array.isArray(message) ? message[0] : message;

  return typeof first === "string" && first !== "" ? first : fallback;
}
