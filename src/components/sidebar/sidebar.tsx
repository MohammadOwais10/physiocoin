"use client";

import { cn } from "@/lib";
import { ChevronLeft } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { menuItems } from "@/constants/links";
import { useAppKitAccount } from "@reown/appkit/react";
import { sortAddress } from "@/utils";

export function Sidebar({
  className,
  collapsed,
  setCollapsed,
}: {
  className?: string;
  collapsed?: boolean;
  setCollapsed: (v: boolean) => void;
}) {
  const pathname = usePathname();
  const { address, isConnected } = useAppKitAccount();

  return (
    <div
      className={cn(
        "relative flex flex-col border-r border-emerald-500/20 bg-surface-card transition-all duration-300 ease-in-out shadow-lg flex-shrink-0",
        collapsed ? "w-[4.5rem]" : "w-60",
        className
      )}
    >
      {/* Collapse toggle */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="absolute -right-3.5 top-14 z-50 flex h-7 w-7 items-center justify-center rounded-full bg-emerald-800 shadow-md border border-emerald-500/50 hover:bg-emerald-500/80 transition-colors"
        aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
      >
        <ChevronLeft
          className={cn(
            "h-4 w-4 text-white transition-transform duration-300",
            collapsed && "rotate-180"
          )}
        />
      </button>

      {/* Logo */}
      <div className={cn("flex items-center px-4 py-4 border-b border-green-500/30", collapsed && "justify-center px-2")}>
        <Image
          src="/images/home/logo.png"
          width={collapsed ? 36 : 40}
          height={collapsed ? 27 : 40}
          alt="Physio Coin Logo"
          className="object-contain transition-all duration-300"
        />
        <span 
          className={cn(
            "text-white text-lg font-bold transition-all duration-800 ease-in-out whitespace-nowrap",
            collapsed 
              ? "opacity-0 -translate-x-2 max-w-0 overflow-hidden" 
              : "opacity-100 translate-x-0 max-w-40"
          )}
        >
          Physio Coin
        </span>
      </div>

      {/* Nav items */}
      <nav className="flex-1 overflow-y-auto py-4 space-y-1 px-2">
        {menuItems.map(({ name, icon: Icon, href }) => {
          const isActive = pathname === href;
          return (
            <Link
              key={name}
              href={href}
              title={collapsed ? name : undefined}
              className={cn(
                "group relative flex items-center gap-3 px-3 py-2.5 rounded-badge transition-all duration-200",
                isActive
                  ? "bg-green-500/10 text-emerald-500"
                  : "text-gray-400 hover:bg-white/5 hover:text-white",
                collapsed && "justify-center px-2"
              )}
            >
              {/* Active left-border indicator */}
              {isActive && (
                <span className="absolute left-0 top-1/2 -translate-y-1/2 h-5 w-0.5 rounded-full bg-emerald-500" />
              )}

              <Icon 
                width={20} 
                height={20} 
                className={cn("shrink-0", isActive ? "text-emerald-500" : "opacity-60 group-hover:opacity-100")} 
              />

              {!collapsed && (
                <span className="text-sm font-medium truncate">{name}</span>
              )}

              {/* Tooltip when collapsed */}
              {collapsed && (
                <span className="pointer-events-none absolute left-full ml-3 whitespace-nowrap rounded-badge bg-surface px-2.5 py-1 text-xs text-white opacity-0 shadow-lg border border-surface-border group-hover:opacity-100 transition-opacity z-50">
                  {name}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Wallet chip at bottom */}
      <div className={cn("border-t border-surface-border p-3", collapsed && "px-1")}>
        {isConnected && address ? (
          <div className={cn("flex items-center gap-2 rounded-badge bg-green-500/10 border border-green-500/30 px-3 py-2", collapsed && "justify-center px-2")}>
            <div className="h-2 w-2 rounded-full bg-emerald-400 shrink-0 animate-pulse" />
            {!collapsed && (
              <span className="text-xs text-white truncate font-mono">{sortAddress(address)}</span>
            )}
          </div>
        ) : (
          <div className={cn("flex items-center gap-2 rounded-badge bg-white/5 px-3 py-2", collapsed && "justify-center px-2")}>
            <div className="h-2 w-2 rounded-full bg-gray-500 shrink-0" />
            {!collapsed && (
              <span className="text-xs text-gray-500">Not connected</span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
