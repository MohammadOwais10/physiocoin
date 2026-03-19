"use client";

const goals = [
  { n: "01", title: "Remove Barriers",       desc: "Bridge traditional finance and decentralized systems for everyone, everywhere." },
  { n: "02", title: "Borderless Value",       desc: "Send and receive value across any border instantly, without middlemen." },
  { n: "03", title: "Economic Opportunity",   desc: "Create real wealth-building opportunities through open blockchain adoption." },
  { n: "04", title: "Trust by Design",        desc: "Transparent, verifiable, and secure infrastructure that never sleeps." },
];

const specs = [
  { label: "Network",      value: "Binance Smart Chain" },
  { label: "Standard",     value: "BEP-20 Token" },
  { label: "Consensus",    value: "Proof of Staked Authority" },
  { label: "Speed",        value: "~3 Second Finality" },
  { label: "Supply",       value: "710 Million (Fixed)" },
  { label: "Token Price",  value: "0.022 USD" },
];

export default function VisionMission({ id }: { id: string }) {
  return (
    <section id={id} className="text-white overflow-hidden">

      {/* ════════════════════════════════ VISION ══ */}
      <div className="relative py-24 md:py-36 border-t border-white/5">

        {/* Full-bleed huge title behind content */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none overflow-hidden">
          <p className="text-[22vw] font-black text-white/[0.025] tracking-tighter leading-none whitespace-nowrap">
            VISION
          </p>
        </div>

        <div className="max-w-6xl mx-auto px-4 relative">

          {/* Label + headline */}
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-20">
            <div>
              <span className="text-green-400 text-xs tracking-[0.3em] uppercase font-bold">Our Vision</span>
              <h2 className="mt-3 text-[52px] md:text-[76px] font-black leading-[0.95] tracking-tight">
                Simple.<br />
                <span className="[-webkit-text-stroke:2px_#22c55e] text-transparent">Accessible.</span><br />
                Powerful.
              </h2>
            </div>
            <p className="text-gray-400 text-[16px] leading-relaxed max-w-sm md:text-right">
              Physio Coin envisions a globally recognized digital ecosystem where blockchain technology becomes simple, accessible, and beneficial for everyone.
            </p>
          </div>

          {/* Goals — horizontal rule list */}
          <div className="space-y-0">
            {goals.map((g, i) => (
              <div
                key={i}
                className="group flex-col md:flex-row flex items-start gap-6 py-2 md:py-6 border-t border-white/8 hover:border-green-500/30 transition-colors duration-300 cursor-default"
              >
                <div>
                <span className="text-green-500/40 text-xs font-bold mt-1 shrink-0 group-hover:text-green-400 transition-colors">
                  {g.n}
                </span>
                <h3 className="text-white font-bold text-[18px] w-48 shrink-0 group-hover:text-green-400 transition-colors">
                  {g.title}
                </h3>
                </div>
                <div>
                <p className="text-gray-500 text-[15px] leading-relaxed group-hover:text-gray-300 transition-colors">
                  {g.desc}
                </p>
                <span className="ml-auto text-white/10 group-hover:text-green-500/50 transition-colors text-xl shrink-0 mt-0.5">
                  →
                </span>
                </div>
              </div>
            ))}
            <div className="border-t border-white/8" />
          </div>

        </div>
      </div>

      {/* ════════════════════════════════ MISSION ══ */}
      <div className="relative bg-green-500 text-black py-20 md:py-32 overflow-hidden">

        {/* decorative circle */}
        <div className="absolute -right-32 top-1/2 -translate-y-1/2 h-[500px] w-[500px] rounded-full border-[60px] border-black/10" />
        <div className="absolute -right-16 top-1/2 -translate-y-1/2 h-[300px] w-[300px] rounded-full border-[40px] border-black/8" />

        <div className="max-w-6xl mx-auto px-4 relative">

          <div className="max-w-3xl">
            <span className="text-black/50 text-xs tracking-[0.3em] uppercase font-bold">Our Mission</span>
            <h2 className="mt-4 text-[42px] md:text-[62px] font-black leading-[1.0] tracking-tight mb-8">
              Scalable. Secure.<br />Built to last.
            </h2>
            <p className="text-black/70 text-[18px] leading-relaxed mb-6 max-w-xl">
              Our mission is to build a scalable and secure blockchain-powered financial framework that delivers practical solutions for the modern digital economy — without high fees or long wait times.
            </p>
            <p className="text-black/60 text-[15px] leading-relaxed max-w-lg">
              Committed to long-term sustainability, continuous innovation, and user-first development. Physio Coin focuses on real-world usability, not speculation.
            </p>

            {/* Inline stats */}
            <div className="flex flex-wrap gap-10 mt-12 pt-10 border-t border-black/15">
              {[
                { v: "710M",  l: "Fixed Supply"     },
                { v: "$0.022", l: "Token Price"       },
                { v: "60mo",  l: "Leadership Rewards"},
                { v: "10%",   l: "Referral Bonus"    },
              ].map((s, i) => (
                <div key={i}>
                  <p className="text-[32px] font-black leading-none">{s.v}</p>
                  <p className="text-black/50 text-sm mt-1">{s.l}</p>
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>

      {/* ════════════════════════════════ BLOCKCHAIN ══ */}
      <div className="relative py-24 md:py-36 border-t border-white/5">

        <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none overflow-hidden">
          <p className="text-[12vw] font-black text-white/[0.02] tracking-tighter leading-none whitespace-nowrap">
            BLOCKCHAIN
          </p>
        </div>

        <div className="max-w-6xl mx-auto px-4 relative">

          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-16">
            <div>
              <span className="text-green-400 text-xs tracking-[0.3em] uppercase font-bold">Built On</span>
              <h2 className="mt-3 text-[42px] md:text-[62px] font-black leading-tight tracking-tight">
                Binance<br />Smart Chain
              </h2>
            </div>
            <div className="flex items-center gap-2 self-start md:self-auto">
              <span className="h-2 w-2 rounded-full bg-green-400 animate-pulse" />
              <span className="text-green-400 text-sm font-semibold">Network Online</span>
            </div>
          </div>

          {/* Two column: description left, spec table right */}
          <div className="grid md:grid-cols-2 gap-16 items-start">

            <div className="space-y-5">
              <p className="text-gray-300 text-[17px] leading-relaxed">
                Physio Coin is a native BEP-20 token on the Binance Smart Chain — one of the most widely used blockchain networks globally. BSC is renowned for ultra-low fees and lightning-fast transaction speeds.
              </p>
              <p className="text-gray-500 text-[15px] leading-relaxed">
                BSC uses Proof of Staked Authority (PoSA), a consensus model that keeps the network safe, stable, and fast using trusted validators — giving Physio Coin a rock-solid technical foundation.
              </p>
              <p className="text-gray-500 text-[15px] leading-relaxed">
                With cross-chain compatibility and support for thousands of DApps, Physio Coin is positioned to grow across the entire decentralized ecosystem.
              </p>
            </div>

            {/* Spec table — terminal feel */}
            <div className="rounded-2xl border border-white/8 overflow-hidden font-mono text-sm">
              <div className="bg-white/[0.03] border-b border-white/8 px-5 py-3 flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-red-500/60" />
                <span className="h-2.5 w-2.5 rounded-full bg-yellow-500/60" />
                <span className="h-2.5 w-2.5 rounded-full bg-green-500/60" />
                <span className="ml-3 text-gray-500 text-xs">phyc.specs</span>
              </div>
              {specs.map((s, i) => (
                <div
                  key={i}
                  className="flex items-center border-b border-white/5 last:border-0 px-5 py-3.5 hover:bg-white/[0.02] transition-colors"
                >
                  <span className="text-green-500/60 w-36 shrink-0 text-xs">{s.label}</span>
                  <span className="text-gray-200 text-xs">{s.value}</span>
                </div>
              ))}
            </div>

          </div>

        </div>
      </div>

    </section>
  );
}
