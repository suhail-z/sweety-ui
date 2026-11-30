import { beforeEach, expect, it, vi } from 'vitest';
import { getReport } from '../api/reportsApi';
import { authenticatedRequest } from '../../../utils/auth';

vi.mock('../../../utils/auth', async importOriginal => ({
  ...await importOriginal<typeof import('../../../utils/auth')>(),
  authenticatedRequest: vi.fn(),
}));

const request = vi.mocked(authenticatedRequest);
beforeEach(() => { request.mockReset(); });

it('sends the report date, timezone and abort signal through the authenticated client', async () => {
  const signal = new AbortController().signal;
  request.mockResolvedValueOnce(Response.json({ report: 'month-to-date' }));
  await expect(getReport('month-to-date', '2026-11-04', signal)).resolves.toEqual({ report: 'month-to-date' });
  expect(request).toHaveBeenCalledWith('/api/reports/month-to-date?date=2026-11-04', {
    signal,
    headers: { 'X-Client-Time-Zone': Intl.DateTimeFormat().resolvedOptions().timeZone },
  });
});

it('shows the server validation message and maps other failures to the generic message', async () => {
  request.mockResolvedValueOnce(Response.json({ error: { message: 'Date cannot be in the future.' } }, { status: 400 }));
  await expect(getReport('daily')).rejects.toThrow('Date cannot be in the future.');
  request.mockResolvedValueOnce(new Response(null, { status: 500 }));
  await expect(getReport('daily')).rejects.toThrow('Something went wrong. Try again.');
  request.mockRejectedValueOnce(new Error('Network error'));
  await expect(getReport('daily')).rejects.toThrow('Something went wrong. Try again.');
});
