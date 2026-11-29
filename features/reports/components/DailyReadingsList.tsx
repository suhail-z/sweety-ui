import { GLUCOSE_UNIT } from '../reports.constants';
import GlucoseValue from '../../GlucoseValue';
import type { ReportReading } from '../reports.types';

export default function DailyReadingsList({ readings }: { readings: ReportReading[] }) {
  return (
    <section className="report-daily" aria-labelledby="report-readings-heading">
      <h3 id="report-readings-heading">Readings on this day</h3>
      <div className="report-table-wrap">
        <table aria-labelledby="report-readings-heading">
          <thead><tr><th scope="col">Reading slot</th><th scope="col">Glucose (mg/dL)</th></tr></thead>
          <tbody>
            {readings.map(reading => (
              <tr key={reading.id}><td>{reading.slotLabel}</td><td><GlucoseValue value={reading.valueMgDl} /></td></tr>
            ))}
          </tbody>
        </table>
      </div>
      <ul className="report-reading-cards">
        {readings.map(reading => (
          <li key={reading.id}>
            <span>{reading.slotLabel}</span>
            <strong><GlucoseValue value={reading.valueMgDl} /> <small>{GLUCOSE_UNIT}</small></strong>
          </li>
        ))}
      </ul>
    </section>
  );
}
