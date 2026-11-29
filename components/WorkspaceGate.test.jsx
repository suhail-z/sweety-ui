import { render, waitFor } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { AuthProvider } from './AuthContext';
import WorkspaceGate from './WorkspaceGate';

const { router, workspaceUser } = vi.hoisted(() => ({ router: { replace: vi.fn() }, workspaceUser: vi.fn() }));
vi.mock('next/navigation', () => ({ useRouter: () => router }));
vi.mock('../utils/auth', async importOriginal => ({ ...await importOriginal(), workspaceUser }));
vi.mock('./Workspace', () => ({ default: () => <div>Workspace</div> }));

it.each([
  ['DOCTOR', 'readings', ['PATIENT'], '/patients'],
  ['PATIENT', 'patients', ['DOCTOR'], '/readings'],
])('redirects %s away from %s', async (role, section, allowedRoles, home) => {
  router.replace.mockClear();
  workspaceUser.mockResolvedValue({ role });
  const view = render(<AuthProvider><WorkspaceGate section={section} allowedRoles={allowedRoles} /></AuthProvider>);
  await waitFor(() => expect(router.replace).toHaveBeenCalledWith(home));
  expect(view.queryByText('Workspace')).toBeNull();
});
