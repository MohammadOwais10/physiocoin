export default function DashboardLoading() {
  return (
    <div className="animate-pulse space-y-6">
      {/* Stat cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="h-[110px] rounded-card bg-surface-card border border-white/5" />
        ))}
      </div>
      {/* Quick actions */}
      <div className="grid grid-cols-3 gap-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="h-11 rounded-pill bg-surface-card border border-white/5" />
        ))}
      </div>
      {/* Table */}
      <div className="h-[320px] rounded-card bg-surface-card border border-white/5" />
    </div>
  );
}
