import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Physio Coin | Auth',
};

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen dashboardbg flex flex-col">
      {/* Header */}
      <header className="px-6 py-4 border-b border-emerald-500/20">
        <Link href="/" className="flex items-center gap-2">
          <Image src="/images/home/logo.png" width={36} height={36} alt="Physio Coin" />
          <span className="text-white font-bold text-lg">Physio Coin</span>
        </Link>
      </header>

      {/* Main */}
      <main className="flex-1 flex items-center justify-center px-4 py-12">
        {children}
      </main>
    </div>
  );
}
