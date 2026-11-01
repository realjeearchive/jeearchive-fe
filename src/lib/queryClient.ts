import { QueryClient } from "@tanstack/react-query";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60_000,
      // The API client already retries GETs on network errors and 5xx with
      // backoff (src/lib/api/client.ts). Retrying again here multiplied that
      // into ~12 requests per failure, and also retried 429s and 4xx.
      retry: false,
      // Students switch tabs constantly mid-practice; refetching every query
      // (including large chapter payloads) on each focus was pure waste.
      refetchOnWindowFocus: false,
    },
  },
});
