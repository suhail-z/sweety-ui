import { HIGH_ABOVE, LOW_BELOW } from '../../../glucose.constants';
import type { DailySeriesPoint, ReportResponse } from '../../reports.types';

const emptySlots: DailySeriesPoint['bySlot'] = {
  MORNING_FASTING: null,
  AFTER_BREAKFAST: null,
  AFTER_LUNCH: null,
  AFTER_DINNER: null,
};

export function buildChartData(series: DailySeriesPoint[], period: Pick<ReportResponse['period'], 'from' | 'to'>) {
  const byDate = new Map(series.map(point => [point.date ?? point.readingDate, point]));
  const [year, month, day] = period.from.split('-').map(Number);
  const current = new Date(Date.UTC(year, month - 1, day));
  const points = [];
  const readingDays: DailySeriesPoint[] = [];

  for (let date = period.from; date <= period.to; date = current.toISOString().slice(0, 10)) {
    const reading = byDate.get(date);
    if (reading) readingDays.push(reading);
    points.push({
      ...reading,
      date,
      day: current.getUTCDate(),
      average: reading?.average ?? null,
      highest: reading?.highest ?? null,
      lowest: reading?.lowest ?? null,
      count: reading?.count ?? 0,
      bySlot: reading?.bySlot ?? emptySlots,
      range: reading ? [reading.lowest, reading.highest] as [number, number] : null,
    });
    current.setUTCDate(current.getUTCDate() + 1);
  }

  const daysWithReadings = readingDays.length;
  const averages = readingDays.map(point => point.average);
  const minAverage = Math.min(...averages).toFixed(1);
  const maxAverage = Math.max(...averages).toFixed(1);
  const lowest = Math.min(...readingDays.map(point => point.lowest));
  const highest = Math.max(...readingDays.map(point => point.highest));
  const yDomain: [number, number] = [
    Math.max(0, Math.min(LOW_BELOW - 10, Math.floor(lowest / 10) * 10 - 10)),
    Math.min(650, Math.max(HIGH_ABOVE + 20, Math.ceil(highest / 10) * 10 + 10)),
  ];
  const summary = daysWithReadings === 0 ? 'No days with readings.'
    : daysWithReadings === 1 ? `One day with readings: average ${minAverage} mg/dL.`
    : `Daily average ranged from ${minAverage} to ${maxAverage} mg/dL across ${daysWithReadings} days with readings.`;

  return { points, yDomain, summary, daysWithReadings };
}

export type ChartPoint = ReturnType<typeof buildChartData>['points'][number];
