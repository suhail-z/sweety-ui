'use client';

import { Segmented } from 'antd';
import { useMemo, useState } from 'react';
import { formatReportDate } from '../../reports.format';
import type { DailySeriesPoint, ReportResponse } from '../../reports.types';
import { buildChartData } from './buildChartData';
import GlucoseTrendChart from './GlucoseTrendChart';
import type { TrendView } from './trend.constants';

export default function GlucoseTrendCard({ series, period, isRefetching }: {
  series: DailySeriesPoint[];
  period: ReportResponse['period'];
  isRefetching?: boolean;
}) {
  const { points, yDomain, summary, daysWithReadings } = useMemo(() => buildChartData(series, period), [series, period]);
  const [selectedView, setSelectedView] = useState<TrendView>('average');
  const hasSlots = series.some(point => point.bySlot && Object.values(point.bySlot).some(value => value !== null));
  const view = hasSlots ? selectedView : 'average';
  if (!daysWithReadings) return null;

  return (
    <section className={isRefetching ? 'trend-card report-refreshing' : 'trend-card'} aria-busy={isRefetching}>
      <header>
        <div>
          <h3>Glucose trend</h3>
          <p>{period.label}</p>
        </div>
        {hasSlots && <Segmented<TrendView> aria-label="Glucose trend view" className="trend-view"
          value={view} onChange={setSelectedView} options={[
            { label: 'Daily average', value: 'average' },
            { label: 'By slot', value: 'slot' },
          ]} />}
      </header>
      <GlucoseTrendChart points={points} yDomain={yDomain}
        summary={view === 'slot' ? `Glucose readings by slot. ${summary}` : summary}
        view={view} showRange={daysWithReadings > 1} />
      {daysWithReadings === 1 && <p>Add readings on more days to see a trend.</p>}
      <p aria-live="polite">{summary}</p>
      <details>
        <summary>View data table</summary>
        <div className="trend-table-wrap" tabIndex={0} role="region" aria-label="Glucose trend data">
          <table aria-label="Daily glucose readings in mg/dL">
            <thead>
              <tr>{['Date', 'Average', 'Highest', 'Lowest', 'Readings'].map(label => <th scope="col" key={label}>{label}</th>)}</tr>
            </thead>
            <tbody>
              {points.filter(point => point.count > 0).map(point => (
                <tr key={point.date}>
                  <th scope="row">{formatReportDate(point.date)}</th>
                  <td>{point.average?.toFixed(1)}</td>
                  <td>{point.highest}</td>
                  <td>{point.lowest}</td>
                  <td>{point.count}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </section>
  );
}
