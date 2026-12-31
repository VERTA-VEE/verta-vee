import { useEffect, useState } from 'react';

// Runs an async function, and tells you if it is loading, failed, or slow (server waking up).
export function useFetch(fn, deps = []) {
  const [state, setState] = useState({ loading: true, data: null, error: null, slow: false });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let alive = true;
    setState((s) => ({ ...s, loading: true, error: null, slow: false }));
    const timer = setTimeout(() => alive && setState((s) => (s.loading ? { ...s, slow: true } : s)), 4000);
    fn()
      .then((data) => alive && setState({ loading: false, data, error: null, slow: false }))
      .catch((error) => alive && setState({ loading: false, data: null, error, slow: false }))
      .finally(() => clearTimeout(timer));
    return () => { alive = false; clearTimeout(timer); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, attempt]);

  return { ...state, retry: () => setAttempt((n) => n + 1) };
}
