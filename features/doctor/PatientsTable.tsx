import { EyeOutlined } from '@ant-design/icons';
import { Button, Table, type TableColumnsType } from 'antd';
import { useCompactTable } from '../../components/useCompactTable';
import type { Patient } from './api/doctorApi';

export default function PatientsTable({ rows, onView }: { rows: Patient[]; onView: (row: Patient, button: HTMLButtonElement) => void }) {
  const compact = useCompactTable();
  const view = (row: Patient) => <Button className="patient-view" type="link" aria-label={`View ${row.fullName}`}
    icon={<EyeOutlined />} onClick={event => onView(row, event.currentTarget)} />;
  const columns: TableColumnsType<Patient> = [
    { title: 'Name', dataIndex: 'fullName' },
    { title: 'Age', dataIndex: 'age', className: 'patient-age' },
    { title: 'Mobile number', dataIndex: 'mobileNumber' },
    { title: 'Email', dataIndex: 'email', ellipsis: true, render: email => <span title={email}>{email}</span> },
    { title: 'Actions', key: 'actions', align: 'right', width: 84, render: (_, row) => view(row) },
  ];
  if (!compact) return <Table size="small" rowKey="id" columns={columns} dataSource={rows} pagination={false} />;
  return <ul className="doctor-cards">
      {rows.map(row => <li key={row.id}>
        <div><strong>{row.fullName}</strong> <span className="patient-age">{row.age} years</span>
          <div>{row.mobileNumber}</div><div className="patient-email" title={row.email}>{row.email}</div></div>
        {view(row)}
      </li>)}
    </ul>;
}
