import { HIGH_ABOVE, LOW_BELOW } from './glucose.constants';

export default function GlucoseValue({ value }: { value: number }) {
  const range = value < LOW_BELOW ? 'low' : value > HIGH_ABOVE ? 'high' : 'normal';

  return (
    <span className={`glucose-value glucose-value--${range}`}>
      {value}<span className="report-visually-hidden"> ({range})</span>
    </span>
  );
}
