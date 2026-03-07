"use client"
import Footer from '@/components/sidebar/footer'
import { Sidebar } from '@/components/sidebar/sidebar'
import React, { useState, useCallback } from 'react'

export default function DashboardCom({ children }: { children: React.ReactNode }) {
    const [collapsed, setCollapsed] = useState(false)
    const handleSetCollapsed = useCallback((v: boolean) => setCollapsed(v), [])
  return (
    <div className="flex min-h-screen overflow-hidden">
            {/* Sidebar - Fixed Width and Non-Scrolling */}
            <div className={`${  collapsed ? "w-[6.5rem]" : "w-64"}  hidden lg:block transition-all duration-300 ease-in-out `}>
              <Sidebar className="h-full fixed top-50 left-0  " setCollapsed={handleSetCollapsed} collapsed={collapsed} />
            </div>

            {/* Main Content - Scrollable */}
            <main className="flex-1 px-4 py-8 sm:p-8 pt-6 overflow-y-auto min-h-screen">
              {children}
              <Footer />
            </main>
          </div>
  )
}
