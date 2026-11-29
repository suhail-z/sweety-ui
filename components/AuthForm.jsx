'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Alert, Button, Card, Form, Input, Typography } from 'antd';
import { authError, authRequest } from '../utils/auth';
import Brand from './Brand';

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
    <main className="auth-screen">
      <Card className="auth-card">
        <Brand />
        <Typography.Title level={2}>{signup ? 'Create an account' : 'Sign in'}</Typography.Title>
        {error && <Alert className="auth-alert" type="error" showIcon message={error} />}
        <Form layout="vertical" requiredMark={false} onFinish={submit} disabled={pending}>
          {signup && (
            <Form.Item name="fullName" label="Full name" rules={[{ required: true, whitespace: true }]}>
              <Input autoComplete="name" />
            </Form.Item>
          )}
          <Form.Item name="mobileNumber" label="Mobile number"
            normalize={signup ? (value) => {
              const prefix = value.trimStart().startsWith('+') ? '+' : '';
              return prefix + value.replace(/[^0-9]/g, '').slice(0, 12);
            } : undefined}
            rules={[
              { required: true },
              {
                pattern: signup ? /^\+[1-9][0-9]{7,11}$/ : /^\+[1-9][0-9]{7,14}$/,
                message: 'Enter an international number, such as +919876543210.',
              },
            ]}>
            <Input type="tel" autoComplete={signup ? 'tel' : 'username'} placeholder="+919876543210" />
          </Form.Item>
          {signup && (
            <Form.Item name="email" label="Email (optional)" rules={[{ type: 'email' }]}>
              <Input type="email" autoComplete="email" />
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
