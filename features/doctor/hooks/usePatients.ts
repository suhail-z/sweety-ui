import { useEffect, useState } from 'react';
import { getPatients, type PatientList } from '../api/doctorApi';

export function usePatients(page: number, search: string) {
  const [result, setResult] = useState<PatientList>();
  const [status, setStatus] = useState({ loading: true, error: '' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setStatus({ loading: true, error: '' });
    const params = new URLSearchParams({ page: String(page), limit: '10' });
    if (search) params.set('search', search);
    getPatients(params, controller.signal).then(data => {
      if (controller.signal.aborted) return;
      setResult(data);
      setStatus({ loading: false, error: '' });
    }).catch(error => {
      if (!controller.signal.aborted) setStatus({ loading: false, error: error.message });
    });
    return () => controller.abort();
  }, [page, search, attempt]);

  return { result, ...status, retry: () => setAttempt(value => value + 1) };
}
