export default function EarningLoading() {
  return (
    <div className="animate-pulse space-y-6">
      <div className="space-y-2">
        <div className="h-8 w-36 rounded-badge bg-surface-card" />
        <div className="h-4 w-56 rounded-badge bg-surface-card" />
      </div>
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 grid sm:grid-cols-2 gap-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className={`h-[110px] rounded-card bg-surface-card border border-white/5 ${i === 2 ? "sm:col-span-2" : ""}`} />
          ))}
        </div>
        <div className="h-[260px] rounded-card bg-surface-card border border-white/5" />
      </div>
      <div className="h-[320px] rounded-card bg-surface-card border border-white/5" />
    </div>
  );
}
