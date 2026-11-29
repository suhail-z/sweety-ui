import { AntdRegistry } from '@ant-design/nextjs-registry';
import 'antd/dist/reset.css';
import { AuthProvider } from '../components/AuthContext';
import ThemeProvider from '../components/ThemeProvider';
import './styles.css';

export const metadata = { title: { default: 'Sweety', template: '%s · Sweety' } };

export default function RootLayout({ children }) {
  return <html lang="en"><body><AntdRegistry><ThemeProvider><AuthProvider>{children}</AuthProvider></ThemeProvider></AntdRegistry></body></html>;
}
