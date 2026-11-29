import { Button, DatePicker } from 'antd';
import dayjs from 'dayjs';
import { localToday } from '../reports.format';

export default function ReportDatePicker({ date, onChange }: { date: string; onChange: (date: string) => void }) {
  const today = localToday();
  const dateFormat = 'YYYY-MM-DD';

  return (
    <div className="report-date">
      <DatePicker aria-label="Report date" className="report-date-field"
        value={dayjs(date)} allowClear={false}
        format={['MMM D, YYYY', dateFormat]}
        minDate={dayjs('2000-01-01')} maxDate={dayjs(today)}
        onChange={value => {
          if (value && !value.isAfter(today, 'day')) onChange(value.format(dateFormat));
        }} />
      {date !== today && <Button type="text" onClick={() => onChange(today)}>Today</Button>}
    </div>
  );
}
