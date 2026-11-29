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

export default function ReportsPage() {
  const { type, date, setType, setDate } = useReportParams();
  const { data, status, error, refetch } = useReport(type, date);
  const announcement = status === 'success' && data
    ? data.isEmpty ? EMPTY_TITLE : `${reportHeading(data.report)} loaded, ${data.summary.count} ${data.summary.count === 1 ? 'reading' : 'readings'}`
    : '';

  return (
    <div className="reports-page">
      <div className="reports-toolbar">
        <h1>Reports</h1>
        <div className="report-controls">
          <ReportTypeSwitch type={type} onChange={setType} />
          <ReportDatePicker date={date} onChange={setDate} />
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
              {data.isEmpty ? <ReportEmptyState /> : data.report === 'daily' && <DailyReadingsList readings={data.readings ?? []} />}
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
