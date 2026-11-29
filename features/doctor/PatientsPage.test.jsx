import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { ConfigProvider } from 'antd';
import PatientsPage from './PatientsPage';
import { getPatient, getPatientReadings, getPatientReport, getPatients } from './api/doctorApi';

vi.mock('next/navigation', async () => {
  const { useSyncExternalStore } = await import('react');
  const subscribe = notify => {
    window.addEventListener('popstate', notify);
    return () => window.removeEventListener('popstate', notify);
  };
  return {
    useRouter: () => router,
    useSearchParams: () => new URLSearchParams(useSyncExternalStore(subscribe, () => location.search)),
  };
});
vi.mock('./api/doctorApi', () => ({
  getPatients: vi.fn(), getPatient: vi.fn(), getPatientReadings: vi.fn(), getPatientReport: vi.fn(),
}));

const router = { replace: vi.fn() };
const patient = { id: 'patient-1', fullName: 'Asha Nair', age: 28, email: 'asha@example.com', mobileNumber: '+919000000001' };
const results = (data = [patient], page = 1, total = 12) => ({ data, meta: { count: data.length, page, pageSize: 10, total, totalPages: Math.ceil(total / 10) } });

beforeEach(() => {
  vi.resetAllMocks();
  history.replaceState(null, '', '/patients');
  const push = history.pushState.bind(history);
  vi.spyOn(history, 'pushState').mockImplementation((...args) => {
    push(...args);
    window.dispatchEvent(new PopStateEvent('popstate'));
  });
  getPatients.mockImplementation(params => Promise.resolve(results([patient], Number(params.get('page')))));
  getPatient.mockResolvedValue({ ...patient, dateOfBirth: '1998-04-12', createdAt: '2026-11-29T08:15:00.000Z' });
  getPatientReadings.mockResolvedValue(results([], 1, 0));
  getPatientReport.mockImplementation(() => new Promise(() => {}));
});

afterEach(() => vi.restoreAllMocks());

function renderPage() {
  return render(<ConfigProvider theme={{ token: { motion: false } }}><PatientsPage /></ConfigProvider>);
}

it('loads, paginates, and debounces searches back to page one', async () => {
  renderPage();
  expect(screen.getByRole('status', { name: 'Loading patients' })).toBeTruthy();
  await screen.findByRole('button', { name: 'View Asha Nair' });
  expect(screen.getAllByRole('button', { name: 'View Asha Nair' })).toHaveLength(1);
  expect(screen.queryByRole('button', { name: /edit|delete/i })).toBeNull();
  fireEvent.click(screen.getByTitle('2'));
  await waitFor(() => expect(getPatients.mock.lastCall[0].get('page')).toBe('2'));
  const search = screen.getByRole('textbox', { name: 'Search patients' });
  fireEvent.change(search, { target: { value: 'As' } });
  fireEvent.change(search, { target: { value: 'Asha' } });
  expect(getPatients.mock.lastCall[0].get('search')).toBeNull();
  await waitFor(() => expect(getPatients.mock.lastCall[0].toString()).toBe('page=1&limit=10&search=Asha'));
  expect(location.search).toBe('?search=Asha');
});

it('renders an error, retries, and distinguishes empty and unmatched results', async () => {
  getPatients.mockRejectedValueOnce(new Error('Could not load patients')).mockResolvedValue(results([], 1, 0));
  renderPage();
  expect((await screen.findByRole('alert')).textContent).toContain('Could not load patients');
  fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
  await screen.findByText('No patients have registered yet.');
  fireEvent.change(screen.getByRole('textbox', { name: 'Search patients' }), { target: { value: 'Nobody' } });
  await screen.findByText('No patients found');
});

it('shows empty patient reports without a My Readings action', async () => {
  getPatientReport.mockImplementation(async (_patientId, report, date) => ({
    report,
    selectedDate: date,
    period: { from: date, to: date, label: date },
    isEmpty: true,
    summary: { count: 0, highest: null, lowest: null, average: null },
    readings: [],
  }));
  renderPage();
  fireEvent.click(await screen.findByRole('button', { name: 'View Asha Nair' }));
  const dialog = within(await screen.findByRole('dialog', { name: 'Asha Nair' }));
  fireEvent.click(dialog.getByRole('tab', { name: 'Reports' }));
  await dialog.findByRole('heading', { name: 'No readings in this period' });
  expect(dialog.queryByRole('button', { name: 'Go to My Readings' })).toBeNull();
});

it('loads tabs on demand, keeps selections and restores focus after Escape', async () => {
  renderPage();
  const opener = await screen.findByRole('button', { name: 'View Asha Nair' });
  fireEvent.click(opener);
  const dialog = await screen.findByRole('dialog', { name: 'Asha Nair' });
  const details = within(dialog).getByRole('tab', { name: 'Details' });
  expect(details.getAttribute('aria-selected')).toBe('true');
  await within(dialog).findByText('Apr 12, 1998');
  expect(getPatientReadings).not.toHaveBeenCalled();
  expect(getPatientReport).not.toHaveBeenCalled();
  fireEvent.keyDown(details, { key: 'ArrowRight' });
  await within(dialog).findByText('No readings found');
  expect(within(dialog).queryByRole('columnheader', { name: 'Actions' })).toBeNull();
  expect(within(dialog).queryByRole('button', { name: 'New reading' })).toBeNull();
  const glucose = within(dialog).getByRole('tab', { name: 'Glucose records' });
  expect(document.activeElement === glucose).toBe(true);
  fireEvent.keyDown(glucose, { key: 'End' });
  await waitFor(() => expect(getPatientReport.mock.lastCall.slice(0, 2)).toEqual([patient.id, 'daily']));
  fireEvent.click(within(dialog).getByRole('tab', { name: 'Month to date' }));
  await waitFor(() => expect(getPatientReport.mock.lastCall[1]).toBe('month-to-date'));
  fireEvent.click(glucose);
  expect(getPatientReadings).toHaveBeenCalledTimes(1);
  const reports = within(dialog).getByRole('tab', { name: 'Reports' });
  fireEvent.click(reports);
  expect(within(dialog).getByRole('tab', { name: 'Month to date' }).getAttribute('aria-selected')).toBe('true');
  fireEvent.keyDown(reports, { key: 'Escape', keyCode: 27 });
  await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  expect(document.activeElement === opener).toBe(true);
  expect(getPatientReport.mock.lastCall[3].aborted).toBe(true);
}, 30000);
