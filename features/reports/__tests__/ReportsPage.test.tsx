import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactNode } from 'react';
import { beforeEach, expect, it, vi } from 'vitest';
import ReportsPage from '../ReportsPage';
import { getReport } from '../api/reportsApi';
import { formatReportDate, localToday } from '../reports.format';
import type { ReportResponse, ReportType } from '../reports.types';
import WorkspaceGate from '../../../components/WorkspaceGate';
import { AuthProvider } from '../../../components/AuthContext';
import { workspaceUser } from '../../../utils/auth';

const router = vi.hoisted(() => ({ push: vi.fn(), replace: vi.fn() }));
vi.mock('next/navigation', async () => {
  const { useSyncExternalStore } = await import('react');
  return {
    useRouter: () => router,
    useSearchParams: () => new URLSearchParams(useSyncExternalStore(
      callback => {
        window.addEventListener('popstate', callback);
        return () => window.removeEventListener('popstate', callback);
      },
      () => window.location.search,
    )),
  };
});
vi.mock('next/link', () => ({
  default: ({ children, ...props }: { children: ReactNode; href: string }) => <a {...props}>{children}</a>,
}));
vi.mock('../api/reportsApi', () => ({ getReport: vi.fn() }));
vi.mock('../../../utils/auth', () => ({ workspaceUser: vi.fn() }));

const request = vi.mocked(getReport);
const date = '2026-11-04';

function report(type: ReportType = 'daily'): ReportResponse {
  return {
    report: type, selectedDate: date, period: { from: date, to: date, label: 'API period label' },
    isEmpty: false, summary: { count: 2, highest: 131, lowest: 110, average: 120.5 },
    readings: [
      { id: '1', readingDate: date, slot: 'MORNING_FASTING', slotLabel: 'Morning fasting', valueMgDl: 131 },
      { id: '2', readingDate: date, slot: 'AFTER_LUNCH', slotLabel: 'After lunch', valueMgDl: 110 },
    ],
  };
}

function deferred<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>(done => { resolve = done; });
  return { promise, resolve };
}

beforeEach(() => {
  vi.resetAllMocks();
  const replace = window.history.replaceState.bind(window.history);
  replace(null, '', '/reports?type=daily&date=' + date);
  for (const method of ['pushState', 'replaceState'] as const) {
    const navigate = History.prototype[method].bind(window.history);
    vi.spyOn(window.history, method).mockImplementation((data, unused, url?: string | URL | null) => {
      navigate(data, unused, url);
      window.dispatchEvent(new PopStateEvent('popstate'));
    });
  }
  request.mockImplementation(async type => report(type));
});

it('falls back for invalid URL parameters and restores a shared report URL', async () => {
  window.history.replaceState(null, '', '/reports?type=bad&date=2026-02-30');
  const { unmount } = render(<ReportsPage />);
  await screen.findByRole('heading', { name: 'Daily report' });
  expect(request).toHaveBeenLastCalledWith('daily', localToday(), expect.any(AbortSignal));
  unmount();

  window.history.replaceState(null, '', '/reports?type=previous-month&date=' + date);
  render(<ReportsPage />);
  await screen.findByRole('heading', { name: 'Previous month report' });
  expect(request).toHaveBeenLastCalledWith('previous-month', date, expect.any(AbortSignal));
  expect(screen.queryByRole('heading', { name: 'Readings on this day' })).toBeNull();
});

it('shows API stats, period, and readings in API order and announces completion', async () => {
  render(<ReportsPage />);
  const table = await screen.findByRole('table');
  expect(within(table).getAllByRole('row').slice(1).map(row => within(row).getAllByRole('cell')[0].textContent))
    .toEqual(['Morning fasting', 'After lunch']);
  expect(screen.getByText('API period label')).toBeTruthy();
  for (const value of ['131', '110', '120.5', '2']) {
    expect(screen.getAllByText(value).some(element => element.tagName === 'DD')).toBe(true);
  }
  expect(screen.getByText('Daily report loaded, 2 readings').getAttribute('aria-live')).toBe('polite');
  expect(screen.queryByRole('heading', { name: 'Glucose trend' })).toBeNull();
});

