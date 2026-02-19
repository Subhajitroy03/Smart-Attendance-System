import type { Metadata } from 'next';
import { Toaster } from 'react-hot-toast';
import SessionProvider from '@/components/SessionProvider';
import '@/styles/globals.css';

export const metadata: Metadata = {
  title: 'Smart Attendance Monitoring',
  description: 'Modern attendance tracking and management system for educational institutions',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <SessionProvider>
          {children}
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 3500,
              style: {
                background: '#1e2230',
                color: '#f0f2f8',
                border: '1px solid #2a2f3d',
                borderRadius: '10px',
                fontFamily: 'DM Sans, system-ui, sans-serif',
                fontSize: '14px',
              },
              success: {
                iconTheme: { primary: '#10b981', secondary: '#1e2230' },
              },
              error: {
                iconTheme: { primary: '#f43f5e', secondary: '#1e2230' },
              },
            }}
          />
        </SessionProvider>
      </body>
    </html>
  );
}
