import { useEffect, useState } from 'react';
import { Alert, Button, Skeleton } from 'antd';
import { getPatient, type PatientDetail } from '../api/doctorApi';

const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
function formatDate(value: string) {
  const [year, month, day] = value.slice(0, 10).split('-').map(Number);
  return `${months[month - 1]} ${day}, ${year}`;
}

export default function PatientDetailsTab({ patientId }: { patientId: string }) {
  const [data, setData] = useState<PatientDetail>();
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    getPatient(patientId, controller.signal).then(patient => {
      if (!controller.signal.aborted) setData(patient);
    }).catch(failure => {
      if (!controller.signal.aborted) setError(failure.message);
    });
    return () => controller.abort();
  }, [patientId, attempt]);

  if (error) return <Alert type="error" showIcon message={error} action={
    <Button onClick={() => { setError(''); setAttempt(value => value + 1); }}>Try again</Button>} />;
  if (!data) return <div role="status" aria-label="Loading patient details"><Skeleton active /></div>;
  const fields = [
    ['Full name', data.fullName], ['Age', `${data.age} years`], ['Date of birth', formatDate(data.dateOfBirth)],
    ['Mobile number', data.mobileNumber], ['Email', data.email], ['Member since', formatDate(data.createdAt)],
  ];
  return <dl className="patient-details">
    {fields.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
  </dl>;
}