it('keeps Oct 15 selected across the three report periods', async () => {
  const selectedDate = '2026-10-15';
  window.history.replaceState(null, '', '/reports?type=daily&date=' + selectedDate);
  const periods = {
    daily: { from: selectedDate, to: selectedDate, label: 'Oct 15, 2026' },
    'month-to-date': { from: '2026-10-01', to: selectedDate, label: 'Oct 1, 2026 – Oct 15, 2026' },
    'previous-month': { from: '2026-09-01', to: '2026-09-30', label: 'Sep 1, 2026 – Sep 30, 2026' },
  };
  request.mockImplementation(async type => ({ ...report(type), selectedDate, period: periods[type] }));
  render(<ReportsPage />);

  for (const [type, tab] of [
    ['daily', 'Daily'], ['month-to-date', 'Month to date'], ['previous-month', 'Previous month'],
  ] as const) {
    if (type !== 'daily') fireEvent.click(screen.getByRole('tab', { name: tab }));
    const period = await screen.findByText(periods[type].label);
    expect(period).toBeTruthy();
    expect(request).toHaveBeenLastCalledWith(type, selectedDate, expect.any(AbortSignal));
  }
});

it('shows a trend loading placeholder for a monthly first load', async () => {
  const initial = deferred<ReportResponse>();
  request.mockReturnValueOnce(initial.promise);
  window.history.replaceState(null, '', '/reports?type=month-to-date&date=' + date);
  render(<ReportsPage />);
  expect(screen.getByTestId('trend-skeleton')).toBeTruthy();
  await act(async () => initial.resolve({ ...report('month-to-date'), isEmpty: true, dailySeries: [] }));
  expect(screen.queryByTestId('trend-skeleton')).toBeNull();
  expect(screen.queryByRole('heading', { name: 'Glucose trend' })).toBeNull();
});

it('moves tab focus and selection with arrow, Home, and End keys and pushes URL updates', async () => {
  render(<ReportsPage />);
  const list = screen.getByRole('tablist', { name: 'Report type' });
  const daily = within(list).getByRole('tab', { name: 'Daily' });
  const user = userEvent.setup();
  daily.focus();
  await user.keyboard('{ArrowRight}');
  const monthly = within(list).getByRole('tab', { name: 'Month to date' });
  expect(document.activeElement).toBe(monthly);
  expect(monthly.getAttribute('aria-selected')).toBe('true');
  expect(window.location.search).toBe('?type=month-to-date&date=' + date);
  await screen.findByRole('heading', { name: 'Month to date report' });
  expect(screen.queryByRole('heading', { name: 'Readings on this day' })).toBeNull();
  await user.keyboard('{End}');
  expect(document.activeElement).toBe(within(list).getByRole('tab', { name: 'Previous month' }));
  await user.keyboard('{Home}');
  expect(document.activeElement).toBe(daily);
  await user.keyboard('{ArrowLeft}');
  expect(document.activeElement).toBe(within(list).getByRole('tab', { name: 'Previous month' }));
  await screen.findByRole('heading', { name: 'Previous month report' });
  expect(window.history.pushState).toHaveBeenCalledTimes(4);
});

it('shows the empty summary and navigates to My Readings', async () => {
  request.mockResolvedValue({ ...report(), isEmpty: true, summary: { count: 0, highest: null, lowest: null, average: null } });
  render(<ReportsPage />);
  await screen.findByRole('heading', { name: 'No readings in this period' });
  expect(screen.getAllByText('–')).toHaveLength(3);
  expect(screen.getByText('0')).toBeTruthy();
  expect(screen.queryByRole('table')).toBeNull();
  fireEvent.click(screen.getByRole('button', { name: 'Go to My Readings' }));
  expect(router.push).toHaveBeenCalledWith('/readings');
});

