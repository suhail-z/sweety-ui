'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Alert, Button, Spin } from 'antd';
import { useAuth } from './AuthContext';
import { homeForRole, workspaceUser } from '../utils/auth';
import Workspace from './Workspace';

export default function WorkspaceGate({ section = 'readings', allowedRoles = ['PATIENT'] }) {
  const router = useRouter();
  const { user, setUser } = useAuth();
  const [checked, setChecked] = useState(false);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    workspaceUser().then(profile => {
      if (!active) return;
      setUser(profile);
      setChecked(true);
      if (!profile) router.replace('/login');
    }).catch(failure => {
      if (active) setError(failure.message);
    });
    return () => { active = false; };
  }, [attempt, router, setUser]);

  const canEnter = checked && user && allowedRoles.includes(user.role);
  useEffect(() => {
    if (checked && user && !canEnter) router.replace(homeForRole(user.role));
  }, [checked, user, canEnter, router]);
  if (canEnter) return <Workspace user={user} section={section} />;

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
