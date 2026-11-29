import { useCallback, useState } from 'react';
import { ReportsView } from '../../reports/ReportsPage';
import { localToday } from '../../reports/reports.format';
import type { ReportType } from '../../reports/reports.types';
import { getPatientReport } from '../api/doctorApi';

export default function PatientReportsTab({ patientId }: { patientId: string }) {
  const [type, setType] = useState<ReportType>('daily');
  const [date, setDate] = useState(localToday);
  const fetcher = useCallback((report: ReportType, date?: string, signal?: AbortSignal) =>
    getPatientReport(patientId, report, date, signal), [patientId]);
  return <ReportsView type={type} date={date} onTypeChange={setType} onDateChange={setDate} fetcher={fetcher} embedded />;
}
