import { useCallback, useEffect, useState } from 'react';

/**
 * Hook sederhana untuk memuat data dari API dengan status loading, error, dan reload.
 * @param {() => Promise<Array<Object>>} fetcher
 */
export function useApiData(fetcher) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const result = await fetcher();
      setData(result);
    } catch (err) {
      setError(err?.message || 'Gagal memuat data.');
    } finally {
      setLoading(false);
    }
  }, [fetcher]);

  useEffect(() => {
    load();
  }, [load]);

  return { data, loading, error, reload: load };
}
