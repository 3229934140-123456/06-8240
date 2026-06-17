import Sidebar from './Sidebar';
import Header from './Header';
import { useEffect } from 'react';
import { useAppStore } from '@/store';

interface LayoutProps {
  children: React.ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  const initMockData = useAppStore((s) => s.initMockData);

  useEffect(() => {
    initMockData();
  }, [initMockData]);

  return (
    <div className="flex min-h-screen bg-neutral-50">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <Header />
        <main className="flex-1 p-6 overflow-auto animate-fade-in">
          {children}
        </main>
      </div>
    </div>
  );
}
