import { BarChartOutlined } from '@ant-design/icons';
import { Button, Empty } from 'antd';
import { useRouter } from 'next/navigation';
import { EMPTY_TITLE } from '../reports.constants';

export default function ReportEmptyState({ showReadingsAction }: { showReadingsAction: boolean }) {
  const router = useRouter();

  return (
    <Empty className="report-empty" image={<span className="report-empty-icon"><BarChartOutlined /></span>}
      description={<><h3>{EMPTY_TITLE}</h3>{showReadingsAction && <p>Add readings and your report will appear here.</p>}</>}>
      {showReadingsAction && <Button type="primary" onClick={() => router.push('/readings')}>Go to My Readings</Button>}
    </Empty>
  );
}
