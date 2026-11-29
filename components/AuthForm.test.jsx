import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { ConfigProvider } from 'antd';
import AuthForm from './AuthForm';

const router = vi.hoisted(() => ({ replace: vi.fn() }));
vi.mock('next/navigation', () => ({ useRouter: () => router }));

const asyncOptions = { timeout: 5000 };
const fetchMock = vi.fn();
const account = {
  fullName: 'Alex Test', mobileNumber: '9876543210',
  email: 'alex@example.test', dateOfBirth: '1990-01-01', password: 'demo-password',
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
    const input = screen.getByLabelText(label, { exact: false, selector: 'input' });
    if (label === 'Date of birth') fireEvent.focus(input);
    fireEvent.change(input, { target: { value } });
    if (label === 'Date of birth') fireEvent.keyDown(input, { key: 'Enter' });
  }
  fireEvent.click(screen.getByRole('button', { name: signup ? 'Create account' : 'Sign in' }));
}

it.each([
  { signup: false, status: 200, role: 'PATIENT' },
  { signup: false, status: 200, role: 'DOCTOR' },
  { signup: true, status: 201, role: 'PATIENT' },
  { signup: false, status: 401, message: 'The email, mobile number or password is incorrect.' },
  { signup: true, status: 409, code: 'EMAIL_TAKEN', message: 'An account with this email already exists.' },
  { signup: true, status: 409, code: 'MOBILE_TAKEN', message: 'An account with this mobile number already exists.' },
])('submits the auth form (signup=$signup, HTTP $status)', async ({ signup, status, role, code, message }) => {
  fetchMock.mockResolvedValue(Response.json({ user: role && { role }, code, message }, { status }));
  const payload = signup ? account : { identifier: account.email, password: status === 401 ? 'wrong-password' : account.password };
  renderForm(signup);
  submit(signup, {
    ...(signup ? { 'Full name': account.fullName, 'Mobile number': account.mobileNumber, Email: account.email, 'Date of birth': account.dateOfBirth }
      : { 'Email or mobile number': account.email }),
    Password: payload.password,
  });

  if (code) {
    const hint = await screen.findByText(message, {}, asyncOptions);
    const input = screen.getByLabelText(code === 'EMAIL_TAKEN' ? 'Email' : 'Mobile number', { exact: false });
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(hint.closest('.ant-form-item') === input.closest('.ant-form-item')).toBe(true);
  } else if (message) {
    expect((await screen.findByRole('alert', {}, asyncOptions)).textContent).toBe(message);
    expect(router.replace).not.toHaveBeenCalled();
  } else {
    await waitFor(() => expect(router.replace).toHaveBeenCalledWith(role === 'DOCTOR' ? '/patients' : '/readings'), asyncOptions);
  }
  expect(fetchMock).toHaveBeenCalledExactlyOnceWith('/api/auth/' + (signup ? 'signup' : 'login'), {
    method: 'POST', cache: 'no-store', headers: { 'Content-Type': 'application/json' },
    body: expect.any(String),
  });
  expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toEqual(payload);
});

it('shows signup field errors before sending a request', async () => {
  renderForm(true);
  submit(true, { 'Full name': account.fullName, 'Mobile number': account.mobileNumber, Email: 'invalid', Password: 'short' });

  await screen.findByText('Please enter a valid email address.', {}, asyncOptions);
  await screen.findByText('Please enter your date of birth.');
  await screen.findByText('Use a password with at least 8 characters and no more than 72 bytes.');
  expect(fetchMock).not.toHaveBeenCalled();
});

it.each([true, false])('rejects mobile numbers over 12 digits (signup=%s)', async signup => {
  renderForm(signup);
  submit(signup, {
    [signup ? 'Mobile number' : 'Email or mobile number']: '+91 98765 432109',
    Password: account.password,
  });

  await screen.findByText('Use at most 12 digits, including the country code.', {}, asyncOptions);
  expect(fetchMock).not.toHaveBeenCalled();
});
