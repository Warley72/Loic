import { QueryClient, isServer } from "@tanstack/react-query";

function makeQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        // Avoids refetching on the client right after server rendering.
        staleTime: 60 * 1000,
      },
    },
  });
}

let browserQueryClient: QueryClient | undefined;

export function getQueryClient() {
  // Server: a new client per request, so data never leaks between users.
  if (isServer) {
    return makeQueryClient();
  }

  // Browser: one client for the whole session.
  browserQueryClient ??= makeQueryClient();
  return browserQueryClient;
}
