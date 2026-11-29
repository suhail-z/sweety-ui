'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { PlusOutlined } from '@ant-design/icons';
import { Alert, Button, Form, Input, InputNumber, Modal, Select, Table } from 'antd';
import { authError, workspaceUser } from '../utils/auth';

const slots = [
  { value: 'MORNING_FASTING', label: 'Morning fasting' },
  { value: 'AFTER_BREAKFAST', label: 'After breakfast' },
  { value: 'AFTER_LUNCH', label: 'After lunch' },
  { value: 'AFTER_DINNER', label: 'After dinner' },
];

const dateFormatter = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeZone: 'UTC' });
const columns = [
  { title: 'Date', dataIndex: 'readingDate', render: date => dateFormatter.format(new Date(date)) },
  { title: 'Reading slot', dataIndex: 'slotLabel' },
  { title: 'Glucose (mg/dL)', dataIndex: 'valueMgDl', align: 'right' },
];

function localDate() {
  const today = new Date();
  return [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, '0'),
    String(today.getDate()).padStart(2, '0'),
  ].join('-');
}

export default function MyReadings() {
  const router = useRouter();
  const [form] = Form.useForm();
  const [query, setQuery] = useState({ page: 1, pageSize: 10 });
  const [result, setResult] = useState({ data: [], meta: { total: 0 } });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');

  const request = useCallback(async (path, options) => {
    const send = () => fetch('/api/glucose-readings' + path, { cache: 'no-store', ...options });
    let response = await send();
    if (response.status === 401 && !options?.signal?.aborted) {
      if (await workspaceUser()) response = await send();
      else if (!options?.signal?.aborted) router.replace('/login');
    }
    if (!response.ok) throw await authError(response);
    return response.json();
  }, [router]);

  useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams(query);
    request('?' + params, { signal: controller.signal }).then(data => {
      if (!controller.signal.aborted) setResult(data);
    }).catch(failure => {
      if (!controller.signal.aborted) setError(failure.message);
    }).finally(() => {
      if (!controller.signal.aborted) setLoading(false);
    });
    return () => controller.abort();
  }, [query, request]);

  function loadPage(page, pageSize) {
    setError('');
    setLoading(true);
    setQuery({ page, pageSize });
  }

  async function saveReading(values) {
    if (saving) return;
    setSaving(true);
    setSaveError('');
    try {
      await request('', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Client-Time-Zone': Intl.DateTimeFormat().resolvedOptions().timeZone,
        },
        body: JSON.stringify(values),
      });
      setOpen(false);
      setError('');
      setLoading(true);
      setQuery(current => ({ ...current, page: 1 }));
    } catch (failure) {
      setSaveError(failure.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="readings-page" aria-labelledby="readings-title">
      <div className="readings-header">
        <h1 id="readings-title">My Readings</h1>
        <Button type="primary" icon={<PlusOutlined />} onClick={() => {
          setSaveError('');
          setOpen(true);
        }}>
          New reading
        </Button>
      </div>
      {error && (
        <Alert className="readings-alert" type="error" showIcon message={error}
          action={<Button onClick={() => loadPage(query.page, query.pageSize)}>Retry</Button>} />
      )}
      <Table
        rowKey="id"
        columns={columns}
        dataSource={error ? [] : result.data}
        loading={loading}
        scroll={{ x: 460 }}
        locale={{ emptyText: error || loading ? null : 'No results' }}
        pagination={error ? false : {
          current: query.page,
          pageSize: query.pageSize,
          total: result.meta.total,
          pageSizeOptions: [10, 20],
          showSizeChanger: result.meta.total > 10,
          hideOnSinglePage: result.meta.total <= 10,
          disabled: loading,
          onChange: (page, size) => loadPage(size === query.pageSize ? page : 1, size),
        }}
      />
      <Modal
        title="New reading"
        open={open}
        okText="Save reading"
        confirmLoading={saving}
        cancelButtonProps={{ disabled: saving }}
        closable={!saving}
        keyboard={!saving}
        maskClosable={false}
        destroyOnHidden
        onCancel={() => setOpen(false)}
        onOk={() => form.submit()}
      >
        {saveError && <Alert className="readings-alert" type="error" showIcon message={saveError} />}
        <Form form={form} layout="vertical" preserve={false} initialValues={{ readingDate: localDate() }}
          onFinish={saveReading}>
          <Form.Item name="readingDate" label="Date" rules={[
            { required: true, message: 'Enter a reading date.' },
            { validator: (_, date) => !date || date <= localDate()
              ? Promise.resolve() : Promise.reject(new Error('Reading date cannot be in the future.')) },
          ]}>
            <Input type="date" max={localDate()} disabled={saving} />
          </Form.Item>
          <Form.Item name="slot" label="Reading slot"
            rules={[{ required: true, message: 'Select a reading slot.' }]}>
            <Select options={slots} placeholder="Select a slot" disabled={saving} />
          </Form.Item>
          <Form.Item name="valueMgDl" label="Glucose (mg/dL)" rules={[
            { required: true, message: 'Enter a glucose reading.' },
            { type: 'integer', min: 40, max: 600, message: 'Enter a whole number between 40 and 600.' },
          ]}>
            <InputNumber className="reading-value" disabled={saving} />
          </Form.Item>
        </Form>
      </Modal>
    </section>
  );
}
