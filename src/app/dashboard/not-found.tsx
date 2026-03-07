import Link from "next/link";
import { FileQuestion } from "lucide-react";

export default function DashboardNotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[400px] gap-6 text-center">
      <div className="h-14 w-14 rounded-full bg-brand-blue/10 flex items-center justify-center">
        <FileQuestion className="text-brand-blue" size={28} />
      </div>
      <div>
        <h2 className="text-xl font-semibold text-white mb-2">Page not found</h2>
        <p className="text-sm text-gray-400">This dashboard page doesn&apos;t exist.</p>
      </div>
      <Link
        href="/dashboard"
        className="rounded-pill border border-brand-blue/50 bg-brand-blue/10 px-6 py-2.5 text-sm font-medium text-brand-blue hover:bg-brand-blue/20 transition-colors"
      >
        Back to Dashboard
      </Link>
    </div>
  );
}
