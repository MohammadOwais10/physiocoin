"use client";
import {
  useAppKit,
  useAppKitAccount,
} from "@reown/appkit/react";
import Link from "next/link";
import MobileMenuDashboard from "./MobileMenuDashboard";
import { ChevronLeft, LogOut } from "lucide-react";
import { useAuth, getUserDisplayName } from "@/context/AuthContext";

const TopBar = () => {
  const { open } = useAppKit();
  const { address, isConnected } = useAppKitAccount();
  const { user, isAuthenticated, logout } = useAuth();

  return (
    <header className="sticky top-0 z-50 w-full h-16 bg-surface-card/80 backdrop-blur-md border-b border-emerald-500/20">
      <div className="h-full px-4 sm:px-6 flex items-center justify-between gap-4">
        {/* Back to home */}
        <Link href="/" className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors">
          <ChevronLeft size={18} />
          <span className="hidden sm:block text-sm">Home</span>
        </Link>

        {/* Right */}
        <div className="flex items-center gap-3">
          {/* Authenticated user badge */}
          {isAuthenticated && user && (
            <div className="hidden sm:flex items-center gap-2 rounded-full border border-emerald-500/80 bg-emerald-500/10 px-4 py-3">
              <div className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-xs text-gray-300 font-bold">{getUserDisplayName(user)}</span>
            </div>
          )}

          {/* Wallet button */}
          {isConnected && address ? (
            <div className="border border-green-500/50 cursor-pointer rounded-pill flex items-center bg-green-500/10 p-0.5">
              {/* @ts-expect-error appkit web component */}
              <appkit-account-button balance="hide" />
            </div>
          ) : (
            <button
              onClick={() => open()}
              className="h-10 px-4 bg-gradient-to-r from-emerald-500 to-emerald-700 rounded-full text-sm font-medium text-white"
            >
              Connect Wallet
            </button>
          )}

         

          <MobileMenuDashboard />
        </div>
      </div>
    </header>
  );
};

export default TopBar;
