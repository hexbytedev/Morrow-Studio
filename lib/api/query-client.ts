import { QueryClient } from "@tanstack/react-query";
import { ApiError } from "./error";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      refetchOnWindowFocus: false,
      // The API allows 100 requests a minute: only repeat what may work next time.
      retry: (count, error) =>
        count < 1 && error instanceof ApiError && (error.status === 0 || error.status >= 500),
    },
  },
});
