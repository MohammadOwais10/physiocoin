"use client";
import {
  useAppKit,
  useAppKitAccount,
} from "@reown/appkit/react";
import Link from "next/link";
import Image from "next/image";
import CommonButton from "../ui/CommonButton";
import MobileMenuDashboard from "./MobileMenuDashboard";
import { ChevronLeft } from "lucide-react";

const TopBar = () => {
  const { open } = useAppKit();
  const { address, isConnected } = useAppKitAccount();

  return (
    <header className="sticky top-0 z-50 w-full h-16 bg-surface-card/80 backdrop-blur-md border-b border-emerald-500/20">
      <div className="h-full px-4 sm:px-6 flex items-center justify-between gap-4">
        {/* Back to home */}
        <Link href="/" className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors">
          <ChevronLeft size={18} />
          <span className="hidden sm:block text-sm">Home</span>
        </Link>

        {/* Right — wallet + mobile menu */}
        <div className="flex items-center gap-3">
          {isConnected && address ? (
            <div
              className="border border-green-500/50 cursor-pointer rounded-pill flex items-center bg-green-500/10 px-1 py-1"
            >
              {/* @ts-expect-error appkit web component */}
              <appkit-account-button balance="hide" />
            </div>
          ) : (
           <button className="w-[180px] h-[45px] bg-gradient-to-r from-emerald-500 to-emerald-700 rounded-[40px]">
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
