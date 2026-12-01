"use client";

import { useEffect, useState } from "react";

import { ApiError } from "./api";

export type RequestState<T> =
  | { status: "loading" }
  | { status: "error"; error: ApiError }
  | { status: "success"; data: T };

export function toApiError(error: unknown): ApiError {
  return error instanceof ApiError
    ? error
    : new ApiError(0, "UNKNOWN_ERROR", "Something went wrong.");
}

/**
 * Runs `load` and tracks its loading, error and success states.
 * Wrap `load` in useCallback: a new function means a new request.
 */
export function useRequest<T>(load: () => Promise<T>) {
  const [attempt, setAttempt] = useState(0);
  const [settled, setSettled] = useState<{
    load: () => Promise<T>;
    attempt: number;
    state: RequestState<T>;
  }>();

  useEffect(() => {
    let current = true; // ignore replies to requests that were replaced
    const settle = (state: RequestState<T>) => {
      if (current) setSettled({ load, attempt, state });
    };
    load().then(
      (data) => settle({ status: "success", data }),
      (error) => settle({ status: "error", error: toApiError(error) }),
    );
    return () => {
      current = false;
    };
  }, [load, attempt]);

  // never show the previous request's result for the current one
  const state: RequestState<T> =
    settled && settled.load === load && settled.attempt === attempt
      ? settled.state
      : { status: "loading" };

  return { state, reload: () => setAttempt((n) => n + 1) };
}
