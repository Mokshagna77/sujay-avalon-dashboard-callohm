// src/hooks/useData.js
// Custom hooks — swap mock data for real API calls by setting REACT_APP_API_URL

import { useState, useEffect } from "react";
import { MOCK_MODE } from "../api/callohm";
import * as mock from "../api/mockData";
import * as api from "../api/callohm";

function useAsync(asyncFn, mockValue, deps = []) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    const run = MOCK_MODE
      ? Promise.resolve(mockValue)
      : asyncFn().catch((e) => {
          console.warn("[useAsync] API request failed, falling back to mock data:", e);
          if (mockValue !== undefined) return mockValue;
          throw e;
        });
    run
      .then((d) => { if (!cancelled) { setData(d); setLoading(false); } })
      .catch((e) => { if (!cancelled) { setError(e.message); setLoading(false); } });
    return () => { cancelled = true; };
    // eslint-disable-next-line
  }, deps);

  return { data, loading, error };
}

export function useSummary() {
  return useAsync(api.fetchSummary, mock.MOCK_SUMMARY);
}

export function useCalls(date = "today") {
  return useAsync(() => api.fetchCalls(date), { calls: mock.MOCK_CALLS }, [date]);
}

export function useLeads() {
  return useAsync(api.fetchLeads, { leads: [] });
}

export function useAnalytics(range = "month") {
  return useAsync(() => api.fetchAnalytics(range), mock.MOCK_ANALYTICS, [range]);
}

export function usePipeline() {
  // Pipeline is derived from leads in real mode; mock returns static data
  return useAsync(api.fetchLeads, mock.MOCK_PIPELINE);
}
