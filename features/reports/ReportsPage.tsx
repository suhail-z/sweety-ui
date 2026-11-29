'use client';

import { Alert, Button } from 'antd';
import DailyReadingsList from './components/DailyReadingsList';
import ReportDatePicker from './components/ReportDatePicker';
import ReportEmptyState from './components/ReportEmptyState';
import ReportHeader from './components/ReportHeader';
import ReportSkeleton from './components/ReportSkeleton';
import ReportStatGrid from './components/ReportStatGrid';
import ReportTypeSwitch from './components/ReportTypeSwitch';
import GlucoseTrendCard from './components/trend/GlucoseTrendCard';
import { useReport } from './hooks/useReport';
import { useReportParams } from './hooks/useReportParams';
import { EMPTY_TITLE, REPORT_PANEL_ID, reportHeading } from './reports.constants';

import type { getReport } from './api/reportsApi';
import type { ReportType } from './reports.types';

export default function ReportsPage() {
  const { type, date, setType, setDate } = useReportParams();
  return <ReportsView type={type} date={date} onTypeChange={setType} onDateChange={setDate} />;
}

interface ReportsViewProps {
  type: ReportType;
  date: string;
  onTypeChange: (type: ReportType) => void;
  onDateChange: (date: string) => void;
  fetcher?: typeof getReport;
  embedded?: boolean;
}

export function ReportsView({ type, date, onTypeChange, onDateChange, fetcher, embedded }: ReportsViewProps) {
  const { data, status, error, refetch } = useReport(type, date, fetcher);
  const announcement = status === 'success' && data
    ? data.isEmpty ? EMPTY_TITLE : `${reportHeading(data.report)} loaded, ${data.summary.count} ${data.summary.count === 1 ? 'reading' : 'readings'}`
    : '';

  return (
    <div className="reports-page">
      <div className="reports-toolbar">
        {!embedded && <h1>Reports</h1>}
        <div className="report-controls">
          <ReportTypeSwitch type={type} onChange={onTypeChange} />
          <ReportDatePicker date={date} onChange={onDateChange} />
        </div>
      </div>
      <section role="tabpanel" id={REPORT_PANEL_ID} aria-labelledby={`report-tab-${type}`}
        aria-busy={status === 'loading'} tabIndex={0}>
        {status === 'error' ? (
          <Alert type="error" showIcon message={error} action={<Button onClick={refetch}>Try again</Button>} />
        ) : data ? (
          <>
            <div className={status === 'loading' ? 'report-refreshing' : undefined}>
              <ReportHeader data={data} />
              <ReportStatGrid summary={data.summary} />
              {data.isEmpty ? <ReportEmptyState showReadingsAction={!embedded} />
                : data.report === 'daily' && <DailyReadingsList readings={data.readings ?? []} />}
            </div>
            {type !== 'daily' && (data.report !== 'daily' && !data.isEmpty ? (
              <GlucoseTrendCard series={data.dailySeries ?? []} period={data.period} isRefetching={status === 'loading'} />
            ) : status === 'loading' && <div aria-hidden="true" className="trend-card trend-chart trend-skeleton" />)}
          </>
        ) : <ReportSkeleton daily={type === 'daily'} />}
      </section>
      <div className="report-visually-hidden" aria-live="polite">{announcement}</div>
    </div>
  );
}
