import { reportHeading } from '../reports.constants';
import type { ReportResponse } from '../reports.types';

export default function ReportHeader({ data }: { data: ReportResponse }) {
  return (
    <header className="report-header">
      <h2>{reportHeading(data.report)}</h2>
      <p>{data.period.label}</p>
    </header>
  );
}
