import type { ReportType } from './reports.types';

export const REPORT_OPTIONS = [
  { type: 'daily', label: 'Daily', heading: 'Daily report' },
  { type: 'month-to-date', label: 'Month to date', heading: 'Month to date report' },
  { type: 'previous-month', label: 'Previous month', heading: 'Previous month report' },
] as const satisfies readonly { type: ReportType; label: string; heading: string }[];

export const REPORT_PANEL_ID = 'report-panel';
export const EMPTY_TITLE = 'No readings in this period';
export const REPORT_ERROR = 'Something went wrong. Try again.';
export const GLUCOSE_UNIT = 'mg/dL';

export function reportHeading(type: ReportType) {
  return REPORT_OPTIONS.find(option => option.type === type)!.heading;
}
