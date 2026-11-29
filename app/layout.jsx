import { AntdRegistry } from '@ant-design/nextjs-registry';
import 'antd/dist/reset.css';
import ThemeProvider from '../components/ThemeProvider';
import './styles.css';

export const metadata = { title: { default: 'Sweety', template: '%s · Sweety' } };

export default function RootLayout({ children }) {
  return <html lang="en"><body><AntdRegistry><ThemeProvider>{children}</ThemeProvider></AntdRegistry></body></html>;
}
