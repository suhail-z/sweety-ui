import type { ReadingSlot } from '../glucose.constants';

export type ReportType = 'daily' | 'month-to-date' | 'previous-month';

export interface ReportReading {
  id: string;
  readingDate: string;
  slot: string;
  slotLabel: string;
  valueMgDl: number;
}

export interface ReportResponse {
  report: ReportType;
  selectedDate: string;
  period: { from: string; to: string; label: string };
  isEmpty: boolean;
  summary: { count: number; highest: number | null; lowest: number | null; average: number | null };
  readings?: ReportReading[];
  dailySeries?: DailySeriesPoint[];
}

export interface DailySeriesPoint {
  date: string;
  readingDate?: string;
  count: number;
  average: number;
  highest: number;
  lowest: number;
  bySlot: Record<ReadingSlot, number | null>;
}
