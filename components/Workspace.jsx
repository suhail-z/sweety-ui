'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { HistoryOutlined, LogoutOutlined, MenuFoldOutlined, MenuUnfoldOutlined, UserOutlined } from '@ant-design/icons';
import { Alert, Avatar, Button, Dropdown, Layout, Menu } from 'antd';
import { authError, authRequest } from '../utils/auth';
import Brand from './Brand';
import MyReadings from './MyReadings';

const navigation = [{ key: 'readings', icon: <HistoryOutlined />, label: 'My Readings' }];

export default function Workspace({ user }) {
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [error, setError] = useState('');

  async function signOut() {
    if (signingOut) return;
    setSigningOut(true);
    setError('');
    try {
      const response = await authRequest('logout', { method: 'POST' });
      if (!response.ok) throw await authError(response);
      router.replace('/login');
    } catch (failure) {
      setError(failure.message);
      setSigningOut(false);
    }
  }

  const accountMenu = [
    { key: 'user', type: 'group', label: user.fullName, children: [
      { key: 'logout', icon: <LogoutOutlined />, label: 'Sign out', disabled: signingOut, onClick: signOut },
    ] },
  ];

  return (
    <Layout hasSider className="workspace">
      <Layout.Sider theme="light" className="sidebar" width={240} collapsedWidth={80}
        collapsed={collapsed} breakpoint="sm" onCollapse={setCollapsed} trigger={null}>
        <Brand compact={collapsed} />
        <nav aria-label="Main navigation">
          <Menu mode="inline" selectedKeys={['readings']} items={navigation} />
        </nav>
        <Button type="text" className="sidebar-toggle"
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          aria-expanded={!collapsed}
          icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
          onClick={() => setCollapsed(!collapsed)}>
          {collapsed ? null : 'Collapse'}
        </Button>
      </Layout.Sider>
      <Layout className="workspace-body">
        <Layout.Header className="app-bar">
          <Dropdown menu={{ items: accountMenu }} trigger={['click']}>
            <Button type="text" className="account-button" aria-label="Account menu" loading={signingOut}>
              <Avatar icon={<UserOutlined />} />
            </Button>
          </Dropdown>
        </Layout.Header>
        <Layout.Content className="workspace-content" aria-label="My Readings">
          {error && <Alert type="error" showIcon message={error}
            action={<Button onClick={signOut}>Retry sign-out</Button>} />}
          <MyReadings />
        </Layout.Content>
      </Layout>
    </Layout>
  );
}
