"use client";

import { useState } from "react";
import { Copy, Check } from "lucide-react";
import { cn } from "@/lib";

interface CopyInputProps {
  value: string;
  className?: string;
  label?: string;
}

export function CopyInput({ value, className, label }: CopyInputProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(value).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <div className={cn("flex items-center gap-2", className)}>
      {label && <span className="text-sm text-gray-400 shrink-0">{label}</span>}
      <div
        className="flex items-center gap-2 flex-1 bg-emerald-500/10 rounded-3xl border border-emerald-500/30 px-3 py-2 min-w-0"
      >
        <span className="text-white text-sm truncate flex-1">{value}</span>
        <button
          onClick={handleCopy}
          className="shrink-0 text-gray-400 hover:text-white transition-colors"
          aria-label="Copy"
        >
          {copied ? <Check size={16} className="text-emerald-400" /> : <Copy size={16} className="text-emerald-600" />}
        </button>
      </div>
    </div>
  );
}
