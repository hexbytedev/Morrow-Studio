"use client";

import { useCallback } from "react";
import { keepPreviousData, useQuery, type QueryKey } from "@tanstack/react-query";
import type { ApiError } from "./error";

export interface UseApiResult<T> {
  data: T | null;
  error: ApiError | null;
  /** True while a request runs, also a background one. */
  isLoading: boolean;
  /** Run the request again (keeps the current data while loading). */
  reload: () => void;
}

/**
 * A query on the backend, cached by TanStack Query under `key` (see `qk`).
 * Keeps the old data on screen while the key changes.
 *
 *   const { data, error, isLoading, reload } = useApi(qk.me(), api.me.get);
 */
export function useApi<T>(
  key: QueryKey,
  fn: () => Promise<T>,
  { enabled = true }: { enabled?: boolean } = {}
): UseApiResult<T> {
  const query = useQuery<T, ApiError>({
    queryKey: key,
    queryFn: fn,
    enabled,
    placeholderData: keepPreviousData,
  });
  const { refetch } = query;
  const reload = useCallback(() => void refetch(), [refetch]);

  return {
    data: query.data ?? null,
    error: query.error,
    isLoading: query.isFetching,
    reload,
  };
}
