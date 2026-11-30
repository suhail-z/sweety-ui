import { authenticatedRequest, authError } from '../../../utils/auth';
import { REPORT_ERROR } from '../reports.constants';
import type { ReportResponse, ReportType } from '../reports.types';

export async function getReport(type: ReportType, date?: string, signal?: AbortSignal): Promise<ReportResponse> {
  const query = date ? `?${new URLSearchParams({ date })}` : '';
  const response = await authenticatedRequest(`/api/reports/${type}${query}`, {
    signal,
    headers: { 'X-Client-Time-Zone': Intl.DateTimeFormat().resolvedOptions().timeZone },
  }).catch(() => {
    throw new Error(REPORT_ERROR);
  });
  if (response.status === 400) throw await authError(response, REPORT_ERROR);
  if (!response.ok) throw new Error(REPORT_ERROR);
  return response.json().catch(() => { throw new Error(REPORT_ERROR); });
}
