'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { BarChartOutlined, HistoryOutlined, LogoutOutlined, MenuFoldOutlined, MenuOutlined, MenuUnfoldOutlined, TeamOutlined, UserOutlined } from '@ant-design/icons';
import { Alert, Avatar, Button, Drawer, Dropdown, Layout, Menu } from 'antd';
import { useAuth } from './AuthContext';
import PatientsPage from '../features/doctor/PatientsPage';
import { authError, authRequest } from '../utils/auth';
import Brand from './Brand';
import MyReadings from './MyReadings';
import ReportsPage from '../features/reports/ReportsPage';

const navigation = [
  { key: 'readings', href: '/readings', icon: <HistoryOutlined />, label: 'My Readings', roles: ['PATIENT'] },
  { key: 'reports', href: '/reports', icon: <BarChartOutlined />, label: 'Reports', roles: ['PATIENT'] },
  { key: 'patients', href: '/patients', icon: <TeamOutlined />, label: 'Patients', roles: ['DOCTOR'] },
];

export default function Workspace({ user, section }) {
  const router = useRouter();
  const { setUser } = useAuth();
  const [collapsed, setCollapsed] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [error, setError] = useState('');

  async function signOut() {
    if (signingOut) return;
    setSigningOut(true);
    setError('');
    try {
      const response = await authRequest('logout', { method: 'POST' });
      if (!response.ok) throw await authError(response);
      setUser(null);
      router.replace('/login');
    } catch (failure) {
      setError(failure.message);
      setSigningOut(false);
    }
  }

  const active = navigation.find(item => item.key === section);
  const items = navigation.filter(item => item.roles.includes(user.role)).map(({ key, href, icon, label }) => ({
    key, icon, title: label,
    label: <Link href={href} aria-current={key === section ? 'page' : undefined}
      onClick={() => setDrawerOpen(false)}>{label}</Link>,
  }));

  const accountMenu = [
    { key: 'user', type: 'group', label: <><div>{user.fullName}</div><div>{user.email}</div></>, children: [
      { key: 'logout', icon: <LogoutOutlined />, label: 'Log out', disabled: signingOut, onClick: signOut },
    ] },
  ];

  return (
    <Layout hasSider className="workspace">
      <Layout.Sider theme="light" className="sidebar" width={184} collapsedWidth={80}
        collapsed={collapsed} breakpoint="lg" onCollapse={setCollapsed} trigger={null}>
        <div className="sidebar-header">
          <Brand compact={collapsed} />
          {!collapsed && <span className="sidebar-user-name" title={user.fullName}>{user.fullName}</span>}
        </div>
        <nav aria-label="Main navigation">
          <Menu mode="inline" selectedKeys={[section]} items={items} />
        </nav>
        <div className="sidebar-footer">
          <Button type="text" className="sidebar-toggle"
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-expanded={!collapsed}
            icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
            onClick={() => setCollapsed(!collapsed)}>
            {collapsed ? null : 'Collapse'}
          </Button>
        </div>
      </Layout.Sider>
      <Layout className="workspace-body">
        <Layout.Header className="app-bar">
          <Button type="text" className="mobile-nav-toggle" aria-label="Open navigation"
            aria-expanded={drawerOpen} icon={<MenuOutlined />} onClick={() => setDrawerOpen(true)} />
          <Dropdown menu={{ items: accountMenu }} trigger={['click']}>
            <Button type="text" className="account-button" aria-label="Account menu" loading={signingOut}>
              <Avatar icon={<UserOutlined />} />
            </Button>
          </Dropdown>
        </Layout.Header>
        <Drawer title="Navigation" placement="left" width={260} open={drawerOpen}
          onClose={() => setDrawerOpen(false)}>
          <nav aria-label="Main navigation">
            <Menu mode="inline" selectedKeys={[section]} items={items} />
          </nav>
        </Drawer>
        <Layout.Content className="workspace-content" aria-label={active.label}>
          {error && <Alert type="error" showIcon message={error}
            action={<Button onClick={signOut}>Retry sign-out</Button>} />}
          {section === 'patients' ? <PatientsPage /> : section === 'reports' ? <ReportsPage /> : <MyReadings />}
        </Layout.Content>
      </Layout>
    </Layout>
  );
}
