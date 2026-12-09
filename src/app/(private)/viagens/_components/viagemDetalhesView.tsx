"use client";

import { ViagemType, TipoParticipacao } from "@/src/types/viagem.types";
import { TipoVeiculo } from "@/src/types/veiculos.types";
import Badge from "@/src/components/ui/Badge";
import EmptyCustom from "@/src/components/ui/Empty";
import { ArrowRight, Bus, Calendar, FileText, MapPin, User, Users } from "lucide-react";

interface ViagemDetalhesViewProps {
  viagem: ViagemType;
}

function formatarDataHora(isoString?: string | null): string {
  if (!isoString) return "-";
  const date = new Date(isoString);
  if (isNaN(date.getTime())) return "-";
  return date.toLocaleString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function ViagemDetalhesView({ viagem }: ViagemDetalhesViewProps) {
  const { veiculo, motorista, cidadeOrigem, cidadeDestino, pessoas } = viagem;

  return (
    <div className="flex flex-col gap-5 max-h-[80vh] overflow-y-auto pr-1">
      {/* Banner de Rota e Horários */}
      <div className="rounded-xl border border-blue-300/80 dark:border-blue-900/50 bg-gradient-to-r from-blue-50/70 to-indigo-50/50 dark:from-blue-950/40 dark:to-indigo-950/30 p-4 shadow-2xs">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex size-9 items-center justify-center rounded-lg bg-blue-600 text-white shadow-2xs">
              <MapPin className="size-5" />
            </div>
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-blue-700 dark:text-blue-400">Trajeto da Viagem</span>
              <div className="flex items-center gap-2 text-base font-bold text-slate-800 dark:text-slate-100">
                <span>
                  {cidadeOrigem?.nome}/{cidadeOrigem?.uf}
                </span>
                <ArrowRight className="size-4 text-blue-600 dark:text-blue-400" />
                <span>
                  {cidadeDestino?.nome}/{cidadeDestino?.uf}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600 dark:text-slate-300">
            <div className="flex items-center gap-1.5 rounded-md bg-white dark:bg-slate-900 px-2.5 py-1.5 shadow-2xs border dark:border-slate-800">
              <Calendar className="size-3.5 text-blue-600 dark:text-blue-400" />
              <span>
                <strong>Saída:</strong> {formatarDataHora(viagem.dataSaida)}
              </span>
            </div>

            {viagem.dataEntrada && (
              <div className="flex items-center gap-1.5 rounded-md bg-white dark:bg-slate-900 px-2.5 py-1.5 shadow-2xs border dark:border-slate-800">
                <Calendar className="size-3.5 text-green-600 dark:text-green-400" />
                <span>
                  <strong>Retorno:</strong> {formatarDataHora(viagem.dataEntrada)}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Grid: Motorista e Veículo */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {/* Card Motorista */}
        <div className="rounded-xl border border-border bg-card p-5 shadow-2xs transition-colors">
          <div className="mb-3.5 flex items-center gap-2 border-b border-border pb-2.5 text-slate-900 dark:text-white">
            <User className="size-4 text-blue-600 dark:text-blue-400" />
            <h4 className="text-sm font-bold">Motorista Responsável</h4>
          </div>

          <div className="grid grid-cols-2 gap-3 text-sm">
            <div className="col-span-2 flex flex-col gap-0.5">
              <span className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                Nome
              </span>
              <span className="text-[15px] font-bold text-slate-950 dark:text-white">{motorista?.nome ?? "-"}</span>
            </div>

            <div className="flex flex-col gap-0.5">
              <span className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                CPF
              </span>
              <span className="font-medium text-slate-800 dark:text-slate-100">{motorista?.cpf ?? "-"}</span>
            </div>

            <div className="flex flex-col gap-0.5">
              <span className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                CNH / Categoria
              </span>
              <span className="font-medium text-slate-800 dark:text-slate-100">
                {motorista?.tipoHabilitacao ? `Cat. ${motorista.tipoHabilitacao}` : "-"}
              </span>
            </div>

            <div className="flex flex-col gap-0.5">
              <span className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                Vínculo
              </span>
              <span className="font-medium text-slate-800 dark:text-slate-100">{motorista?.tipoVinculo ?? "-"}</span>
            </div>

            <div className="flex flex-col gap-0.5">
              <span className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                Validade CNH
              </span>
              <span className="font-medium text-slate-800 dark:text-slate-100">
                {motorista?.validadeHabilitacao
                  ? new Date(motorista.validadeHabilitacao).toLocaleDateString("pt-BR")
                  : "-"}
              </span>
            </div>
          </div>
        </div>

        {/* Card Veículo */}
        <div className="rounded-xl border border-border bg-card p-5 shadow-2xs transition-colors">
          <div className="mb-3.5 flex items-center gap-2 border-b border-border pb-2.5 text-slate-900 dark:text-white">
            <Bus className="size-4 text-blue-600 dark:text-blue-400" />
            <h4 className="text-sm font-bold">Veículo Utilizado</h4>
          </div>

          <div className="grid grid-cols-2 gap-3 text-sm">
            <div className="col-span-2 flex flex-col gap-0.5">
              <span className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                Modelo / Nome
              </span>
              <span className="text-[15px] font-bold text-slate-950 dark:text-white">{veiculo?.nome ?? "-"}</span>
            </div>

            <div className="flex flex-col gap-0.5">
              <span className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                Placa
              </span>
              <span className="font-mono font-semibold text-slate-800 dark:text-slate-100">{veiculo?.placa ?? "-"}</span>
            </div>

            <div className="flex flex-col gap-0.5">
              <span className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                Ano
              </span>
              <span className="font-medium text-slate-800 dark:text-slate-100">{veiculo?.ano ?? "-"}</span>
            </div>

            <div className="flex flex-col gap-0.5">
              <span className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                Renavam
              </span>
              <span className="font-mono font-medium text-slate-800 dark:text-slate-100">{veiculo?.renavam ?? "-"}</span>
            </div>

            <div className="flex flex-col gap-0.5">
              <span className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                Tipo de Veículo
              </span>
              <span className="mt-0.5">
                <Badge variant={veiculo?.tipo === TipoVeiculo.Proprio ? "success" : "warning"}>
                  {veiculo?.tipo ?? "Não informado"}
                </Badge>
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Observação da Viagem */}
      {viagem.observacao && (
        <div className="rounded-xl border border-amber-200 dark:border-amber-900/60 bg-amber-50/70 dark:bg-amber-950/35 p-4 text-sm text-amber-950 dark:text-amber-100 shadow-2xs">
          <div className="mb-1 flex items-center gap-1.5 font-bold text-amber-900 dark:text-amber-300">
            <FileText className="size-4" />
            <span>Observações</span>
          </div>
          <p className="leading-relaxed">{viagem.observacao}</p>
        </div>
      )}

      {/* Seção de Passageiros */}
      <div className="rounded-xl border border-border bg-card p-5 shadow-2xs transition-colors">
        <div className="mb-3.5 flex items-center justify-between border-b border-border pb-2.5">
          <div className="flex items-center gap-2">
            <Users className="size-4 text-blue-600 dark:text-blue-400" />
            <h4 className="text-sm font-bold text-slate-900 dark:text-white">
              Passageiros e Acompanhantes ({pessoas?.length ?? 0})
            </h4>
          </div>
        </div>

        {!pessoas || pessoas.length === 0 ? (
          <EmptyCustom
            size="sm"
            title="Nenhum passageiro vinculado"
            description="Essa viagem não possui pessoas registradas."
          />
        ) : (
          <div className="flex flex-col gap-2.5 max-h-60 overflow-y-auto pr-1">
            {pessoas.map((viagemPessoa) => (
              <div
                key={viagemPessoa.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-border bg-slate-50/80 dark:bg-slate-800/50 p-3.5 transition-colors hover:bg-slate-100/70 dark:hover:bg-slate-800/80"
              >
                <div className="flex flex-col gap-1">
                  <span className="text-sm font-bold text-slate-950 dark:text-white">
                    {viagemPessoa.pessoa?.nome ?? `Pessoa #${viagemPessoa.pessoaId}`}
                  </span>
                  <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-slate-600 dark:text-slate-300">
                    {viagemPessoa.pessoa?.cpf && <span>CPF: {viagemPessoa.pessoa.cpf}</span>}
                    {viagemPessoa.observacao && <span>Obs: {viagemPessoa.observacao}</span>}
                  </div>
                </div>

                <Badge variant={viagemPessoa.tipoParticipacao === TipoParticipacao.Paciente ? "info" : "default"}>
                  {viagemPessoa.tipoParticipacao === TipoParticipacao.Paciente ? "Paciente" : "Acompanhante"}
                </Badge>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
