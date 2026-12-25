import { useCallback, useEffect, useState } from "react";

// Loads data whenever `key` changes. The previous data stays on screen while the next request runs.
export default function useApi(fetcher, key) {
  const [state, setState] = useState({ data: null, loading: true, error: "", status: null });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let ignore = false;
    setState((s) => ({ ...s, loading: true, error: "", status: null }));
    fetcher()
      .then((data) => {
        if (!ignore) setState({ data, loading: false, error: "", status: 200 });
      })
      .catch((err) => {
        if (!ignore) {
          setState((s) => ({
            ...s,
            loading: false,
            error: err.userMessage || "Something went wrong. Please try again.",
            status: err.response?.status ?? 0,
          }));
        }
      });
    return () => {
      ignore = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, attempt]);

  const retry = useCallback(() => setAttempt((a) => a + 1), []);
  return { ...state, retry };
}