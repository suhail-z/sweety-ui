'use client';

import { useState } from 'react';
import Link from 'next/link';
import { HomeOutlined, LoginOutlined, MenuFoldOutlined, MenuUnfoldOutlined, UserOutlined } from '@ant-design/icons';
import { Avatar, Button, Dropdown, Layout, Menu } from 'antd';
import Brand from './Brand';

const navigation = [{ key: 'workspace', icon: <HomeOutlined />, label: 'Workspace' }];
const accountMenu = [{ key: 'login', icon: <LoginOutlined />, label: <Link href="/login">Sign in</Link> }];

export default function Workspace() {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <Layout className="workspace">
      <Layout.Header className="app-bar">
        <Brand />
        <Dropdown menu={{ items: accountMenu }} trigger={['click']}>
          <Button type="text" className="account-button" aria-label="Account menu">
            <Avatar icon={<UserOutlined />} />
          </Button>
        </Dropdown>
      </Layout.Header>
      <Layout hasSider className="workspace-body">
        <Layout.Sider theme="light" className="sidebar" width={240} collapsedWidth={80}
          collapsed={collapsed} breakpoint="sm" onCollapse={setCollapsed} trigger={null}>
          <nav aria-label="Main navigation">
            <Menu mode="inline" selectedKeys={['workspace']} items={navigation} />
          </nav>
          <Button type="text" className="sidebar-toggle"
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-expanded={!collapsed}
            icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
            onClick={() => setCollapsed(!collapsed)}>
            {collapsed ? null : 'Collapse'}
          </Button>
        </Layout.Sider>
        <Layout.Content className="workspace-content" aria-label="Workspace" />
      </Layout>
    </Layout>
  );
}
