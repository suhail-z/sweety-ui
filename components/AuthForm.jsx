'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Alert, Button, Card, Form, Input, Typography } from 'antd';
import Brand from './Brand';

export default function AuthForm({ signup = false }) {
  const [submitted, setSubmitted] = useState(false);

  return (
    <main className="auth-screen">
      <Card className="auth-card">
        <Brand />
        <Typography.Title level={2}>{signup ? 'Create an account' : 'Sign in'}</Typography.Title>
        {submitted && (
          <Alert className="auth-alert" type="info" showIcon
            message="Account services are unavailable. You can still preview the workspace." />
        )}
        <Form layout="vertical" requiredMark={false} onFinish={() => setSubmitted(true)}>
          {signup && (
            <Form.Item name="name" label="Full name" rules={[{ required: true, whitespace: true }]}>
              <Input autoComplete="name" />
            </Form.Item>
          )}
          <Form.Item name="email" label="Email" rules={[{ required: true, type: 'email' }]}>
            <Input type="email" autoComplete="email" />
          </Form.Item>
          <Form.Item name="password" label="Password" rules={[{ required: true }]}>
            <Input.Password autoComplete={signup ? 'new-password' : 'current-password'} />
          </Form.Item>
          <Button type="primary" htmlType="submit" block>
            {signup ? 'Create account' : 'Sign in'}
          </Button>
        </Form>
        <div className="auth-links">
          <Link href={signup ? '/login' : '/signup'}>{signup ? 'Back to sign in' : 'Create an account'}</Link>
          <Link href="/workspace">Preview workspace</Link>
        </div>
      </Card>
    </main>
  );
}
