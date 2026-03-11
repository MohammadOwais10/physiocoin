'use client';

import React, { useState, useCallback } from 'react';
import AdminSidebar from '@/components/admin/AdminSidebar';
import Footer from '@/components/sidebar/footer';

export default function AdminCom({ children }: { children: React.ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);
  const handleSetCollapsed = useCallback((v: boolean) => setCollapsed(v), []);

  return (
    <div className="flex h-screen overflow-hidden">
      {/* Sidebar placeholder */}
      <div className={`${collapsed ? 'w-[4.5rem]' : 'w-60'} hidden lg:block shrink-0 transition-all duration-300 ease-in-out`}>
        <AdminSidebar
          className="h-screen fixed top-0 left-0"
          collapsed={collapsed}
          setCollapsed={handleSetCollapsed}
        />
      </div>

      {/* Main content */}
      <main className="flex-1 overflow-y-auto">
        <div className="px-4 py-8 sm:p-8 pt-6 min-h-full flex flex-col">
          <div className="flex-1">{children}</div>
          <Footer />
        </div>
      </main>
    </div>
  );
}
