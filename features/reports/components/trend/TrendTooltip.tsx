import { readingSlots } from '../../../glucose.constants';
import { formatReportDate } from '../../reports.format';
import type { ChartPoint } from './buildChartData';
import { slotStyles, type TrendView } from './trend.constants';

export default function TrendTooltip({ point, view = 'average' }: { point?: ChartPoint; view?: TrendView }) {
  if (!point?.count) return null;
  const slots = readingSlots.filter(({ value }) => point.bySlot[value] !== null);
  if (view === 'slot' && !slots.length) return null;

  return (
    <div className="trend-tooltip">
      <strong>{formatReportDate(point.date)}</strong>
      <dl>
        {view === 'slot' ? slots.map(({ value, label }) => (
          <div key={value}>
            <dt><span className="trend-slot-dot" style={{ background: slotStyles[value].color }} />{label}</dt>
            <dd>{point.bySlot[value]}<span> mg/dL</span></dd>
          </div>
        )) : [
          ['Average', point.average?.toFixed(1)],
          ['Highest', point.highest],
          ['Lowest', point.lowest],
          ['Readings', point.count],
        ].map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}{label !== 'Readings' && <span> mg/dL</span>}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
