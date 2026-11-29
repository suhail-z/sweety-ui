import { useSearchParams } from 'next/navigation';
import { REPORT_OPTIONS } from '../reports.constants';
import { isReportDate, localToday } from '../reports.format';
import type { ReportType } from '../reports.types';

export function useReportParams() {
  const params = useSearchParams();
  const type = REPORT_OPTIONS.find(option => option.type === params.get('type'))?.type ?? 'daily';
  const rawDate = params.get('date');
  const date = isReportDate(rawDate) ? rawDate : localToday();

  function update(nextType: ReportType, nextDate: string, replace: boolean) {
    const url = new URL(window.location.href);
    url.searchParams.set('type', nextType);
    url.searchParams.set('date', nextDate);
    if (replace) window.history.replaceState(null, '', url);
    else window.history.pushState(null, '', url);
  }

  return {
    type,
    date,
    setType: (nextType: ReportType) => { if (nextType !== type) update(nextType, date, false); },
    setDate: (nextDate: string) => { if (nextDate !== date) update(type, nextDate, true); },
  };
}
