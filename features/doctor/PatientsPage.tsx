'use client';

import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { SearchOutlined } from '@ant-design/icons';
import { Alert, Button, Input, Skeleton } from 'antd';
import ListPagination from '../../components/ListPagination';
import { type Patient } from './api/doctorApi';
import { usePatients } from './hooks/usePatients';
import PatientDetailsModal from './PatientDetailsModal';
import PatientsTable from './PatientsTable';

function updateUrl(page: number, search: string) {
  const url = new URL(window.location.href);
  if (page > 1) url.searchParams.set('page', String(page));
  else url.searchParams.delete('page');
  if (search) url.searchParams.set('search', search);
  else url.searchParams.delete('search');
  window.history.pushState(null, '', url);
}

export default function PatientsPage() {
  const params = useSearchParams();
  const rawPage = Number(params.get('page'));
  const page = Number.isInteger(rawPage) && rawPage >= 1 && rawPage <= 2_147_483_647 ? rawPage : 1;
  const search = (params.get('search') ?? '').trim().slice(0, 100);
  const [draft, setDraft] = useState<{ origin: string; value: string }>();
  const urlKey = params.toString();
  const input = draft?.origin === urlKey ? draft.value : search;
  const [selected, setSelected] = useState<Patient | null>(null);
  const [open, setOpen] = useState(false);
  const opener = useRef<HTMLElement | null>(null);
  const { result, loading, error, retry } = usePatients(page, search);

  useEffect(() => {
    const next = input.trim();
    if (next === search) return;
    const timer = setTimeout(() => {
      setDraft(undefined);
      updateUrl(1, next);
    }, 300);
    return () => clearTimeout(timer);
  }, [input, search, urlKey]);

  const rows = result?.data ?? [];
  const meta = result?.meta;
  const from = rows.length && meta ? (meta.page - 1) * meta.pageSize + 1 : 0;
  return (
    <section className="readings-page patients-page" aria-labelledby="patients-title">
      <div className="readings-header"><h1 id="patients-title">Patients</h1></div>
      <Input className="patients-search" prefix={<SearchOutlined />} allowClear maxLength={100}
        aria-label="Search patients" placeholder="Search by name, email or mobile number"
        value={input} onChange={event => setDraft({ origin: urlKey, value: event.target.value })} />
      <div aria-busy={loading} className={loading && rows.length ? 'patients-refreshing' : undefined}>
        {error ? <Alert type="error" showIcon message={error} action={<Button onClick={retry}>Try again</Button>} />
          : loading && !rows.length ? <div role="status" aria-label="Loading patients">
            {Array.from({ length: 5 }, (_, index) => <div className="patients-skeleton" key={index}><Skeleton.Input active /></div>)}
          </div>
          : rows.length ? <PatientsTable rows={rows} onView={(row, button) => { opener.current = button; setSelected(row); setOpen(true); }} />
          : search && !meta?.total ? <div className="patients-empty"><strong>No patients found</strong><p>Try a different search.</p></div>
          : !meta?.total ? <div className="patients-empty">No patients have registered yet.</div>
          : <div className="patients-empty">No patients on this page.</div>}
      </div>
      {meta && meta.total > 0 && !error && <footer className="patients-footer">
        <span>Showing {from}{rows.length ? '–' + (from + rows.length - 1) : ''} of {meta.total} patients</span>
        <ListPagination label="Patients pagination" current={page} pageSize={10} total={meta.total}
          disabled={loading} onChange={(next: number) => updateUrl(next, search)} />
      </footer>}
      {selected && <PatientDetailsModal key={selected.id} patient={selected} open={open}
        onClose={() => setOpen(false)} afterClose={() => { setSelected(null); opener.current?.focus(); }} />}
    </section>
  );
}
