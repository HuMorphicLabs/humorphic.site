import type { Metadata } from 'next';
import Script from 'next/script';
import { createElement } from 'react';
import './lab.css';

export const metadata: Metadata = {
  title: 'HumorPHiC labs | Humanoid robotics',
  description: 'Explore our humanoid prototype, engineering challenges, lab photographs and team.',
  icons: { icon: '/copper.png' },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="stylesheet" href="/humorphic.css" />
        <link rel="stylesheet" href="/site-shell.css" />
      </head>
      <body className="lab-shell">
        {createElement('lab-navigation')}
        <main>{children}</main>
        {createElement('lab-footer')}
        <Script src="/site-shell.js" />
        <Script src="/lab-ui.js" />
        <Script src="/content.js" />
      </body>
    </html>
  );
}
