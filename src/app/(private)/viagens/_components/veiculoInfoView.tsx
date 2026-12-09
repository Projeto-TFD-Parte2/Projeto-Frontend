"use client";

import { TipoVeiculo, VeiculoType } from "@/src/types/veiculos.types";
import Badge from "@/src/components/ui/Badge";

export default function VeiculoInfoView({ veiculo }: { veiculo: VeiculoType }) {
  return (
    <section className="grid grid-cols-2 gap-4">
      <div className="flex flex-col gap-1">
        <span className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">Nome</span>

        <span className="text-[15px] font-semibold text-slate-950 dark:text-white">{veiculo.nome}</span>
      </div>

      <div className="flex flex-col gap-1">
        <span className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">Placa</span>

        <span className="font-mono text-[15px] font-semibold text-slate-950 dark:text-white">{veiculo.placa}</span>
      </div>

      <div className="flex flex-col gap-1">
        <span className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">Ano</span>

        <span className="text-[15px] font-semibold text-slate-950 dark:text-white">{veiculo.ano}</span>
      </div>

      <div className="flex flex-col gap-1">
        <span className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">Renavam</span>

        <span className="font-mono text-[15px] font-semibold text-slate-950 dark:text-white">{veiculo.renavam || "-"}</span>
      </div>

      <div className="flex flex-col gap-1">
        <span className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">Tipo</span>

        <span className="mt-0.5">
          <Badge variant={veiculo.tipo === TipoVeiculo.Proprio ? "success" : "warning"}>{veiculo.tipo}</Badge>
        </span>
      </div>
    </section>
  );
}
