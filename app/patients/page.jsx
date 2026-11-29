import WorkspaceGate from '../../components/WorkspaceGate';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Patients' };

export default function Page() {
  return <WorkspaceGate section="patients" allowedRoles={['DOCTOR']} />;
}
