import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { ConfigProvider } from 'antd';
import AuthForm from './AuthForm';

const router = vi.hoisted(() => ({ replace: vi.fn() }));
vi.mock('next/navigation', () => ({ useRouter: () => router }));

const fetchMock = vi.fn();
const account = {
  fullName: 'Alex Test', mobileNumber: '9876543210',
  email: 'alex@example.test', password: 'demo-password',
};

beforeEach(() => {
  router.replace.mockClear();
  fetchMock.mockReset();
  vi.stubGlobal('fetch', fetchMock);
});
afterEach(() => vi.unstubAllGlobals());

function renderForm(signup) {
  return render(<ConfigProvider theme={{ token: { motion: false } }}><AuthForm signup={signup} /></ConfigProvider>);
}

function submit(signup, values) {
  for (const [label, value] of Object.entries(values)) {
    fireEvent.change(screen.getByLabelText(label, { exact: false, selector: 'input' }), { target: { value } });
  }
  fireEvent.click(screen.getByRole('button', { name: signup ? 'Create account' : 'Sign in' }));
}

it.each([
  { signup: false, status: 200 },
  { signup: true, status: 201 },
  { signup: false, status: 401, message: 'Invalid mobile number, email, or password.' },
  { signup: true, status: 409, message: 'An account already uses that mobile number or email.' },
])('submits the auth form (signup=$signup, HTTP $status)', async ({ signup, status, message }) => {
  fetchMock.mockResolvedValue(Response.json({ message }, { status }));
  const payload = signup ? account : { identifier: account.email, password: status === 401 ? 'wrong-password' : account.password };
  renderForm(signup);
  submit(signup, {
    ...(signup ? { 'Full name': account.fullName, 'Mobile number': account.mobileNumber, Email: account.email }
      : { 'Email or mobile number': account.email }),
    Password: payload.password,
  });

  if (message) {
    expect((await screen.findByRole('alert')).textContent).toBe(message);
    expect(router.replace).not.toHaveBeenCalled();
  } else {
    await waitFor(() => expect(router.replace).toHaveBeenCalledWith('/workspace'));
  }
  expect(fetchMock).toHaveBeenCalledExactlyOnceWith('/api/auth/' + (signup ? 'signup' : 'login'), {
    method: 'POST', cache: 'no-store', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
});

it('shows signup field errors before sending a request', async () => {
  renderForm(true);
  submit(true, { 'Full name': account.fullName, 'Mobile number': account.mobileNumber, Email: 'invalid', Password: 'short' });

  await screen.findByText('Enter a valid email address.', {}, { timeout: 5000 });
  await waitFor(() => expect(screen.getAllByText('Use at least 8 characters.')).toHaveLength(2));
  expect(fetchMock).not.toHaveBeenCalled();
});
