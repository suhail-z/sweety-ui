'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { DeleteOutlined, EditOutlined, EyeOutlined, PlusOutlined } from '@ant-design/icons';
import { Alert, Button, DatePicker, Form, InputNumber, Select, Table } from 'antd';
import Modal from './Modal';
import { useCompactTable } from './useCompactTable';
import ListPagination from './ListPagination';
import dayjs from 'dayjs';
import { authenticatedRequest, authError } from '../utils/auth';
import { readingSlots as slots } from '../features/glucose.constants';
import GlucoseValue from '../features/GlucoseValue';

const dateFormatter = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeZone: 'UTC' });
const dateFormat = 'YYYY-MM-DD';
const pickerFormat = 'D MMM YYYY';
const displayDate = date => dateFormatter.format(new Date(date));

const columns = [
  { title: 'Date', dataIndex: 'readingDate', render: displayDate },
  { title: 'Reading slot', dataIndex: 'slotLabel' },
  { title: 'Glucose (mg/dL)', dataIndex: 'valueMgDl', align: 'right', render: value => <GlucoseValue value={value} /> },
];

const dialogSettings = {
  create: { title: 'New reading', okText: 'Save reading' },
  edit: { title: 'Edit reading', okText: 'Save changes' },
  view: { title: 'View reading', okText: 'Close', cancelButtonProps: { style: { display: 'none' } } },
  delete: { title: 'Delete reading', okText: 'Delete reading', okButtonProps: { danger: true } },
};

export default function MyReadings() {
  return <ReadingsTable />;
}

