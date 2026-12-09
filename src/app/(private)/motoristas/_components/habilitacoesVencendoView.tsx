"use client";

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useMemo, useState } from "react";
import { useHabilitacoesVencendoQuery } from "../hooks/useHabilitacoesVencendoQuery";
import EmptyCustom from "@/src/components/ui/Empty";
import { differenceInCalendarDays } from "date-fns";
import Loading from "@/src/components/ui/LoadingCircle";

const DIAS_MES_BASE = 30;

export default function HabilitacoesVencendoView() {
  const [meses, setMeses] = useState("1");

  const params = useMemo(
    () => ({
      dias: Number(meses) * DIAS_MES_BASE,
    }),
    [meses],
  );

  const { isLoading, isSuccess, data } = useHabilitacoesVencendoQuery({
    key: meses,
    params,
  });

  const renderContent = () => {
    if (isLoading) {
      return <Loading />;
    }

    if (!isSuccess) {
      return <EmptyCustom isError size="sm" />;
    }

    if (!data.length) {
      return (
        <EmptyCustom
          size="sm"
          title="Nenhuma habilitação vencendo nesse periodo"
          description="Tente ajustar o período filtrado"
        />
      );
    }

    return data.map((m) => {
      const diasRestantes = differenceInCalendarDays(new Date(m.validadeHabilitacao), new Date());

      return (
        <div
          key={m.id}
          className="flex items-center justify-between gap-4 rounded-xl border border-amber-200 bg-amber-50/90 dark:border-amber-900/60 dark:bg-amber-950/35 p-4"
        >
          <div className="flex flex-col">
            <span className="text-base font-bold text-slate-950 dark:text-white">{m.nome}</span>

            <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm text-slate-700 dark:text-slate-300">
              <span>
                <strong className="font-semibold text-slate-900 dark:text-white">CPF:</strong> {m.cpf}
              </span>
              <span>
                <strong className="font-semibold text-slate-900 dark:text-white">RENACH:</strong> {m.renach}
              </span>
            </div>
          </div>

          <div className="shrink-0 text-right">
            <p className="text-xs font-semibold uppercase tracking-wide text-amber-700 dark:text-amber-300">
              {diasRestantes < 0 ? "Vencida há" : "Vence em"}
            </p>

            <p className="text-2xl font-bold tabular-nums text-amber-800 dark:text-amber-200">
              {Math.abs(diasRestantes)} {Math.abs(diasRestantes) === 1 ? "dia" : "dias"}
            </p>
          </div>
        </div>
      );
    });
  };

  return (
    <section className="flex flex-col gap-5">
      <Select value={meses} onValueChange={setMeses}>
        <SelectTrigger className="w-full h-10 bg-muted/40">
          <SelectValue />
        </SelectTrigger>

        <SelectContent>
          {Array.from({ length: 12 }, (_, i) => {
            const mes = i + 1;

            return (
              <SelectItem key={mes} value={String(mes)}>
                {mes} {mes === 1 ? "mês" : "meses"}
              </SelectItem>
            );
          })}
        </SelectContent>
      </Select>

      <div className="flex flex-col gap-3 min-h-30 max-h-90 overflow-y-auto pr-1">{renderContent()}</div>
    </section>
  );
}
