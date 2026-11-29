import { useEffect, useMemo, useState } from 'react';
import { getReport } from '../api/reportsApi';
import { REPORT_ERROR } from '../reports.constants';
import type { ReportResponse, ReportType } from '../reports.types';

interface Result {
  request: object | null;
  data: ReportResponse | null;
  error: string | null;
}

export function useReport(type: ReportType, date: string, fetcher = getReport) {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<Result>({ request: null, data: null, error: null });
  const request = useMemo(() => ({ type, date, attempt }), [type, date, attempt]);

  useEffect(() => {
    const controller = new AbortController();
    fetcher(request.type, request.date, controller.signal).then(data => {
      if (!controller.signal.aborted) setResult({ request, data, error: null });
    }).catch(error => {
      if (!controller.signal.aborted) {
        setResult(previous => ({ ...previous, request, error: error.message || REPORT_ERROR }));
      }
    });
    return () => controller.abort();
  }, [request, fetcher]);

  const error = result.request === request ? result.error : null;
  const status = result.request !== request ? 'loading' : error ? 'error' : 'success';
  return { data: result.data, status, error, refetch: () => setAttempt(value => value + 1) } as const;
}
