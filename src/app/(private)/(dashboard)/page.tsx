"use client";

import StatCard from "@/src/components/ui/StatCard";
import { Users, User, Bus, Briefcase } from "lucide-react";
import { useDashboardQuery } from "./hooks/useDashboardQuery";
import EmptyCustom from "@/src/components/ui/Empty";
import { useMemo, useState } from "react";
import { startOfMonth, endOfMonth, format } from "date-fns";
import { MonthPicker } from "../../../components/layout/month-picker/MonthPicker";
import DashboardSkeleton from "./_components/dashboardSkeleton";

export default function DashboardPage() {
  const [date, setDate] = useState(new Date());
  const iconSize = 18;

  const paramsDate = useMemo(
    () => ({
      dataInicio: format(startOfMonth(date), "yyyy-MM-dd"),
      dataFim: format(endOfMonth(date), "yyyy-MM-dd"),
    }),
    [date],
  );

  const { isLoading, isSuccess, data } = useDashboardQuery({ key: format(date, "MM/yyyy"), params: paramsDate });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap justify-between items-center gap-4">
        <div>
          <h1 className="text-2xl sm:text-[26px] font-bold tracking-tight text-slate-950 dark:text-white">
            Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Resumo operacional de viagens, passageiros, motoristas e veículos
          </p>
        </div>

        <MonthPicker value={date} onChange={setDate} />
      </div>

      {isLoading ? (
        <DashboardSkeleton />
      ) : isSuccess ? (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <StatCard
              label="Total de Viagens"
              value={`${data.totalViagens}`}
              subValue="Realizadas no período"
              icon={<Briefcase size={iconSize} />}
            />
            <StatCard
              label="Passageiros"
              value={`${data.totalPassageiros}`}
              subValue="Transportados"
              icon={<Users size={iconSize} />}
            />
            <StatCard
              label="Motoristas"
              value={`${data.totalMotoristasAtivos}`}
              subValue="Ativos"
              icon={<User size={iconSize} />}
            />
            <StatCard
              label="Veículos"
              value={`${data.totalVeiculos}`}
              subValue="Em operação"
              icon={<Bus size={iconSize} />}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="lg:col-span-2 bg-card p-6 rounded-2xl border border-border shadow-xs transition-colors">
              <div className="mb-6">
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  Viagens por Destino
                </h2>
                <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-400">
                  Distribuição das viagens realizadas por cidade de destino
                </p>
              </div>
              <div className="space-y-5">
                {data.viagensPorDestino.length ? (
                  <>
                    {data.viagensPorDestino.map((item) => {
                      const percentage =
                        data.totalViagens > 0
                          ? Math.min(100, Math.round((item.quantidadeViagens / data.totalViagens) * 100))
                          : 0;

                      return (
                        <div key={item.cidade} className="space-y-2">
                          <div className="flex items-center justify-between gap-2 text-sm">
                            <span className="font-semibold text-slate-800 dark:text-slate-100">{item.cidade}</span>
                            <span className="font-bold tabular-nums text-blue-700 dark:text-blue-400">
                              {item.quantidadeViagens}{" "}
                              <span className="font-medium text-slate-500 dark:text-slate-400">({percentage}%)</span>
                            </span>
                          </div>
                          <div className="h-2.5 bg-slate-200/80 dark:bg-slate-800 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-blue-600 dark:bg-blue-500 rounded-full transition-all duration-500 ease-out"
                              style={{ width: `${percentage}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </>
                ) : (
                  <EmptyCustom
                    title="Sem dados de viagens"
                    description="Tente ajustar o período ou aguardar novas viagens"
                  />
                )}
              </div>
            </div>
          </div>
        </>
      ) : (
        <EmptyCustom isError />
      )}
    </div>
  );
}
