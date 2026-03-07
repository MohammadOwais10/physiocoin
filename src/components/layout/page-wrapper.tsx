"use client";

import { ReactNode } from "react";

interface PageWrapperProps {
  children: ReactNode;
}

export function PageWrapper({ children }: PageWrapperProps) {
  return (
    <div className="min-h-screen bg-black text-white overflow-x-hidden">
      {children}
    </div>
  );
}
