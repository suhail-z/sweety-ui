import { useSyncExternalStore } from 'react';
import { Area, CartesianGrid, ComposedChart, Line, ReferenceArea, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { HIGH_ABOVE, LOW_BELOW, readingSlots } from '../../../glucose.constants';
import type { ChartPoint } from './buildChartData';
import { slotStyles, type TrendView } from './trend.constants';
import TrendTooltip from './TrendTooltip';

const CONNECT_GAPS = true;
const MOBILE_QUERY = '(width < 640px)';
const border = 'var(--color-border)';
const tick = { fontSize: 12, fill: 'var(--color-text-muted)' };
const lineProps = {
  type: 'monotone',
  strokeWidth: 2,
  connectNulls: CONNECT_GAPS,
  dot: { r: 3 },
  activeDot: { r: 5 },
  isAnimationActive: false,
} as const;

function subscribeToWidth(onChange: () => void) {
  const query = window.matchMedia(MOBILE_QUERY);
  query.addEventListener('change', onChange);
  return () => query.removeEventListener('change', onChange);
}

export default function GlucoseTrendChart({ points, yDomain, summary, view, showRange }: {
  points: ChartPoint[];
  yDomain: [number, number];
  summary: string;
  view: TrendView;
  showRange: boolean;
}) {
  const mobile = useSyncExternalStore(subscribeToWidth, () => window.matchMedia(MOBILE_QUERY).matches, () => false);

  return (
    <>
      <div className="trend-chart-caption">mg/dL</div>
      <div className="trend-chart" role="img" aria-label={summary}>
        <ResponsiveContainer width="100%" height="100%" minWidth={0}>
          <ComposedChart data={points} margin={{ top: 8, right: 12, bottom: 0, left: 0 }} accessibilityLayer>
            <CartesianGrid vertical={false} stroke={border} strokeDasharray="3 3" />
            <XAxis dataKey="day" tick={tick} tickLine={false} axisLine={{ stroke: border }}
              interval="preserveStartEnd" minTickGap={mobile ? 20 : 16} />
            <YAxis domain={yDomain} tick={tick} tickLine={false} axisLine={false} width={40} allowDecimals={false} />
            <ReferenceArea y1={LOW_BELOW} y2={HIGH_ABOVE} fill="var(--color-normal-bg)" fillOpacity={0.6} zIndex={0}
              stroke="none" ifOverflow="extendDomain" />
            <Tooltip cursor={{ stroke: border }} isAnimationActive={false}
              content={({ active, payload }) => <TrendTooltip point={active ? payload?.[0]?.payload : undefined} view={view} />} />
            {showRange && view === 'average' && <Area dataKey="range" type="monotone" stroke="none"
              fill="var(--color-primary-soft)" fillOpacity={0.7} connectNulls={CONNECT_GAPS}
              isAnimationActive={false} activeDot={false} tooltipType="none" />}
            {view === 'average' ? <Line {...lineProps} dataKey="average" stroke="var(--color-primary)" /> :
              readingSlots.map(({ value }) => (
                <Line key={value} {...lineProps} dataKey={`bySlot.${value}`}
                  stroke={slotStyles[value].color} strokeDasharray={slotStyles[value].dash} />
              ))}
          </ComposedChart>
        </ResponsiveContainer>
      </div>
      <p className="trend-chart-caption trend-band-key">
        <span aria-hidden="true" /> Shaded area: {LOW_BELOW} to {HIGH_ABOVE} mg/dL
      </p>
      {view === 'average' && showRange && <p className="trend-chart-caption trend-band-key trend-range-key">
        <span aria-hidden="true" /> Daily low to high
      </p>}
      {view === 'slot' && (
        <ul className="trend-slot-legend" aria-label="Reading slots">
          {readingSlots.map(({ value, label }) => (
            <li key={value}><span aria-hidden="true" style={{ borderColor: slotStyles[value].color,
              borderTopStyle: slotStyles[value].dash ? 'dashed' : 'solid' }} />{label}</li>
          ))}
        </ul>
      )}
    </>
  );
}
