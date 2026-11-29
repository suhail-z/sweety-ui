import WorkspaceGate from '../../components/WorkspaceGate';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Reports' };

export default function Page() {
  return <WorkspaceGate section="reports" />;
}
