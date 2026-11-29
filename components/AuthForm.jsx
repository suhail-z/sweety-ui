'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Alert, Button, Card, Form, Input, Typography } from 'antd';
import { authError, authRequest } from '../utils/auth';
import Brand from './Brand';

const internationalMobilePattern = /^\+[1-9][0-9]{7,14}$/;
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

export default function AuthForm({ signup = false }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');

  async function submit(values) {
    setError('');
    setPending(true);
    try {
      const response = await authRequest(signup ? 'signup' : 'login', { method: 'POST', body: values });
      if (!response.ok) throw await authError(response);
      router.replace('/workspace');
    } catch (failure) {
      setError(failure.message);
      setPending(false);
    }
  }

  return (
    <main className={signup ? 'auth-screen auth-screen-signup' : 'auth-screen'}>
      <Card className="auth-card">
        <Brand />
        <Typography.Title level={2}>{signup ? 'Create an account' : 'Sign in'}</Typography.Title>
        {error && <Alert className="auth-alert" type="error" showIcon message={error} />}
        <Form layout="vertical" requiredMark={true} onFinish={submit} disabled={pending}>
          {signup && (
            <Form.Item name="fullName" label="Full name" rules={[{ required: true, whitespace: true }]}>
              <Input autoComplete="name" />
            </Form.Item>
          )}
          {signup ? (
            <Form.Item name="mobileNumber" label="Mobile number"
              extra="For numbers outside India, include the country code." rules={[
              { required: true },
              {
                transform: normalizeMobileNumber,
                pattern: internationalMobilePattern,
                message: 'Enter a valid mobile number, such as 9876543210.',
              },
            ]}>
              <Input type="tel" autoComplete="tel" placeholder="9876543210" />
            </Form.Item>
          ) : (
            <Form.Item name="identifier" label="Email or mobile number"
              extra="For numbers outside India, include the country code." rules={[
              { required: true, whitespace: true, message: 'Enter your email or mobile number.' },
              {
                validator: (_, value) => {
                  const identifier = value?.trim();
                  if (!identifier || internationalMobilePattern.test(normalizeMobileNumber(identifier))
                    || isValidEmail(identifier)) {
                    return Promise.resolve();
                  }
                  return Promise.reject(new Error('Enter a valid email or international mobile number.'));
                },
              },
            ]}>
              <Input autoComplete="username" autoCapitalize="none" spellCheck={false} />
            </Form.Item>
          )}
          {signup && (
            <Form.Item name="email" label="Email" rules={[
              { required: true, whitespace: true, message: 'Enter your email address.' },
              {
                validator: (_, value) => {
                  const email = value?.trim();
                  return !email || isValidEmail(email)
                    ? Promise.resolve()
                    : Promise.reject(new Error('Enter a valid email address.'));
                },
              },
            ]}>
              <Input inputMode="email" autoComplete="email" autoCapitalize="none" spellCheck={false} />
            </Form.Item>
          )}
          <Form.Item name="password" label="Password" rules={[
            { required: true },
            ...(signup ? [{ min: 8, message: 'Use at least 8 characters.' }] : []),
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
