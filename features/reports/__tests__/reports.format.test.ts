import { describe, expect, it } from 'vitest';
import { formatReportDate, formatStat, isReportDate, localToday } from '../reports.format';

describe('report formatting', () => {
  it('formats glucose and reading counts', () => {
    expect(formatStat(153)).toBe('153');
    expect(formatStat(110)).toBe('110');
    expect(formatStat(120, 1)).toBe('120.0');
    expect(formatStat(146.5, 1)).toBe('146.5');
    expect(formatStat(null)).toBe('–');
    expect(formatStat(0)).toBe('0');
  });

  it('formats and validates calendar dates', () => {
    expect(formatReportDate('2026-11-04')).toBe('Nov 4, 2026');
    expect(localToday(new Date(2026, 10, 4, 23, 59))).toBe('2026-11-04');
    expect(isReportDate('2024-02-29')).toBe(true);
    expect(isReportDate('2026-02-29')).toBe(false);
  });
});
