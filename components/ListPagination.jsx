import { Pagination } from 'antd';

export default function ListPagination({ label, ...props }) {
  return <nav className="readings-pagination" aria-label={label}>
    <Pagination align="center" size="small" showLessItems {...props} />
  </nav>;
}
