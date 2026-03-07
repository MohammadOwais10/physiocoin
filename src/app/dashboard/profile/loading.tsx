export default function ProfileLoading() {
  return (
    <div className="animate-pulse space-y-6">
      <div className="space-y-2">
        <div className="h-8 w-28 rounded-badge bg-surface-card" />
        <div className="h-4 w-52 rounded-badge bg-surface-card" />
      </div>
      {/* Stats row */}
      <div className="grid grid-cols-2 gap-3">
        {Array.from({ length: 2 }).map((_, i) => (
          <div key={i} className="h-[88px] rounded-card bg-surface-card border border-white/5" />
        ))}
      </div>
      {/* Main cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="h-[320px] rounded-card bg-surface-card border border-white/5" />
        <div className="hidden md:block h-[320px] rounded-card bg-surface-card border border-white/5" />
      </div>
    </div>
  );
}
