"use client";

import { useCallback, useEffect, useState } from "react";

const STORAGE_KEY = "shopstream.hybrid";

function read(): boolean | null {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    return saved === "true" ? true : saved === "false" ? false : null;
  } catch {
    return null;
  }
}

/**
 * The shopper's hybrid search choice: `undefined` until it has been read,
 * `null` if they have never chosen (the API's default then applies).
 */
export function useHybridPreference() {
  const [preference, setPreference] = useState<boolean | null>();

  useEffect(() => setPreference(read()), []);

  const choose = useCallback((hybrid: boolean) => {
    setPreference(hybrid);
    try {
      window.localStorage.setItem(STORAGE_KEY, String(hybrid));
    } catch {
      // the choice lasts until the page is closed
    }
  }, []);

  return [preference, choose] as const;
}
