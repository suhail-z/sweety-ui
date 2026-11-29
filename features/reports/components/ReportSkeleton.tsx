import { Skeleton } from 'antd';

export default function ReportSkeleton({ daily }: { daily: boolean }) {
  return (
    <div aria-hidden="true" className="report-skeleton" data-testid="report-skeleton">
      <div className="report-header">
        <Skeleton.Input size="small" />
        <Skeleton.Input size="small" />
      </div>
      <div className="report-stats">
        {[0, 1, 2, 3].map(card => <Skeleton.Input key={card} block className="report-skeleton-card" />)}
      </div>
      {daily && <div className="report-skeleton-rows">
        {[0, 1, 2].map(row => <Skeleton.Input key={row} block />)}
      </div>}
      {!daily && <div className="trend-card trend-chart trend-skeleton" data-testid="trend-skeleton" />}
    </div>
  );
}
