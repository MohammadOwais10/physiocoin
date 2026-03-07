"use client";

import { useEffect, useState } from "react";

interface CountdownProps {
  endTime: bigint | number;
  className?: string;
}

function formatDuration(seconds: number) {
  if (seconds <= 0) return "Unlocked";
  const d = Math.floor(seconds / 86400);
  const h = Math.floor((seconds % 86400) / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  if (d > 0) return `${d}d ${h}h ${m}m`;
  if (h > 0) return `${h}h ${m}m ${s}s`;
  return `${m}m ${s}s`;
}

export function Countdown({ endTime, className }: CountdownProps) {
  const [remaining, setRemaining] = useState(0);

  useEffect(() => {
    const end = Number(endTime);
    const tick = () => {
      const now = Math.floor(Date.now() / 1000);
      setRemaining(Math.max(0, end - now));
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [endTime]);

  return (
    <span className={className}>
      {formatDuration(remaining)}
    </span>
  );
}