/** @param {{ fetcher?: (params: URLSearchParams, signal: AbortSignal) => Promise<unknown>, readOnly?: boolean }} props */
export function ReadingsTable({ fetcher, readOnly = false } = {}) {
  const router = useRouter();
  const compact = useCompactTable();
  const [query, setQuery] = useState({ page: 1, pageSize: 10 });
  const [result, setResult] = useState({ data: [], meta: { total: 0 } });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [open, setOpen] = useState(false);
  const [dialog, setDialog] = useState({ mode: 'create' });
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');

  const request = useCallback(async (path, options) => {
    const response = await authenticatedRequest('/api/glucose-readings' + path, options, () => router.replace('/login'));
    if (!response.ok) throw await authError(response);
    if (response.status !== 204) return response.json();
  }, [router]);

  useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams(Object.entries(query).filter(([, value]) => value !== ''));
    const load = fetcher ? fetcher(params, controller.signal) : request('?' + params, { signal: controller.signal });
    load.then(data => {
      if (controller.signal.aborted) return;
      const lastPage = Math.max(1, data.meta.totalPages);
      if (query.page > lastPage) {
        setQuery(current => ({ ...current, page: lastPage }));
      } else {
        setResult(data);
        setLoading(false);
      }
    }).catch(failure => {
      if (controller.signal.aborted) return;
      setError(failure.message);
      setLoading(false);
    });
    return () => controller.abort();
  }, [query, request, fetcher]);

  function loadPage(changes = {}) {
    setError('');
    setLoading(true);
    setQuery(current => ({ ...current, ...changes }));
  }

  function showDialog(mode, reading) {
    setSaveError('');
    setDialog({ mode, reading });
    setOpen(true);
  }

  const { mode, reading } = dialog;
  const settings = dialogSettings[mode];
  const isForm = mode === 'create' || mode === 'edit';

  async function saveReading(values) {
    if (saving) return;
    setSaving(true);
    setSaveError('');
    try {
      const path = reading ? '/' + encodeURIComponent(reading.id) : '';
      if (mode === 'delete') {
        await request(path, { method: 'DELETE' });
      } else {
        await request(path, {
          method: mode === 'edit' ? 'PATCH' : 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-Client-Time-Zone': Intl.DateTimeFormat().resolvedOptions().timeZone,
          },
          body: JSON.stringify({ ...values, readingDate: values.readingDate.format(dateFormat) }),
        });
      }
      setOpen(false);
      loadPage(mode === 'create' ? { page: 1 } : {});
    } catch (failure) {
      setSaveError(failure.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="readings-page" aria-labelledby={readOnly ? undefined : 'readings-title'}>
      <div className="readings-header">
        {!readOnly && <h1 id="readings-title">My Readings</h1>}
        <DatePicker.RangePicker
          aria-label="Reading date range"
          placeholder={['Start date', 'End date']}
          format={pickerFormat}
          separator="–"
          disabledDate={(date, { from }) => Boolean(from && Math.abs(date.diff(from, 'day')) >= 366)}
          onChange={dates => loadPage({
            page: 1,
            from: dates?.[0].format(dateFormat) ?? '',
            to: dates?.[1].format(dateFormat) ?? '',
          })}
        />
        {!readOnly && <Button type="primary" icon={<PlusOutlined />} onClick={() => showDialog('create')}>
          New reading
        </Button>}
      </div>
      {error && (
        <Alert className="readings-alert" type="error" showIcon message={error}
          action={<Button onClick={() => loadPage()}>Retry</Button>} />
      )}
      {(!readOnly || !compact) && <Table
        size="small"
        rowKey="id"
        columns={[
          ...columns,
          ...(readOnly ? [] : [{
            title: 'Actions',
            key: 'actions',
            align: 'right',
            render: (_, row) => (
              <div className="reading-actions">
                <Button
                  type="link"
                  aria-label="View reading"
                  icon={<EyeOutlined style={{ color: 'var(--color-primary)' }} />}
                  onClick={() => showDialog('view', row)}
                />
                <Button
                  type="link"
                  aria-label="Edit reading"
                  icon={<EditOutlined style={{ color: '#000' }} />}
                  onClick={() => showDialog('edit', row)}
                />
                <Button
                  type="link"
                  aria-label="Delete reading"
                  icon={<DeleteOutlined style={{ color: 'var(--color-error)' }} />}
                  onClick={() => showDialog('delete', row)}
                />
              </div>
            ),
          }]),
        ]}
        dataSource={error ? [] : result.data}
        loading={loading}
        scroll={{ x: 460 }}
        locale={{ emptyText: error || loading ? null : readOnly ? 'No readings found' : 'No results' }}
        pagination={false}
      />}
      {readOnly && compact && !error && <div className="doctor-cards">
        {loading && !result.data.length ? <p role="status">Loading readings…</p>
          : result.data.length ? <ul>{result.data.map(row => <li key={row.id}>
            <div><strong>{displayDate(row.readingDate)}</strong><div>{row.slotLabel}</div></div>
            <GlucoseValue value={row.valueMgDl} />
          </li>)}</ul> : <p>No readings found</p>}
      </div>}
        <ListPagination label="Readings pagination"
          current={query.page}
          pageSize={query.pageSize}
          total={result.meta.total}
          pageSizeOptions={[10, 20]}
          showSizeChanger={{ 'aria-label': 'Readings per page' }}
          disabled={loading || Boolean(error)}
          onChange={(page, size) => loadPage({ page: size === query.pageSize ? page : 1, pageSize: size })}
        />
      {!readOnly && <Modal
        {...settings}
        open={open}
        confirmLoading={saving}
        cancelButtonProps={{ ...settings.cancelButtonProps, disabled: saving }}
        okButtonProps={isForm ? { htmlType: 'submit', form: 'reading-form' } : settings.okButtonProps}
        closable={!saving}
        keyboard={!saving}
        maskClosable={false}
        destroyOnHidden
        onCancel={() => setOpen(false)}
        onOk={mode === 'delete' ? () => saveReading() : mode === 'view' ? () => setOpen(false) : undefined}
      >
        {saveError && <Alert className="readings-alert" type="error" showIcon message={saveError} />}
        {isForm && <Form key={mode + (reading?.id ?? '')} id="reading-form" layout="vertical" requiredMark={true}
          disabled={saving} initialValues={{
            readingDate: reading ? dayjs(reading.readingDate) : dayjs(),
            slot: reading?.slot,
            valueMgDl: reading?.valueMgDl,
          }}
          onFinish={saveReading}>
          <Form.Item name="readingDate" label="Date" rules={[
            { required: true, message: 'Enter a reading date.' },
            { validator: (_, date) => !date || !date.isAfter(dayjs(), 'day')
              ? Promise.resolve() : Promise.reject(new Error('Date cannot be in the future.')) },
          ]}>
            <DatePicker format={pickerFormat} />
          </Form.Item>
          <Form.Item name="slot" label="Reading slot"
            rules={[{ required: true, message: 'Select a reading slot.' }]}>
            <Select options={slots} placeholder="Select a slot" />
          </Form.Item>
          <Form.Item name="valueMgDl" label="Glucose (mg/dL)" rules={[
            { required: true, message: 'Please enter a glucose value.' },
            { type: 'integer', min: 40, max: 600, message: 'Value must be between 40 and 600 mg/dl.' },
          ]}>
            <InputNumber controls={false} suffix="mg/dL" />
          </Form.Item>
        </Form>}
        {mode === 'delete' && <p>Delete this glucose reading?</p>}
        {reading && !isForm && (
          <dl className="reading-details">
            <dt>Date</dt>
            <dd>{displayDate(reading.readingDate)}</dd>
            <dt>Reading slot</dt>
            <dd>{reading.slotLabel}</dd>
            <dt>Glucose</dt>
            <dd>{reading.valueMgDl} mg/dL</dd>
          </dl>
        )}
      </Modal>}
    </section>
  );
}
