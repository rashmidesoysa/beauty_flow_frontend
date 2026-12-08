import { useCallback, useEffect, useState } from "react";

/**
 * Runs an async loader whenever `deps` change and tracks its result.
 * `loading` is derived (result key !== current key), so no state is set
 * synchronously inside the effect and stale responses are ignored.
 */
export function useAsync(loader, deps) {
  const [nonce, setNonce] = useState(0);
  const key = JSON.stringify([...deps, nonce]);
  const [result, setResult] = useState({ key: null, data: undefined, error: null });

  useEffect(() => {
    let alive = true;
    loader().then(
      (data) => alive && setResult({ key, data, error: null }),
      (error) => alive && setResult({ key, data: undefined, error }),
    );
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const reload = useCallback(() => setNonce((n) => n + 1), []);
  return { data: result.data, error: result.error, loading: result.key !== key, reload };
}
