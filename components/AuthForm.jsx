'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Alert, Button, Card, DatePicker, Form, Input, Typography } from 'antd';
import dayjs from 'dayjs';
import { useAuth } from './AuthContext';
import { localToday } from '../features/reports/reports.format';
import { authError, authRequest, homeForRole, workspaceUser } from '../utils/auth';
import Brand from './Brand';

const mobilePattern = /^\+[1-9][0-9]{7,11}$/;
const identifierHint = 'Enter mobile number with prefix or valid email ID.';
const mobileLengthError = 'Use at most 12 digits, including the country code.';
const emailPattern = /^[^\s@\x00-\x1f\x7f]+@[^\s@\x00-\x1f\x7f]+\.[^\s@\x00-\x1f\x7f]+$/;

function normalizeMobileNumber(value) {
  const number = value?.trim().replace(/[\p{Zs}\p{Pd}()]/gu, '');
  if (number?.startsWith('00')) return '+' + number.slice(2);
  if (number && /^[1-9][0-9]{9}$/.test(number)) return '+91' + number;
  return number;
}

function isValidEmail(value) {
  return value.length <= 254 && emailPattern.test(value);
}

function mobileError(number, fallback) {
  return /^\+?[0-9]{13,}$/.test(number) ? mobileLengthError : fallback;
}

export default function AuthForm({ signup = false, checkSession = false }) {
  const router = useRouter();
  const { setUser } = useAuth();
  const [form] = Form.useForm();
  const today = localToday();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!checkSession) return;
    let active = true;
    workspaceUser().then(user => {
      if (!active || !user) return;
      setUser(user);
      router.replace(homeForRole(user.role));
    }).catch(() => {});
    return () => { active = false; };
  }, [checkSession, router, setUser]);

  async function submit(values) {
    setError('');
    setPending(true);
    try {
      const body = signup ? { ...values, dateOfBirth: values.dateOfBirth.format('YYYY-MM-DD') } : values;
      const response = await authRequest(signup ? 'signup' : 'login', { method: 'POST', body });
      if (!response.ok) throw await authError(response);
      const { user } = await response.json();
      setUser(user);
      router.replace(homeForRole(user.role));
    } catch (failure) {
      const field = failure.field ?? { EMAIL_TAKEN: 'email', MOBILE_TAKEN: 'mobileNumber' }[failure.code];
      if (signup && field) form.setFields([{ name: field, errors: [failure.message] }]);
      else setError(failure.message);
      setPending(false);
    }
  }

  return (
    <main className={signup ? 'auth-screen auth-screen-signup' : 'auth-screen'}>
      <Card className="auth-card">
        <Brand />
        <Typography.Title level={2}>{signup ? 'Create an account' : 'Sign in'}</Typography.Title>
        {error && <Alert className="auth-alert" type="error" showIcon message={error} />}
        <Form form={form} layout="vertical" noValidate requiredMark={true} onFinish={submit} disabled={pending}>
          {signup && <>
            <Form.Item name="fullName" label="Full name" rules={[{
              required: true, transform: value => value?.trim(), min: 2, max: 100,
              message: 'Please enter your full name.',
            }]}>
              <Input autoComplete="name" />
            </Form.Item>
            <Form.Item name="email" label="Email" rules={[
              { required: true, whitespace: true, message: 'Please enter your email.' },
              { validator: (_, value) => !value?.trim() || isValidEmail(value.trim())
                ? Promise.resolve() : Promise.reject(new Error('Please enter a valid email address.')) },
            ]}>
              <Input inputMode="email" autoComplete="email" autoCapitalize="none" spellCheck={false} />
            </Form.Item>
          </>}
          {signup ? (
            <Form.Item name="mobileNumber" label="Mobile number"
              extra={identifierHint} rules={[
              { required: true, whitespace: true, message: 'Please enter your mobile number.' },
              {
                validator: (_, value) => {
                  const number = normalizeMobileNumber(value);
                  if (!number || mobilePattern.test(number)) return Promise.resolve();
                  return Promise.reject(new Error(mobileError(number, 'Please enter a valid mobile number.')));
                },
              },
            ]}>
              <Input type="tel" autoComplete="tel" placeholder="9876543210" />
            </Form.Item>
          ) : (
            <Form.Item name="identifier" label="Email or mobile number"
              extra={identifierHint} rules={[
              { required: true, whitespace: true, message: 'Enter your email or mobile number.' },
              {
                validator: (_, value) => {
                  const identifier = value?.trim();
                  const number = normalizeMobileNumber(identifier);
                  if (!identifier || mobilePattern.test(number) || isValidEmail(identifier)) {
                    return Promise.resolve();
                  }
                  return Promise.reject(new Error(mobileError(number, identifierHint)));
                },
              },
            ]}>
              <Input autoComplete="username" autoCapitalize="none" spellCheck={false} />
            </Form.Item>
          )}
          {signup && (
            <Form.Item name="dateOfBirth" label="Date of birth" rules={[
              { required: true, message: 'Please enter your date of birth.' },
              { validator: (_, value) => {
                if (!value) return Promise.resolve();
                const date = value.format('YYYY-MM-DD');
                if (date > today) return Promise.reject(new Error('Date of birth cannot be in the future.'));
                const age = Number(today.slice(0, 4)) - Number(date.slice(0, 4)) - Number(today.slice(5) < date.slice(5));
                return date >= '1900-01-01' && age <= 120 ? Promise.resolve()
                  : Promise.reject(new Error('Please enter a valid date of birth.'));
              } },
            ]}>
              <DatePicker format="YYYY-MM-DD" minDate={dayjs('1900-01-01')} maxDate={dayjs(today)}
                autoComplete="bday" style={{ width: '100%' }}
                popupAlign={{ offset: [0, 0], overflow: { adjustX: 1, adjustY: 1, shiftX: true, shiftY: true } }}
                classNames={{ popup: { root: 'signup-birth-date-popup' } }} />
            </Form.Item>
          )}
          <Form.Item name="password" label="Password" rules={[
            { required: true, ...(signup && { message: 'Use a password with at least 8 characters and no more than 72 bytes.' }) },
            ...(signup ? [{ validator: (_, value) => !value || ([...value].length >= 8 && new TextEncoder().encode(value).length <= 72)
              ? Promise.resolve() : Promise.reject(new Error('Use a password with at least 8 characters and no more than 72 bytes.')) }] : []),
          ]}
            extra={signup ? 'Use at least 8 characters.' : undefined}>
            <Input.Password autoComplete={signup ? 'new-password' : 'current-password'} />
          </Form.Item>
          <Button type="primary" htmlType="submit" block loading={pending}>
            {signup ? 'Create account' : 'Sign in'}
          </Button>
        </Form>
        <div className="auth-links">
          <Link href={signup ? '/login' : '/signup'}>{signup ? 'Back to sign in' : 'Create an account'}</Link>
        </div>
      </Card>
    </main>
  );
}
