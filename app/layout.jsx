import { AntdRegistry } from '@ant-design/nextjs-registry';
import 'antd/dist/reset.css';
import './styles.css';

export const metadata = { title: 'Sweety' };

export default function RootLayout({ children }) {
  return <html lang="en"><body><AntdRegistry>{children}</AntdRegistry></body></html>;
}
