import { ReactNode } from "react";

export type BadgeVariant = "success" | "warning" | "danger" | "info" | "default";

export default function Badge({ children, variant = "default" }: { children: ReactNode; variant: BadgeVariant }) {
  const styles = {
    success:
      "bg-emerald-100 text-emerald-800 border border-emerald-200/80 dark:bg-emerald-950/70 dark:text-emerald-300 dark:border-emerald-800/70",
    warning:
      "bg-amber-100 text-amber-800 border border-amber-200/80 dark:bg-amber-950/70 dark:text-amber-300 dark:border-amber-800/70",
    danger:
      "bg-red-100 text-red-800 border border-red-200/80 dark:bg-red-950/70 dark:text-red-300 dark:border-red-800/70",
    info:
      "bg-blue-100 text-blue-800 border border-blue-200/80 dark:bg-blue-950/70 dark:text-blue-300 dark:border-blue-800/70",
    default:
      "bg-slate-100 text-slate-700 border border-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700",
  } as const;

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold tracking-wide ${styles[variant]}`}>
      {children}
    </span>
  );
}
