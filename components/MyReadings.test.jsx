import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { ConfigProvider } from 'antd';
import MyReadings from './MyReadings';

const router = vi.hoisted(() => ({ replace: vi.fn() }));
vi.mock('next/navigation', () => ({ useRouter: () => router }));

const fetchMock = vi.fn();
const reading = {
  id: 'reading-1', readingDate: '2026-10-15', slot: 'AFTER_LUNCH', slotLabel: 'After lunch', valueMgDl: 120,
};
const list = data => Response.json({ data, meta: { total: data.length, totalPages: 1 } });
const getComputedStyle = window.getComputedStyle.bind(window);

beforeEach(() => {
  vi.setSystemTime(new Date(2026, 9, 15, 12));
  fetchMock.mockReset().mockImplementation(async () => list([reading]));
  vi.stubGlobal('fetch', fetchMock);
  vi.spyOn(window, 'getComputedStyle').mockImplementation(element => getComputedStyle(element));
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

function renderReadings() {
  return render(<ConfigProvider theme={{ token: { motion: false } }}><MyReadings /></ConfigProvider>);
}

async function openReading(edit) {
  renderReadings();
  await screen.findByText(reading.slotLabel, { selector: 'td' });
  const action = edit ? screen.getByLabelText('Edit reading') : screen.getByText('New reading');
  fireEvent.click(action);
  const dialog = within(await screen.findByRole('dialog', { hidden: true }));
  if (!edit) {
    fireEvent.mouseDown(dialog.getByLabelText('Reading slot', { selector: 'input' }));
    fireEvent.click(await screen.findByText('After lunch', { selector: '.ant-select-item-option-content' }));
  }
  const value = dialog.getByLabelText('Glucose (mg/dL)', { selector: 'input' });
  const setValue = valueText => fireEvent.change(value, { target: { value: valueText } });
  const save = () => act(async () => {
    fireEvent.click(dialog.getByText(edit ? 'Save changes' : 'Save reading'));
  });
  return { dialog, setValue, save };
}

async function chooseDate(dialog, date) {
  fireEvent.click(dialog.getByLabelText('Date', { selector: 'input' }));
  fireEvent.click(await screen.findByTitle(date));
}

it.each([false, true])('validates glucose and future dates before saving (edit=%s)', async edit => {
  const { dialog, setValue, save } = await openReading(edit);
  setValue('');
  await save();
  await dialog.findByText('Please enter a glucose value.', {}, { timeout: 5000 });

  setValue('601');
  await save();
  await dialog.findByText('Value must be between 40 and 600 mg/dl.', {}, { timeout: 5000 });

  setValue('130');
  await chooseDate(dialog, '2026-10-16');
  await save();
  await dialog.findByText('Date cannot be in the future.', {}, { timeout: 5000 });
  expect(fetchMock.mock.calls.filter(([, options]) => options?.method)).toHaveLength(0);
}, 30_000);

it.each([
  [false, 'You already have an After lunch reading for this date.'],
  [true, 'You already have an After lunch reading for this date.'],
  [false, 'You can add only 4 readings per day.'],
  [true, 'You can add only 4 readings per day.'],
])('displays a server conflict in the open form (edit=%s): %s', async (edit, message) => {
  const { dialog, setValue, save } = await openReading(edit);
  if (edit) await chooseDate(dialog, '2026-10-14');
  fetchMock.mockResolvedValueOnce(Response.json({ error: { message } }, { status: 409 }));
  setValue('130');
  await save();

  await dialog.findByText(message);
  expect(fetchMock).toHaveBeenLastCalledWith(
    '/api/glucose-readings' + (edit ? '/' + reading.id : ''),
    expect.objectContaining({
      method: edit ? 'PATCH' : 'POST',
      body: JSON.stringify({ readingDate: edit ? '2026-10-14' : reading.readingDate, slot: reading.slot, valueMgDl: 130 }),
    }),
  );
});

it('saves an edit with the original date and slot', async () => {
  const { setValue, save } = await openReading(true);
  fetchMock.mockResolvedValueOnce(Response.json({ ...reading, valueMgDl: 130 }));
  setValue('130');
  await save();

  await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  const [, options] = fetchMock.mock.calls.find(([, request]) => request?.method === 'PATCH');
  expect(JSON.parse(options.body)).toEqual({
    readingDate: reading.readingDate, slot: reading.slot, valueMgDl: 130,
  });
});

it('shows actions only for readings returned in the current session', async () => {
  const first = renderReadings();
  expect(await screen.findByRole('cell', { name: reading.slotLabel })).toBeTruthy();
  first.unmount();

  fetchMock.mockImplementation(async () => list([]));
  renderReadings();
  await screen.findByText('No results');
  for (const action of ['View reading', 'Edit reading', 'Delete reading']) {
    expect(screen.queryByRole('button', { name: action })).toBeNull();
  }
  expect(screen.queryByRole('cell', { name: reading.slotLabel })).toBeNull();
});
