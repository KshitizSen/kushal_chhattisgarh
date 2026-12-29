import { useCallback, useEffect, useState } from 'react';
import { getApiError } from '../utils/vtUtils';

/**
 * Runs a memoized (useCallback) fetcher and re-runs it when the fetcher changes or reload() is called.
 */
const useVtRequest = (fetcher) => {
  const [tick, setTick] = useState(0);
  const [result, setResult] = useState(null);

  useEffect(() => {
    let active = true;
    fetcher().then(
      (data) => active && setResult({ fetcher, tick, data }),
      (error) => active && setResult({ fetcher, tick, error: getApiError(error) }),
    );
    return () => { active = false; };
  }, [fetcher, tick]);

  const loading = !result || result.fetcher !== fetcher || result.tick !== tick;
  const reload = useCallback(() => setTick((current) => current + 1), []);

  return { data: result?.data, error: loading ? null : result.error, loading, reload };
};

export default useVtRequest;
