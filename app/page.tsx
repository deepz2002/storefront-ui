"use client";

import { useCallback, useEffect, useState } from "react";

import { ApiStatus, type ApiStatusState } from "@/components/ApiStatus";
import { api, ApiError } from "@/lib/api";

export default function HomePage() {
  const [state, setState] = useState<ApiStatusState>({ kind: "loading" });

  const load = useCallback(async () => {
    setState({ kind: "loading" });
    try {
      const health = await api.get("/health");
      setState({ kind: "ready", database: health.database });
    } catch (error) {
      setState({
        kind: "error",
        message:
          error instanceof ApiError ? error.message : "Something went wrong.",
      });
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <>
      <h1>Welcome to ShopStream</h1>
      <ApiStatus state={state} onRetry={load} />
    </>
  );
}
