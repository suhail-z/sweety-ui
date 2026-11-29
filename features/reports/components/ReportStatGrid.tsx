import { Card } from 'antd';
import { GLUCOSE_UNIT } from '../reports.constants';
import { formatStat } from '../reports.format';
import type { ReportResponse } from '../reports.types';

export default function ReportStatGrid({ summary }: { summary: ReportResponse['summary'] }) {
  const stats = [
    { label: 'Highest', value: summary.highest, digits: 0, glucose: true },
    { label: 'Lowest', value: summary.lowest, digits: 0, glucose: true },
    { label: 'Average', value: summary.average, digits: 1, glucose: true },
    { label: 'Readings', value: summary.count, digits: 0, glucose: false },
  ];

  return (
    <dl className="report-stats">
      {stats.map(({ label, value, digits, glucose }) => (
        <Card key={label} className="report-stat" variant="borderless">
          <dt>{label}</dt>
          <dd>{formatStat(value, digits)}{glucose && value !== null && <span> {GLUCOSE_UNIT}</span>}</dd>
        </Card>
      ))}
    </dl>
  );
}
