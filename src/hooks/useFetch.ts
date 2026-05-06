"use client";

import { useState, useEffect, useCallback } from "react";
import { useAuth } from "@/contexts/AuthContext";

interface UseFetchOptions {
  requireAuth?: boolean;
}

export function useFetch<T>(
  url: string,
  options?: UseFetchOptions & RequestInit
) {
  const { getIdToken } = useAuth();
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const { requireAuth = false, ...fetchOptions } = options ?? {};

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const headers: HeadersInit = { "Content-Type": "application/json" };
      if (requireAuth) {
        const token = await getIdToken();
        if (token) {
          (headers as Record<string, string>)["Authorization"] = `Bearer ${token}`;
        }
      }
      const res = await fetch(url, { ...fetchOptions, headers });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Request failed");
      setData(json.data ?? json);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  }, [url, requireAuth, getIdToken]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    void fetchData();
  }, [fetchData]);

  return { data, loading, error, refetch: fetchData };
}