it('shows a first-load skeleton, retains data while loading, and retries a server error', async () => {
  const initial = deferred<ReportResponse>();
  const next = deferred<ReportResponse>();
  request.mockReturnValueOnce(initial.promise).mockReturnValueOnce(next.promise);
  render(<ReportsPage />);
  expect(screen.getByTestId('report-skeleton')).toBeTruthy();
  await act(async () => initial.resolve(report()));
  fireEvent.click(screen.getByRole('tab', { name: 'Month to date' }));
  expect(screen.getByRole('heading', { name: 'Daily report' }).closest('.report-refreshing')).toBeTruthy();
  expect(screen.queryByTestId('report-skeleton')).toBeNull();
  await act(async () => next.resolve(report('month-to-date')));
  request.mockRejectedValueOnce(new Error('Date cannot be in the future.'));
  fireEvent.click(screen.getByRole('tab', { name: 'Previous month' }));
  expect((await screen.findByRole('alert')).textContent).toContain('Date cannot be in the future.');
  fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
  await screen.findByRole('heading', { name: 'Previous month report' });
});

it('aborts earlier requests and ignores late responses after rapid changes', async () => {
  const early = deferred<ReportResponse>();
  const middle = deferred<ReportResponse>();
  request.mockReturnValueOnce(early.promise).mockReturnValueOnce(middle.promise);
  render(<ReportsPage />);
  fireEvent.click(screen.getByRole('tab', { name: 'Month to date' }));
  fireEvent.click(screen.getByRole('tab', { name: 'Previous month' }));
  await screen.findByRole('heading', { name: 'Previous month report' });
  expect(request.mock.calls.slice(0, 2).every(([, , signal]) => signal?.aborted)).toBe(true);
  await act(async () => {
    early.resolve(report());
    middle.resolve(report('month-to-date'));
  });
  expect(screen.getByRole('heading', { name: 'Previous month report' })).toBeTruthy();
});

it('shows Today only for a different date and replaces the URL when it changes', async () => {
  render(<ReportsPage />);
  const picker = screen.getByRole('textbox', { name: 'Report date' }) as HTMLInputElement;
  expect(picker.value).toBe(formatReportDate(date));
  fireEvent.click(screen.getByRole('button', { name: 'Today' }));
  await screen.findByRole('heading', { name: 'Daily report' });
  expect(picker.value).toBe(formatReportDate(localToday()));
  expect(screen.queryByRole('button', { name: 'Today' })).toBeNull();
  expect(window.history.replaceState).toHaveBeenCalledTimes(1);
  expect(window.location.search).toBe('?type=daily&date=' + localToday());
});

it('accepts keyboard date entry', async () => {
  render(<ReportsPage />);
  const picker = screen.getByRole('textbox', { name: 'Report date' });
  const user = userEvent.setup();
  await user.click(picker);
  await user.clear(picker);
  await user.type(picker, '2020-01-15{Enter}');
  await waitFor(() => expect(window.location.search).toContain('date=2020-01-15'));
});

it('disables future calendar dates', async () => {
  window.history.replaceState(null, '', '/reports?type=daily&date=' + localToday());
  render(<ReportsPage />);
  const user = userEvent.setup();
  await user.click(screen.getByRole('textbox', { name: 'Report date' }));
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const futureCell = await screen.findByTitle(localToday(tomorrow));
  expect(futureCell.classList.contains('ant-picker-cell-disabled')).toBe(true);
  await user.click(futureCell);
  expect(window.location.search).toContain('date=' + localToday());
});

it('protects the Reports route and marks its navigation link active when signed in', async () => {
  vi.mocked(workspaceUser).mockResolvedValueOnce(null);
  const denied = render(<WorkspaceGate section="reports" />, { wrapper: AuthProvider });
  await waitFor(() => expect(router.replace).toHaveBeenCalledWith('/login'));
  expect(request).not.toHaveBeenCalled();
  denied.unmount();

  vi.mocked(workspaceUser).mockResolvedValueOnce({ fullName: 'Test User', role: 'PATIENT' });
  render(<WorkspaceGate section="reports" />, { wrapper: AuthProvider });
  const nav = await screen.findByRole('navigation', { name: 'Main navigation' });
  expect(screen.getByText('Test User')).toBeTruthy();
  const links = within(nav).getAllByRole('link');
  expect(links.map(link => link.textContent)).toEqual(['My Readings', 'Reports']);
  expect(links[1].getAttribute('aria-current')).toBe('page');
  expect(links[1].getAttribute('href')).toBe('/reports');
  await screen.findByRole('heading', { name: 'Daily report' });
});

