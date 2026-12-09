import { ReactNode } from "react";

interface StatCardProps {
  label: string;
  value: string;
  subValue: string;
  icon: ReactNode;
  trend?: string;
}

export default function StatCard({ label, value, subValue, icon, trend = "neutral" }: StatCardProps) {
  return (
    <div className="group bg-card p-6 rounded-2xl border border-border shadow-xs flex flex-col justify-between gap-4 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md hover:border-blue-300 dark:hover:border-blue-800/80">
      <div className="flex justify-between items-center gap-3">
        <span className="text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
          {label}
        </span>
        <span className="flex size-10 items-center justify-center bg-blue-50 dark:bg-blue-950/60 border border-blue-200/80 dark:border-blue-900/60 rounded-xl text-blue-700 dark:text-blue-300 transition-transform duration-200 group-hover:scale-105">
          {icon}
        </span>
      </div>
      <div>
        <div className="text-3xl font-bold tracking-tight tabular-nums text-slate-950 dark:text-white">{value}</div>
        {subValue && (
          <div
            className={`text-sm font-medium mt-1 ${
              trend === "positive"
                ? "text-emerald-700 dark:text-emerald-400"
                : "text-slate-600 dark:text-slate-400"
            }`}
          >
            {subValue}
          </div>
        )}
      </div>
    </div>
  );
}
