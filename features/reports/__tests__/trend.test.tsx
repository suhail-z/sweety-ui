import { fireEvent, render, screen, within } from '@testing-library/react';
import { cloneElement } from 'react';
import { expect, it, vi } from 'vitest';
import type { DailySeriesPoint } from '../reports.types';
import { buildChartData } from '../components/trend/buildChartData';
import GlucoseTrendCard from '../components/trend/GlucoseTrendCard';
import TrendTooltip from '../components/trend/TrendTooltip';

vi.mock('recharts', async importOriginal => ({
  ...await importOriginal<typeof import('recharts')>(),
  ResponsiveContainer: ({ children }: { children: React.ReactElement }) => {
    return cloneElement(children, { width: 600, height: 280 });
  },
}));

const slots = { MORNING_FASTING: 152, AFTER_BREAKFAST: null, AFTER_LUNCH: null, AFTER_DINNER: 141 };
const first: DailySeriesPoint = { date: '2026-11-04', count: 2, average: 146.5, highest: 152, lowest: 141, bySlot: slots };
const second = { ...first, date: '2026-11-06', average: 118, lowest: 110 };
const period = { from: '2026-11-01', to: '2026-11-30', label: 'November 2026' };

it.each([
  ['2026-11', 30], ['2026-01', 31], ['2024-02', 29],
])('fills the complete %s period in calendar order', (month, length) => {
  const { points } = buildChartData([], { from: month + '-01', to: month + '-' + length });
  expect(points.map(point => point.day)).toEqual(Array.from({ length }, (_, index) => index + 1));
  expect(points.at(-1)?.date).toBe(month + '-' + length);
});

it('keeps missing days null, clamps the domain and summarizes averages', () => {
  const { points, yDomain, summary, daysWithReadings } = buildChartData([second, first], period);
  expect(points[3].average).toBe(146.5);
  expect(points[4]).toMatchObject({ date: '2026-11-05', average: null, highest: null, lowest: null, count: 0 });
  expect(Object.values(points[4].bySlot)).toEqual([null, null, null, null]);
  expect(yDomain).toEqual([60, 200]);
  expect(buildChartData([{ ...first, lowest: 5, highest: 649 }], period).yDomain).toEqual([0, 650]);
  expect(daysWithReadings).toBe(2);
  expect(summary).toBe('Daily average ranged from 118.0 to 146.5 mg/dL across 2 days with readings.');
  expect(buildChartData([first], period).summary).toBe('One day with readings: average 146.5 mg/dL.');
  expect(buildChartData([], period).summary).toBe('No days with readings.');
});

it('renders the accessible chart and table with only days that have readings', () => {
  const { rerender } = render(<GlucoseTrendCard series={[first, second]} period={period} />);
  const summary = 'Daily average ranged from 118.0 to 146.5 mg/dL across 2 days with readings.';
  expect(screen.getByRole('img', { name: summary })).toBeTruthy();
  expect(screen.getByText(summary).getAttribute('aria-live')).toBe('polite');
  fireEvent.click(screen.getByText('View data table'));
  const table = screen.getByRole('table', { name: 'Daily glucose readings in mg/dL' });
  const rows = within(table).getAllByRole('row');
  expect(rows).toHaveLength(3);
  expect(Array.from(rows[1].children, cell => cell.textContent)).toEqual(['Nov 4, 2026', '146.5', '152', '141', '2']);

  rerender(<GlucoseTrendCard series={[first]} period={period} isRefetching />);
  expect(screen.getByText('Add readings on more days to see a trend.')).toBeTruthy();
  expect(screen.getByRole('img').closest('section')?.classList.contains('report-refreshing')).toBe(true);
  rerender(<GlucoseTrendCard series={[]} period={period} />);
  expect(screen.queryByRole('img')).toBeNull();
});

it('shows the date and values for populated tooltip points only', () => {
  const { points } = buildChartData([first], period);
  const { container, rerender } = render(<TrendTooltip point={points[3]} />);
  expect(screen.getByText('Nov 4, 2026')).toBeTruthy();
  expect(Array.from(container.querySelectorAll('dd'), value => value.textContent))
    .toEqual(['146.5 mg/dL', '152 mg/dL', '141 mg/dL', '2']);
  rerender(<TrendTooltip point={points[4]} />);
  expect(container.textContent).toBe('');
});

it('toggles the range and average view to four slot lines and their legend', () => {
  const { container } = render(<GlucoseTrendCard series={[first, second]} period={period} />);
  expect(screen.getByText('Daily low to high')).toBeTruthy();
  expect(container.querySelector('.recharts-area-area')).toBeTruthy();
  fireEvent.click(screen.getByRole('radio', { name: 'By slot' }));
  const legend = screen.getByRole('list', { name: 'Reading slots' });
  expect(within(legend).getAllByRole('listitem').map(item => item.textContent))
    .toEqual(['Morning fasting', 'After breakfast', 'After lunch', 'After dinner']);
  expect(screen.queryByText('Daily low to high')).toBeNull();
  expect(container.querySelector('[stroke="var(--chart-fasting)"].recharts-line-curve')).toBeTruthy();
});
