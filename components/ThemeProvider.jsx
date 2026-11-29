'use client';

import { ConfigProvider } from 'antd';

// Ant Design uses these values to derive component tokens.
const theme = {
  token: {
    colorPrimary: '#0E7C86',
    colorPrimaryHover: '#0A6169',
    colorPrimaryActive: '#0A6169',
    colorPrimaryBg: '#E3F4F4',
    colorLink: '#0E7C86',
    colorLinkHover: '#0A6169',
    colorLinkActive: '#0A6169',
    colorBgLayout: '#F5FAFA',
    colorBgContainer: '#FFFFFF',
    colorBgElevated: '#FFFFFF',
    colorBorder: '#D6E6E7',
    colorBorderSecondary: '#D6E6E7',
    colorText: '#12343B',
    colorTextSecondary: '#5B7479',
    colorTextTertiary: '#5B7479',
    colorTextLightSolid: '#FFFFFF',
    colorError: '#C2402E',
    colorErrorBg: '#FDEBE8',
    colorErrorBorder: '#E5604D',
    fontFamily: 'var(--font-sans)',
    fontSize: 14,
    fontSizeHeading2: 28,
    borderRadius: 8,
    borderRadiusSM: 6,
    borderRadiusLG: 12,
    controlHeight: 44,
  },
  components: {
    Avatar: { containerSize: 32 },
    Button: { primaryShadow: 'none' },
    Card: { bodyPadding: 24 },
    Form: { itemMarginBottom: 20 },
    Menu: { itemBorderRadius: 8, itemHeight: 44 },
  },
};

export default function ThemeProvider({ children }) {
  return <ConfigProvider theme={theme}>{children}</ConfigProvider>;
}
