"use client";

import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Bus, Settings } from "lucide-react";
import useSidebar from "./useSidebar";
import ProfileSettings from "./components/ProfileSettings";
import ThemeSettings from "./components/ThemeSettings";

const Sidebar = () => {
  const { menuItems, router, loading, pathname } = useSidebar();

  return (
    <aside className="w-64 shrink-0 bg-[#172540] dark:bg-[#0f172a] border-r border-slate-800/40 dark:border-slate-800 text-slate-200 flex flex-col transition-colors duration-200 print:hidden">
      <div className="px-6 py-5 text-white font-bold text-xl tracking-tight flex items-center gap-3 border-b border-white/10">
        <div className="flex size-9 items-center justify-center rounded-xl bg-blue-500/20 text-blue-400">
          <Bus size={20} />
        </div>
        <span>TFD Admin</span>
      </div>
      <nav className="flex-1 mt-4 px-3 space-y-1 overflow-y-auto">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive =
            item.path === "/"
              ? pathname === item.path
              : pathname === item.path || pathname.startsWith(`${item.path}/`);

          return (
            <button
              key={item.id}
              onClick={() => router.push(item.path)}
              className={`group w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl transition-all duration-150 cursor-pointer text-left ${
                isActive
                  ? "bg-blue-600/25 text-white font-semibold border-l-4 border-blue-400 pl-3 shadow-xs"
                  : "text-slate-300 hover:bg-white/8 hover:text-white font-medium"
              }`}
            >
              <Icon
                size={19}
                className={`transition-transform duration-150 group-hover:scale-105 ${isActive ? "text-blue-300" : "text-slate-400 group-hover:text-slate-200"}`}
              />
              <span className="text-sm transition-transform duration-150 group-hover:translate-x-0.5">
                {item.label}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Canto separado de Configurações */}
      <div className="px-3 pt-3 pb-2 border-t border-white/10 mt-auto">
        <div className="px-1 mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-300">
          <Settings size={14} className="text-blue-400" />
          <span>Aparência</span>
        </div>
        <ThemeSettings />
      </div>

      <div className="px-3 pb-5 pt-2">
        <Separator className="mb-3 bg-white/10" />

        {loading ? <Skeleton className="bg-white/10 h-10 rounded-xl" /> : <ProfileSettings />}
      </div>
    </aside>
  );
};

export default Sidebar;
