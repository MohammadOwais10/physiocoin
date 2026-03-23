"use client";
import { useState } from "react";
import Image from "next/image";

const allocations = [
  { name: "ICO",            pct: 45, color: "#22c55e", bg: "bg-green-500",  desc: "Public token sale — the primary distribution event" },
  { name: "Core Team",      pct: 15, color: "#818cf8", bg: "bg-indigo-400", desc: "Reserved for founding team & long-term contributors"  },
  { name: "Marketing",      pct: 15, color: "#fb923c", bg: "bg-orange-400", desc: "Global marketing, campaigns & brand growth"           },
  { name: "After ICO",      pct: 15, color: "#f87171", bg: "bg-red-400",    desc: "Post-launch ecosystem reserve"                        },
  { name: "Adv & Partner",  pct: 10, color: "#facc15", bg: "bg-yellow-400", desc: "Advisors, strategic partners & integrations"          },
];

const specs = [
  { label: "Name",       value: "Physio Coin"        },
  { label: "Symbol",     value: "PHYC"               },
  { label: "Supply",     value: "710,000,000"         },
  { label: "Standard",   value: "BEP-20"             },
  { label: "Network",    value: "Binance Smart Chain" },
  { label: "Price",      value: "$0.022 USD"           },
];

export default function TokenomicsPage({ id }: { id: string }) {
  const [hovered, setHovered] = useState<number | null>(null);

  return (
    <section id={id} className="relative text-white py-20 md:py-28 overflow-hidden">

      <div className="max-w-6xl mx-auto px-4">

        {/* ── Header ── */}
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-16">
          <div>
            <p className="text-green-400 text-xs font-bold uppercase tracking-[0.3em] mb-3">Token Economics</p>
            <h2 className="text-[48px] md:text-[72px] font-black tracking-tight leading-none">
              Tokenomics
            </h2>
          </div>
          <div className="flex items-center gap-4 self-start md:self-auto">
            <Image src="/images/home/logo.png" alt="PHYC" width={48} height={48} className="object-contain" />
            <div>
              <p className="text-3xl font-black text-white leading-none">710M</p>
              <p className="text-gray-400 text-sm">Fixed Supply · PHYC</p>
            </div>
          </div>
        </div>

        {/* ── Allocation columns ── */}
        <div className="flex items-end gap-3 h-64 mb-4">
          {allocations.map((a, i) => (
            <button
              key={i}
              onMouseEnter={() => setHovered(i)}
              onMouseLeave={() => setHovered(null)}
              className="group flex-1 flex flex-col items-center gap-2 focus:outline-none"
            >
              {/* percentage label */}
              <span
                className="text-2xl md:text-3xl font-black transition-all duration-200"
                style={{ color: hovered === i || hovered === null ? a.color : "#374151" }}
              >
                {a.pct}%
              </span>

              {/* bar */}
              <div
                className="w-full rounded-t-xl transition-all duration-300"
                style={{
                  height: `${(a.pct / 45) * 160}px`,
                  background: hovered === i
                    ? a.color
                    : hovered === null
                    ? `${a.color}99`
                    : "#1f2937",
                  boxShadow: hovered === i ? `0 0 30px ${a.color}55` : "none",
                }}
              />
            </button>
          ))}
        </div>

        {/* ── Category labels + details (always visible) ── */}
        <div className="flex gap-3 mb-3">
          {allocations.map((a, i) => (
            <div key={i} className="flex-1 text-center">
              <p
                className="font-bold text-xs md:text-sm truncate transition-colors duration-200 mb-1"
                style={{ color: hovered === i || hovered === null ? a.color : "#6b7280" }}
              >
                {a.name}
              </p>
              <p
                className="text-[10px] leading-tight transition-colors duration-200 hidden md:block"
                style={{ color: hovered === i || hovered === null ? "#d1d5db" : "#374151" }}
              >
                {a.desc}
              </p>
            </div>
          ))}
        </div>

        {/* ── Segmented total bar ── */}
        <div className="flex rounded-full overflow-hidden h-2 mb-2 gap-0.5">
          {allocations.map((a, i) => (
            <div
              key={i}
              className="h-full transition-all duration-300"
              style={{
                width: `${a.pct}%`,
                background: a.color,
                opacity: hovered === null || hovered === i ? 1 : 0.2,
              }}
            />
          ))}
        </div>
        <div className="flex justify-between text-[10px] text-gray-600 mb-3">
          <span>0%</span><span>50%</span><span>100%</span>
        </div>

        {/* ── Active detail pill (shown on hover) ── */}
        <div className="h-10 flex items-center mb-12">
          {hovered !== null ? (
            <div
              className="flex items-center gap-3 rounded-full px-5 py-2 text-sm font-medium text-black transition-all"
              style={{ background: allocations[hovered].color }}
            >
              <span className="font-black">{allocations[hovered].pct}% — {allocations[hovered].name}</span>
              <span className="opacity-70 hidden sm:inline">{allocations[hovered].desc}</span>
            </div>
          ) : (
            <div className="flex flex-wrap gap-3">
              {allocations.map((a, i) => (
                <span key={i} className="text-xs rounded-full px-3 py-1 border" style={{ color: a.color, borderColor: `${a.color}40` }}>
                  {a.pct}% {a.name}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* ── Token spec row ── */}
        <div className="border-t border-white/8 pt-10 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-6">
          {specs.map((s, i) => (
            <div key={i}>
              <p className="text-[10px] uppercase tracking-widest text-gray-600 mb-1.5">{s.label}</p>
              <p className="text-white font-bold text-[15px] leading-snug">{s.value}</p>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}
