'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Alert, Button, Spin } from 'antd';
import { workspaceUser } from '../utils/auth';
import Workspace from './Workspace';

export default function WorkspaceGate({ section = 'readings' }) {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    workspaceUser().then(profile => {
      if (!active) return;
      if (profile) setUser(profile);
      else router.replace('/login');
    }).catch(failure => {
      if (active) setError(failure.message);
    });
    return () => { active = false; };
  }, [attempt, router]);

  if (user) return <Workspace user={user} section={section} />;

  return (
    <main className="auth-screen">
      {error ? (
        <Alert type="error" showIcon message={error} action={
          <Button onClick={() => { setError(''); setAttempt(count => count + 1); }}>Retry</Button>
        } />
      ) : <div role="status"><Spin /> Checking your session…</div>}
    </main>
  );
}
