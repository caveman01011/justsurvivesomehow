import { useCallback, useEffect, useState } from "react";
import { apiFetch } from "../api.js";

// Custom hook (chapter 2): load one API path with loading and error states.
// Pass null to skip the call (e.g. while an id is not known yet).
// setData lets a page show its own changes without loading again.
export function useFetch(path) {
  // The answer is saved with the path it belongs to. While a new path is
  // loading, the old answer is not shown.
  const [result, setResult] = useState({ path: null, data: null, error: null });

  useEffect(() => {
    if (path === null) return;
    // Cleanup: a request still running when the path changes or the page
    // closes is cancelled, so it can't overwrite newer data.
    const controller = new AbortController();

    apiFetch(path, { signal: controller.signal })
      .then((data) => setResult({ path, data, error: null }))
      .catch((err) => {
        if (err.name === "AbortError") return;
        setResult({ path, data: null, error: err.message });
      });

    return () => controller.abort();
  }, [path]);

  const setData = useCallback((data) => setResult((r) => ({ ...r, data })), []);

  const current = path !== null && result.path === path;
  return {
    data: current ? result.data : null,
    loading: path !== null && !current,
    error: current ? result.error : null,
    setData,
  };
}
