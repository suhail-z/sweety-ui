import { useCallback } from 'react';
import { ReadingsTable } from '../../../components/MyReadings';
import { getPatientReadings } from '../api/doctorApi';

export default function PatientReadingsTab({ patientId }: { patientId: string }) {
  const fetcher = useCallback((params: URLSearchParams, signal: AbortSignal) =>
    getPatientReadings(patientId, params, signal), [patientId]);
  return <ReadingsTable fetcher={fetcher} readOnly />;
}
