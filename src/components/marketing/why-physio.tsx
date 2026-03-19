"use client";
import React, { useEffect, useState, useCallback } from "react";
import { MagicCard } from "../ui/magic-card";
import {
  TrendingUp,
  TrendingDown,
  ArrowUpRight,
  ArrowDownRight,
  BarChart3,
  Activity,
  Clock,
  Flame,
  ChevronRight,
  Layers,
  Zap,
  Shield,
  CircleDollarSign,
} from "lucide-react";
import Link from "next/link";

/* ────────────── types ────────────── */
interface CoinData {
  id: string;
  symbol: string;
  name: string;
  current_price: number;
  price_change_percentage_24h: number;
  total_volume: number;
  image: string;
  sparkline_in_7d?: { price: number[] };
}

interface MarketPair {
  symbol: string;
  name: string;
  pair: string;
  price: string;
  change: number;
  changeStr: string;
  up: boolean;
  volume: string;
  image: string;
  sparkline: number[];
}

/* ────────────── helpers ────────────── */
function formatPrice(n: number): string {
  if (n >= 10000) return `$${n.toLocaleString("en-US", { maximumFractionDigits: 0 })}`;
  if (n >= 1) return `$${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  return `$${n.toFixed(4)}`;
}

function formatVol(n: number): string {
  if (n >= 1e9) return `${(n / 1e9).toFixed(1)}B`;
  if (n >= 1e6) return `${(n / 1e6).toFixed(1)}M`;
  if (n >= 1e3) return `${(n / 1e3).toFixed(1)}K`;
  return n.toString();
}

/* ────────────── static data ────────────── */
const orderBook = {
  asks: [
    { price: "0.0892", amount: "12,450", total: "1,110.54" },
    { price: "0.0890", amount: "8,320", total: "740.48" },
    { price: "0.0888", amount: "25,100", total: "2,228.88" },
    { price: "0.0886", amount: "15,670", total: "1,388.36" },
    { price: "0.0884", amount: "31,200", total: "2,758.08" },
    { price: "0.0883", amount: "19,800", total: "1,748.34" },
    { price: "0.0882", amount: "42,100", total: "3,713.22" },
  ],
  bids: [
    { price: "0.0880", amount: "18,900", total: "1,663.20" },
    { price: "0.0878", amount: "22,100", total: "1,940.38" },
    { price: "0.0876", amount: "9,750", total: "854.10" },
    { price: "0.0874", amount: "14,300", total: "1,249.82" },
    { price: "0.0872", amount: "27,500", total: "2,398.00" },
    { price: "0.0870", amount: "33,200", total: "2,888.40" },
    { price: "0.0868", amount: "16,400", total: "1,423.52" },
  ],
};


const COIN_IDS = "bitcoin,ethereum,binancecoin,solana,ripple,dogecoin,cardano,avalanche-2";

/* ────────────── sparkline mini-chart ────────────── */
function Sparkline({ data, up, className = "" }: { data: number[]; up: boolean; className?: string }) {
  if (!data.length) return null;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  const h = 40;
  const w = 120;
  const pts = data.map((v, i) => `${(i / (data.length - 1)) * w},${h - ((v - min) / range) * h}`).join(" ");
  const fill = pts + ` ${w},${h} 0,${h}`;
  const color = up ? "#22c55e" : "#ef4444";
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className={className} preserveAspectRatio="none">
      <defs>
        <linearGradient id={`sp-${up ? "g" : "r"}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.2" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <polygon points={fill} fill={`url(#sp-${up ? "g" : "r"})`} />
      <polyline points={pts} fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/* ────────────── main component ────────────── */
export default function WhyPhysio({ id }: { id: string }) {
  const [markets, setMarkets] = useState<MarketPair[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("1H");

  const fetchMarkets = useCallback(async () => {
    try {
      const res = await fetch(
        `https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&ids=${COIN_IDS}&order=market_cap_desc&sparkline=true&price_change_percentage=24h`
      );
      if (!res.ok) throw new Error("fetch failed");
      const data: CoinData[] = await res.json();
      const mapped: MarketPair[] = data.map((c) => ({
        symbol: c.symbol.toUpperCase(),
        name: c.name,
        pair: `${c.symbol.toUpperCase()}/USDT`,
        price: formatPrice(c.current_price),
        change: c.price_change_percentage_24h,
        changeStr: `${c.price_change_percentage_24h >= 0 ? "+" : ""}${c.price_change_percentage_24h.toFixed(2)}%`,
        up: c.price_change_percentage_24h >= 0,
        volume: formatVol(c.total_volume),
        image: c.image,
        sparkline: c.sparkline_in_7d?.price?.slice(-48) ?? [],
      }));
      setMarkets(mapped);
    } catch {
      // keep existing data on error
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMarkets();
    const interval = setInterval(fetchMarkets, 30000);
    return () => clearInterval(interval);
  }, [fetchMarkets]);

  return (
    <div id={id} className="bg-transparent text-white py-10 md:py-24">
      <div className="max-w-[1200px] mx-auto px-4">

        {/* ── Header ── */}
        <div className="text-center mb-14">

          <h2 data-aos="fade-right" className="text-[36px] md:text-[56px] font-[800] mb-4 leading-[1.1] tracking-tight">
            Trade on the PHYC Exchanges
           
          </h2>
          <p data-aos="fade-left" className="max-w-2xl mx-auto text-[15px] sm:text-[17px] text-gray-300 mt-5">
            Get in at ICO price before PHYC goes live on the open market. Here&apos;s a preview of the trading experience.
          </p>
        </div>

        {/* ── Live Market Ticker (real-time) ── */}
        <div data-aos="fade-up" className="mb-6 overflow-hidden rounded-xl border border-white/[0.06] bg-[#0b0f0b]/90 backdrop-blur-md">
          <div className="flex items-center overflow-x-auto scrollbar-hide">
            {/* PHYC static entry */}
            <div className="flex items-center gap-3 px-5 py-3 min-w-fit border-r border-white/[0.06] bg-green-500/[0.04]">
              <div className="w-7 h-7 rounded-full bg-gradient-to-br from-green-400 to-green-700 flex items-center justify-center">
                <span className="text-[8px] font-extrabold text-white">PHYC</span>
              </div>
              <div>
                <span className="text-white text-xs font-bold">PHYC/USDT</span>
                <span className="text-green-400 text-[10px] font-bold ml-2">$0.0882</span>
              </div>
              <span className="text-green-400 text-[10px] font-bold bg-green-500/10 px-1.5 py-0.5 rounded">+12.45%</span>
              <Flame size={11} className="text-orange-400" />
            </div>
            {/* Real market data */}
            {!loading && markets.map((m, i) => (
              <div key={i} className="flex items-center gap-3 px-5 py-3 min-w-fit border-r border-white/[0.06] hover:bg-white/[0.02] transition-colors">
                <img src={m.image} alt={m.symbol} className="w-6 h-6 rounded-full" />
                <div>
                  <span className="text-white text-xs font-bold">{m.pair}</span>
                  <span className="text-gray-400 text-[10px] ml-2">{m.price}</span>
                </div>
                <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${m.up ? "text-green-400 bg-green-500/10" : "text-red-400 bg-red-500/10"}`}>
                  {m.changeStr}
                </span>
              </div>
            ))}
            {loading && (
              <div className="flex items-center gap-2 px-5 py-3 text-gray-600 text-xs">
                <div className="w-3 h-3 border-2 border-green-500/30 border-t-green-400 rounded-full animate-spin" />
                Loading live prices...
              </div>
            )}
          </div>
        </div>

        {/* ══════ TRADING TERMINAL ══════ */}
        <div data-aos="fade-up" className="rounded-2xl border border-white/[0.07] bg-[#080c08]/95 backdrop-blur-xl overflow-hidden shadow-2xl shadow-black/40">

          {/* ── Top Bar ── */}
          <div className="flex items-center justify-between px-4 md:px-6 py-3 border-b border-white/[0.06] bg-gradient-to-r from-white/[0.02] to-transparent">
            <div className="flex items-center gap-4 overflow-x-auto scrollbar-hide">
              <div className="flex items-center gap-2.5 shrink-0">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-green-400 to-green-700 flex items-center justify-center shadow-lg shadow-green-500/20">
                  <span className="text-[10px] font-extrabold text-white tracking-wide">PHYC</span>
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <p className="text-white font-bold text-sm leading-none">PHYC / USDT</p>
                    <span className="text-[8px] px-1.5 py-0.5 rounded bg-green-500/15 text-green-400 font-bold border border-green-500/20">ICO</span>
                  </div>
                  <p className="text-gray-600 text-[10px] mt-0.5">Physio Coin</p>
                </div>
              </div>

              <div className="hidden md:flex items-center gap-0 ml-2 shrink-0">
                {[
                  { label: "Price", value: "$0.0882", color: "text-green-400" },
                  { label: "24h Change", value: "+12.45%", color: "text-green-400" },
                  { label: "24h High", value: "$0.0910", color: "text-white" },
                  { label: "24h Low", value: "$0.0785", color: "text-white" },
                  { label: "24h Vol", value: "2.4M USDT", color: "text-white" },
                ].map((item, i) => (
                  <div key={i} className="px-3 py-1 border-l border-white/[0.04] first:border-l-0">
                    <p className="text-gray-600 text-[9px] uppercase tracking-wider leading-none">{item.label}</p>
                    <p className={`text-xs font-bold mt-0.5 leading-none ${item.color}`}>{item.value}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0 ml-3">
              <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse shadow-md shadow-green-500/40" />
              <span className="text-[10px] text-green-400 font-semibold tracking-wider">LIVE</span>
            </div>
          </div>

          {/* ── Body ── */}
          <div className="grid grid-cols-1 lg:grid-cols-12">

            {/* ── Chart Area ── */}
            <div className="lg:col-span-8 border-b lg:border-b-0 lg:border-r border-white/[0.05]">
              {/* Timeframe + Chart Type */}
              <div className="flex items-center justify-between px-4 md:px-5 py-2.5 border-b border-white/[0.04]">
                <div className="flex items-center gap-0.5">
                  {["1m", "5m", "15m", "1H", "4H", "1D", "1W"].map((tf) => (
                    <button
                      key={tf}
                      onClick={() => setActiveTab(tf)}
                      className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-all duration-200 ${
                        activeTab === tf
                          ? "bg-green-500/15 text-green-400 shadow-inner shadow-green-500/5"
                          : "text-gray-600 hover:text-gray-400 hover:bg-white/[0.02]"
                      }`}
                    >
                      {tf}
                    </button>
                  ))}
                </div>
                <div className="flex items-center gap-1.5">
                  <button className="p-1.5 rounded hover:bg-white/[0.04] transition-colors">
                    <BarChart3 size={13} className="text-gray-600" />
                  </button>
                  <button className="p-1.5 rounded bg-white/[0.04]">
                    <Activity size={13} className="text-green-400" />
                  </button>
                </div>
              </div>

              {/* Chart */}
              <div className="relative p-4 md:p-5">
                <svg viewBox="0 0 640 280" className="w-full h-[220px] md:h-[320px]" preserveAspectRatio="none">
                  {/* Background grid */}
                  {[0, 1, 2, 3, 4, 5].map((i) => (
                    <React.Fragment key={`grid-${i}`}>
                      <line x1="40" y1={i * 50 + 10} x2="600" y2={i * 50 + 10} stroke="rgba(255,255,255,0.03)" />
                      <text x="607" y={i * 50 + 14} fill="rgba(255,255,255,0.15)" fontSize="8" fontFamily="monospace">
                        {(0.092 - i * 0.002).toFixed(4)}
                      </text>
                    </React.Fragment>
                  ))}
                  {/* Time labels */}
                  {["09:00", "10:00", "11:00", "12:00", "13:00", "14:00", "15:00"].map((t, i) => (
                    <text key={`time-${i}`} x={40 + i * 85} y={275} fill="rgba(255,255,255,0.12)" fontSize="8" textAnchor="middle" fontFamily="monospace">{t}</text>
                  ))}

                  {/* Volume bars background */}
                  {[28, 42, 22, 55, 65, 38, 58, 32, 75, 48, 62, 40, 72, 35, 52, 85, 40, 65, 50, 80, 45, 70, 55, 90, 60, 75, 42, 84, 54, 68, 38, 78, 46, 62, 88, 52].map((h, i) => (
                    <rect
                      key={`vol-${i}`}
                      x={42 + i * 15.5 + 1}
                      y={260 - h * 0.3}
                      width="12"
                      height={h * 0.3}
                      fill={
                        [0, 1, 3, 4, 6, 8, 10, 12, 15, 17, 19, 21, 23, 25, 27, 29, 31, 34].includes(i)
                          ? "rgba(34,197,94,0.06)"
                          : "rgba(239,68,68,0.04)"
                      }
                      rx="1"
                    />
                  ))}

                  {/* Candlesticks */}
                  {[
                    { o: 180, c: 165, h: 155, l: 190 },
                    { o: 165, c: 150, h: 140, l: 172 },
                    { o: 150, c: 160, h: 145, l: 168 },
                    { o: 160, c: 138, h: 128, l: 165 },
                    { o: 138, c: 120, h: 110, l: 145 },
                    { o: 120, c: 132, h: 115, l: 140 },
                    { o: 132, c: 110, h: 98, l: 138 },
                    { o: 110, c: 125, h: 105, l: 132 },
                    { o: 125, c: 100, h: 88, l: 130 },
                    { o: 100, c: 115, h: 95, l: 122 },
                    { o: 115, c: 92, h: 80, l: 120 },
                    { o: 92, c: 105, h: 85, l: 112 },
                    { o: 105, c: 82, h: 70, l: 110 },
                    { o: 82, c: 95, h: 75, l: 100 },
                    { o: 95, c: 75, h: 65, l: 100 },
                    { o: 75, c: 60, h: 48, l: 82 },
                    { o: 60, c: 72, h: 55, l: 78 },
                    { o: 72, c: 55, h: 42, l: 78 },
                    { o: 55, c: 65, h: 48, l: 72 },
                    { o: 65, c: 45, h: 32, l: 70 },
                    { o: 45, c: 58, h: 38, l: 65 },
                    { o: 58, c: 40, h: 28, l: 64 },
                    { o: 40, c: 50, h: 32, l: 56 },
                    { o: 50, c: 30, h: 18, l: 55 },
                    { o: 30, c: 42, h: 22, l: 48 },
                    { o: 42, c: 28, h: 16, l: 48 },
                    { o: 28, c: 38, h: 20, l: 44 },
                    { o: 38, c: 22, h: 10, l: 42 },
                    { o: 22, c: 35, h: 14, l: 40 },
                    { o: 35, c: 20, h: 8, l: 40 },
                    { o: 20, c: 30, h: 12, l: 36 },
                    { o: 30, c: 18, h: 6, l: 35 },
                    { o: 18, c: 28, h: 10, l: 34 },
                    { o: 28, c: 15, h: 4, l: 32 },
                    { o: 15, c: 22, h: 6, l: 28 },
                    { o: 22, c: 12, h: 3, l: 26 },
                  ].map((c, i) => {
                    const x = 42 + i * 15.5 + 2;
                    const up = c.c < c.o;
                    const top = Math.min(c.o, c.c);
                    const body = Math.abs(c.o - c.c);
                    const col = up ? "#22c55e" : "#ef4444";
                    return (
                      <g key={`c-${i}`}>
                        <line x1={x + 4} y1={c.h} x2={x + 4} y2={c.l} stroke={col} strokeWidth="1" opacity="0.7" />
                        <rect x={x} y={top} width="8" height={Math.max(body, 2)} fill={up ? col : "transparent"} stroke={col} strokeWidth="1" rx="0.5" />
                      </g>
                    );
                  })}

                  {/* Moving average line */}
                  <polyline
                    points="50,175 65,162 80,155 100,140 120,128 138,122 155,112 172,108 190,98 208,102 225,90 242,96 258,82 275,88 292,72 308,58 325,66 342,54 358,60 375,44 392,52 408,38 425,46 442,28 458,38 475,26 492,34 508,18 525,30 540,16 555,26 570,14 585,24 600,10"
                    fill="none"
                    stroke="#fbbf24"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    opacity="0.4"
                    strokeDasharray="4 2"
                  />

                  {/* Current price dashed line */}
                  <line x1="40" y1="12" x2="600" y2="12" stroke="#22c55e" strokeWidth="1" strokeDasharray="6 4" opacity="0.4" />
                  <rect x="600" y="4" width="40" height="16" rx="3" fill="#22c55e" />
                  <text x="620" y="15" textAnchor="middle" fill="#000" fontSize="8" fontWeight="bold" fontFamily="monospace">0.0882</text>
                </svg>

                {/* Price overlay */}
                <div className="absolute top-6 left-6 md:top-8 md:left-8">
                  <p className="text-[32px] md:text-[40px] font-extrabold text-white leading-none tracking-tight">
                    $0.0882
                  </p>
                  <div className="flex items-center gap-2.5 mt-1.5">
                    <span className="inline-flex items-center gap-1 text-green-400 text-sm font-bold bg-green-500/10 px-2 py-0.5 rounded-md">
                      <TrendingUp size={13} />
                      +12.45%
                    </span>
                    <span className="text-gray-600 text-[11px] font-medium">ICO Price</span>
                  </div>
                </div>

                {/* Legend */}
                <div className="absolute bottom-2 left-6 md:left-8 flex items-center gap-4">
                  <div className="flex items-center gap-1.5">
                    <div className="w-5 h-[2px] bg-yellow-400/40" style={{ backgroundImage: "repeating-linear-gradient(90deg, #fbbf24 0, #fbbf24 4px, transparent 4px, transparent 6px)" }} />
                    <span className="text-[10px] text-gray-600">MA(20)</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <div className="w-3 h-3 rounded-sm bg-green-500/60" />
                    <span className="text-[10px] text-gray-600">Buy</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <div className="w-3 h-3 rounded-sm border border-red-500/60" />
                    <span className="text-[10px] text-gray-600">Sell</span>
                  </div>
                </div>
              </div>
            </div>

            {/* ── Order Book + Trades ── */}
            <div className="lg:col-span-4 flex flex-col divide-y divide-white/[0.04]">

              {/* Order Book */}
              <div className="p-4 flex-1">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="text-[11px] font-bold text-gray-400 uppercase tracking-widest flex items-center gap-1.5">
                    <Layers size={11} className="text-gray-500" />
                    Order Book
                  </h4>
                  <div className="flex gap-0.5">
                    <div className="w-[14px] h-[10px] rounded-[2px] bg-gradient-to-b from-red-500/25 to-red-500/5 border border-red-500/20" />
                    <div className="w-[14px] h-[10px] rounded-[2px] bg-gradient-to-b from-green-500/25 to-green-500/5 border border-green-500/20" />
                  </div>
                </div>

                <div className="flex items-center text-[9px] text-gray-600 uppercase tracking-widest mb-1.5 px-0.5 font-medium">
                  <span className="flex-1">Price(USDT)</span>
                  <span className="flex-1 text-right">Amt(PHYC)</span>
                  <span className="flex-1 text-right">Total</span>
                </div>

                {/* Asks */}
                <div className="space-y-[1px]">
                  {orderBook.asks.slice().reverse().map((ask, i) => (
                    <div key={`a-${i}`} className="relative flex items-center text-[11px] px-1 py-[3px] rounded-sm overflow-hidden">
                      <div className="absolute inset-y-0 right-0 bg-red-500/[0.06] rounded-sm" style={{ width: `${20 + i * 12}%` }} />
                      <span className="flex-1 text-red-400 font-mono relative z-10 font-medium">{ask.price}</span>
                      <span className="flex-1 text-right text-gray-500 font-mono relative z-10">{ask.amount}</span>
                      <span className="flex-1 text-right text-gray-700 font-mono relative z-10">{ask.total}</span>
                    </div>
                  ))}
                </div>

                {/* Spread */}
                <div className="flex items-center justify-between py-2.5 my-1.5 border-y border-white/[0.05]">
                  <div className="flex items-center gap-2">
                    <span className="text-green-400 font-bold text-[18px] font-mono leading-none">0.0882</span>
                    <TrendingUp size={13} className="text-green-500" />
                  </div>
                  <span className="text-gray-600 text-[10px] font-mono">≈ $0.0882</span>
                </div>

                {/* Bids */}
                <div className="space-y-[1px]">
                  {orderBook.bids.map((bid, i) => (
                    <div key={`b-${i}`} className="relative flex items-center text-[11px] px-1 py-[3px] rounded-sm overflow-hidden">
                      <div className="absolute inset-y-0 right-0 bg-green-500/[0.06] rounded-sm" style={{ width: `${75 - i * 10}%` }} />
                      <span className="flex-1 text-green-400 font-mono relative z-10 font-medium">{bid.price}</span>
                      <span className="flex-1 text-right text-gray-500 font-mono relative z-10">{bid.amount}</span>
                      <span className="flex-1 text-right text-gray-700 font-mono relative z-10">{bid.total}</span>
                    </div>
                  ))}
                </div>
              </div>

          
            </div>
          </div>

          {/* ── Bottom Bar ── */}
          <div className="border-t border-white/[0.05] px-4 md:px-6 py-4 bg-gradient-to-r from-green-500/[0.03] to-transparent">
            <div className="flex flex-col sm:flex-row items-center gap-4">
              <div className="flex gap-2.5 w-full sm:w-auto">
                <button className="flex-1 sm:flex-none px-8 py-2.5 rounded-lg bg-green-500/15 border border-green-500/25 text-green-400 font-bold text-sm cursor-default hover:bg-green-500/20 transition-colors">
                  Buy PHYC
                </button>
                <button className="flex-1 sm:flex-none px-8 py-2.5 rounded-lg bg-red-500/8 border border-red-500/15 text-red-400/50 font-bold text-sm cursor-default">
                  Sell PHYC
                </button>
              </div>

              <div className="hidden sm:block w-px h-7 bg-white/[0.06]" />

              <div className="flex-1 flex flex-col sm:flex-row items-center gap-3">
                <div className="text-center sm:text-left">
                  <p className="text-white font-semibold text-sm">Secure your tokens before exchange launch</p>
                  <p className="text-gray-600 text-[11px]">Trading opens after ICO — lock in the best price today.</p>
                </div>
                <Link
                  href="/ico"
                  className="shrink-0 inline-flex items-center gap-2 px-7 py-2.5 rounded-lg bg-green-500 hover:bg-green-400 text-black font-bold text-sm transition-all duration-300 hover:shadow-[0_0_30px_rgba(34,197,94,0.25)] hover:-translate-y-0.5"
                >
                  Buy in ICO
                  <ChevronRight size={15} />
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* ── Live Market Cards (real-time) ── */}
        {!loading && markets && (
        <div data-aos="fade-up" className="mt-8">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-gray-300 flex items-center gap-2">
              <Flame size={14} className="text-orange-400" />
              Trending Markets
              <span className="text-[10px] text-gray-600 font-normal ml-1">Real-time</span>
            </h3>
            <div className="flex items-center gap-1.5">
              <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
              <span className="text-[10px] text-gray-600">Auto-refreshing</span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {/* PHYC card */}
            <MagicCard className="p-4 group relative overflow-hidden" gradientSize={140}>
              <div className="absolute top-0 right-0 w-20 h-20 bg-green-500/5 rounded-full blur-2xl" />
              <div className="relative z-10">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-green-400 to-green-700 flex items-center justify-center shadow-md shadow-green-500/20">
                      <span className="text-[8px] font-extrabold text-white">PHYC</span>
                    </div>
                    <div>
                      <p className="text-white text-xs font-bold leading-none">PHYC/USDT</p>
                      <p className="text-gray-600 text-[9px] mt-0.5">Physio Coin</p>
                    </div>
                  </div>
                  <span className="text-[8px] font-bold bg-orange-500/15 text-orange-400 border border-orange-500/20 px-1.5 py-0.5 rounded">HOT</span>
                </div>
                <p className="text-white font-bold text-lg">$0.0882</p>
                <div className="flex items-center justify-between mt-1.5">
                  <span className="text-green-400 text-xs font-bold flex items-center gap-0.5">
                    <TrendingUp size={11} />
                    +12.45%
                  </span>
                  <span className="text-gray-600 text-[10px]">Vol 2.4M</span>
                </div>
              </div>
            </MagicCard>

            {/* Real market cards */}
            {!loading && markets.slice(0, 3).map((m, i) => (
              <MagicCard key={i} className="p-4 group" gradientSize={140}>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <img src={m.image} alt={m.symbol} className="w-8 h-8 rounded-full" />
                    <div>
                      <p className="text-white text-xs font-bold leading-none">{m.pair}</p>
                      <p className="text-gray-600 text-[9px] mt-0.5">{m.name}</p>
                    </div>
                  </div>
                </div>
                <div className="flex items-end justify-between">
                  <div>
                    <p className="text-white font-bold text-lg">{m.price}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className={`text-xs font-bold flex items-center gap-0.5 ${m.up ? "text-green-400" : "text-red-400"}`}>
                        {m.up ? <TrendingUp size={11} /> : <TrendingDown size={11} />}
                        {m.changeStr}
                      </span>
                      <span className="text-gray-600 text-[10px]">Vol {m.volume}</span>
                    </div>
                  </div>
                  <Sparkline data={m.sparkline} up={m.up} className="w-16 h-8 opacity-60" />
                </div>
              </MagicCard>
            ))}

            {loading && [0, 1, 2].map((i) => (
              <MagicCard key={`skeleton-${i}`} className="p-4" gradientSize={140}>
                <div className="animate-pulse">
                  <div className="flex items-center gap-2 mb-3">
                    <div className="w-8 h-8 rounded-full bg-white/[0.05]" />
                    <div className="space-y-1">
                      <div className="h-3 w-16 bg-white/[0.05] rounded" />
                      <div className="h-2 w-10 bg-white/[0.03] rounded" />
                    </div>
                  </div>
                  <div className="h-5 w-20 bg-white/[0.05] rounded mb-2" />
                  <div className="h-3 w-14 bg-white/[0.03] rounded" />
                </div>
              </MagicCard>
            ))}
          </div>
        </div>
         )}

        {/* ── Feature Pills ── */}
        <div data-aos="fade-up" className="mt-8 flex flex-wrap justify-center gap-3">
          {[
            { icon: Zap, text: "Instant Execution" },
            { icon: Shield, text: "Multi-Signature Security" },
            { icon: CircleDollarSign, text: "Zero Hidden Fees" },
            { icon: Activity, text: "Real-Time Data" },
          ].map((f, i) => {
            const Icon = f.icon;
            return (
              <div
                key={i}
                className="inline-flex items-center gap-2 px-4 py-1 rounded-full border border-green-600/10 bg-black/20 hover:border-green-800/20 hover:bg-green-500/[0.03] transition-all duration-300"
              >
                <Icon size={13} className="text-green-500" />
                <span className="text-gray-400 text-xs font-medium">{f.text}</span>
              </div>
            );
          })}
        </div>

      </div>
    </div>
  );
}
