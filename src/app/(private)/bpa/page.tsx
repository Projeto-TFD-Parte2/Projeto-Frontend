"use client";

import {
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  FileCode2,
  FileSpreadsheet,
  FileText,
  Hash,
  Layers,
  LoaderCircle,
  Printer,
  Search,
  ShieldCheck,
  Table2,
  Wallet,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { MonthPicker } from "@/src/components/layout/month-picker/MonthPicker";
import EmptyCustom from "@/src/components/ui/Empty";
import StatCard from "@/src/components/ui/StatCard";
import {
  BpaFormatoExportacao,
  BpaPreviewTab,
  BpaTipoRelatorio,
} from "@/src/enums";
import { BpaItemIndividualizadoType } from "@/src/types/bpa.types";
import BpaOfficialSheet from "./_components/BpaConsolidadoSheet";
import { useBpa } from "./hooks/useBpa";

function formatCurrency(valor: number): string {
  return valor.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

export default function BpaPage() {
  const {
    date,
    tipo,
    activeTab,
    setActiveTab,
    folhaIndex,
    setFolhaIndex,
    buscaTabela,
    setBuscaTabela,
    downloadingFormat,
    handleChangeDate,
    handleChangeTipo,
    handleDownload,
    handleCopyMagnetico,
    data,
    isLoading,
    isError,
    refetch,
  } = useBpa();

  const folhaAtual = data?.folhas[folhaIndex] ?? data?.folhas[0];
  const todosItens =
    data?.folhas.flatMap((folha) =>
      folha.itens.map((item) => ({
        ...item,
        numeroFolha: folha.numeroFolha,
      })),
    ) ?? [];

  const itensFiltrados = todosItens.filter((item) => {
    const termo = buscaTabela.trim().toLowerCase();
    if (!termo) return true;
    const ind = item as BpaItemIndividualizadoType;
    return (
      item.procedimento.includes(termo) ||
      item.descricaoProcedimento.toLowerCase().includes(termo) ||
      item.cbo.includes(termo) ||
      (ind.nomePaciente?.toLowerCase().includes(termo) ?? false) ||
      (ind.cnsPaciente?.includes(termo) ?? false)
    );
  });

  const tabs = [
    {
      key: BpaPreviewTab.FORMULARIO,
      label: "Espelho Oficial (SUS)",
      icon: FileText,
    },
    {
      key: BpaPreviewTab.TABELA,
      label: "Tabela Detalhada",
      icon: Table2,
      count: data?.resumo.totalLinhas,
    },
    {
      key: BpaPreviewTab.MAGNETICO,
      label: "Arquivo Magnético (.txt)",
      icon: FileCode2,
    },
  ];

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6">
      {/* Cabeçalho */}
      <div className="flex flex-wrap items-start justify-between gap-4 print:hidden">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl sm:text-[26px] font-bold tracking-tight text-slate-950 dark:text-white">
              Relatório BPA (SIA/SUS)
            </h1>
            {data?.mockado && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300 bg-amber-100 px-3 py-0.5 text-xs font-semibold text-amber-800 dark:border-amber-800/80 dark:bg-amber-950/70 dark:text-amber-300">
                <AlertTriangle size={13} />
                Dados mockados
              </span>
            )}
          </div>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Geração e exportação do Boletim de Produção Ambulatorial no padrão DATASUS (BPA-C e BPA-I)
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Seletor de modelo BPA-C / BPA-I */}
          <div className="inline-flex rounded-xl border border-border bg-card p-1 shadow-2xs">
            <button
              type="button"
              onClick={() => handleChangeTipo(BpaTipoRelatorio.CONSOLIDADO)}
              className={`cursor-pointer rounded-lg px-3.5 py-2 text-xs font-bold transition-all ${
                tipo === BpaTipoRelatorio.CONSOLIDADO
                  ? "bg-blue-700 text-white shadow-xs"
                  : "text-slate-600 hover:text-slate-950 dark:text-slate-300 dark:hover:text-white"
              }`}
            >
              BPA-C (Consolidado)
            </button>
            <button
              type="button"
              onClick={() => handleChangeTipo(BpaTipoRelatorio.INDIVIDUALIZADO)}
              className={`cursor-pointer rounded-lg px-3.5 py-2 text-xs font-bold transition-all ${
                tipo === BpaTipoRelatorio.INDIVIDUALIZADO
                  ? "bg-blue-700 text-white shadow-xs"
                  : "text-slate-600 hover:text-slate-950 dark:text-slate-300 dark:hover:text-white"
              }`}
            >
              BPA-I (Individualizado)
            </button>
          </div>

          <MonthPicker value={date} onChange={handleChangeDate} />
        </div>
      </div>

      {/* Aviso de dados mockados */}
      {data?.mockado && (
        <div className="flex items-start gap-3 rounded-xl border border-amber-300 bg-amber-50/90 px-4 py-3 text-xs sm:text-sm text-amber-900 dark:border-amber-900/70 dark:bg-amber-950/35 dark:text-amber-200 print:hidden">
          <AlertTriangle className="mt-0.5 size-4 shrink-0 text-amber-600 dark:text-amber-400" />
          <p>{data.avisoMock}</p>
        </div>
      )}

      {/* Barra de Downloads */}
      <div className="rounded-2xl border border-border bg-card p-5 shadow-xs print:hidden">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Opções de Download e Exportação
            </h2>
            <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-400">
              Escolha o formato desejado para impressão, planilha ou importação direta no BPA Magnético do DATASUS
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Button
              type="button"
              size="lg"
              disabled={isLoading || isError || downloadingFormat !== null}
              onClick={() => handleDownload(BpaFormatoExportacao.PDF)}
              className="cursor-pointer bg-blue-700 text-white hover:bg-blue-600"
            >
              {downloadingFormat === BpaFormatoExportacao.PDF ? (
                <LoaderCircle className="size-4 animate-spin" />
              ) : (
                <Download className="size-4" />
              )}
              Baixar PDF (Formulário)
            </Button>

            <Button
              type="button"
              variant="outline"
              size="lg"
              disabled={isLoading || isError || downloadingFormat !== null}
              onClick={() => handleDownload(BpaFormatoExportacao.TXT)}
              className="cursor-pointer"
            >
              {downloadingFormat === BpaFormatoExportacao.TXT ? (
                <LoaderCircle className="size-4 animate-spin" />
              ) : (
                <FileCode2 className="size-4 text-blue-600 dark:text-blue-400" />
              )}
              Baixar .TXT (DATASUS)
            </Button>

            <Button
              type="button"
              variant="outline"
              size="lg"
              disabled={isLoading || isError || downloadingFormat !== null}
              onClick={() => handleDownload(BpaFormatoExportacao.CSV)}
              className="cursor-pointer"
            >
              {downloadingFormat === BpaFormatoExportacao.CSV ? (
                <LoaderCircle className="size-4 animate-spin" />
              ) : (
                <FileSpreadsheet className="size-4 text-emerald-600 dark:text-emerald-400" />
              )}
              Baixar .CSV (Excel)
            </Button>

            <Button
              type="button"
              variant="outline"
              size="lg"
              disabled={isLoading || isError}
              onClick={() => window.print()}
              className="cursor-pointer"
            >
              <Printer className="size-4" />
              Imprimir
            </Button>
          </div>
        </div>
      </div>

      {/* Conteúdo principal */}
      {isLoading ? (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="rounded-2xl border border-border bg-card p-6 space-y-3"
              >
                <Skeleton className="h-4 w-28" />
                <Skeleton className="h-8 w-20" />
                <Skeleton className="h-3 w-36" />
              </div>
            ))}
          </div>
          <div className="rounded-2xl border border-border bg-card p-8 space-y-4">
            <Skeleton className="h-6 w-64" />
            <Skeleton className="h-96 w-full rounded-xl" />
          </div>
        </div>
      ) : isError || !data ? (
        <div className="rounded-2xl border border-border bg-card p-8">
          <EmptyCustom
            isError
            title="Erro ao carregar prévia do BPA"
            description="Verifique a conexão com a API e tente novamente."
            content={
              <Button
                type="button"
                variant="outline"
                onClick={() => refetch()}
                className="cursor-pointer"
              >
                Tentar novamente
              </Button>
            }
          />
        </div>
      ) : (
        <>
          {/* Cards de Resumo */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 print:hidden">
            <StatCard
              label="Total de Quantidade"
              value={String(data.resumo.totalQuantidade)}
              subValue={`${data.resumo.totalLinhas} lançamentos na competência`}
              icon={<Hash size={18} />}
            />
            <StatCard
              label="Folhas Geradas"
              value={String(data.resumo.totalFolhas).padStart(3, "0")}
              subValue={`CNES ${data.estabelecimento.cnes} • ${data.mes}/${data.ano}`}
              icon={<Layers size={18} />}
            />
            <StatCard
              label="Valor Estimado SIGTAP"
              value={formatCurrency(data.resumo.valorEstimadoTotal)}
              subValue="Base federal de procedimentos"
              icon={<Wallet size={18} />}
            />
            <StatCard
              label="Controle DATASUS"
              value={data.resumo.campoControle}
              subValue="Campo cbc-smt-vrf (1111–2221)"
              icon={<ShieldCheck size={18} />}
            />
          </div>

          {/* Navegação por Abas */}
          <div className="overflow-x-auto border-b border-border print:hidden">
            <nav className="flex min-w-max gap-1" aria-label="Visualizações do BPA">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.key;

                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setActiveTab(tab.key)}
                    className={`inline-flex cursor-pointer items-center gap-2 border-b-2 px-4 py-3 text-sm font-semibold transition-colors ${
                      isActive
                        ? "border-blue-600 text-blue-700 dark:border-blue-400 dark:text-blue-300"
                        : "border-transparent text-slate-600 hover:border-slate-300 hover:text-slate-900 dark:text-slate-300 dark:hover:border-slate-700 dark:hover:text-white"
                    }`}
                  >
                    <Icon size={17} />
                    {tab.label}
                    {typeof tab.count === "number" && (
                      <span
                        className={`rounded-full px-2 py-0.5 text-xs font-bold ${
                          isActive
                            ? "bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-200"
                            : "bg-slate-200/80 text-slate-700 dark:bg-slate-800 dark:text-slate-200"
                        }`}
                      >
                        {tab.count}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Conteúdo da Aba */}
          <div key={`${activeTab}-${tipo}-${folhaIndex}`} className="animate-tab-in">
            {activeTab === BpaPreviewTab.FORMULARIO && folhaAtual && (
              <div className="flex flex-col gap-4">
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card px-4 py-3 print:hidden">
                  <div className="text-sm text-slate-700 dark:text-slate-200">
                    Visualizando{" "}
                    <strong className="text-slate-950 dark:text-white">
                      Folha {folhaAtual.numeroFolha}
                    </strong>{" "}
                    de {String(data.resumo.totalFolhas).padStart(3, "0")} •{" "}
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      Clique em uma linha preenchida para ver a descrição do procedimento SIGTAP
                    </span>
                  </div>

                  {data.folhas.length > 1 && (
                    <div className="flex items-center gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="cursor-pointer"
                        disabled={folhaIndex === 0}
                        onClick={() => setFolhaIndex((i) => Math.max(0, i - 1))}
                      >
                        <ChevronLeft className="size-4" />
                        Folha anterior
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="cursor-pointer"
                        disabled={folhaIndex >= data.folhas.length - 1}
                        onClick={() =>
                          setFolhaIndex((i) =>
                            Math.min(data.folhas.length - 1, i + 1),
                          )
                        }
                      >
                        Próxima folha
                        <ChevronRight className="size-4" />
                      </Button>
                    </div>
                  )}
                </div>

                <BpaOfficialSheet relatorio={data} folha={folhaAtual} />
              </div>
            )}

            {activeTab === BpaPreviewTab.TABELA && (
              <div className="flex flex-col gap-4">
                <div className="relative max-w-md">
                  <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    value={buscaTabela}
                    onChange={(e) => setBuscaTabela(e.target.value)}
                    placeholder={
                      tipo === BpaTipoRelatorio.INDIVIDUALIZADO
                        ? "Filtrar por paciente, CNS, código ou procedimento..."
                        : "Filtrar por código SIGTAP, descrição ou CBO..."
                    }
                    className="h-10 bg-card pl-9"
                  />
                </div>

                <div className="overflow-hidden rounded-xl border border-border bg-card shadow-xs">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="border-b border-border bg-slate-100/90 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:bg-slate-800/70 dark:text-slate-300">
                        <tr>
                          <th className="px-4 py-3.5">Folha / Seq</th>
                          {tipo === BpaTipoRelatorio.INDIVIDUALIZADO && (
                            <th className="px-4 py-3.5">Paciente / CNS</th>
                          )}
                          <th className="px-4 py-3.5">Procedimento (SIGTAP)</th>
                          <th className="px-4 py-3.5">CBO</th>
                          <th className="px-4 py-3.5">Idade</th>
                          <th className="px-4 py-3.5 text-right">Qtd</th>
                          <th className="px-4 py-3.5 text-right">Subtotal Est.</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border/80">
                        {itensFiltrados.map((item, idx) => {
                          const ind = item as BpaItemIndividualizadoType;
                          return (
                            <tr
                              key={`${item.numeroFolha}-${item.sequencia}-${idx}`}
                              className="transition-colors hover:bg-blue-50/50 dark:hover:bg-slate-800/60"
                            >
                              <td className="px-4 py-3 font-mono text-xs font-bold text-slate-700 dark:text-slate-200">
                                F.{item.numeroFolha} #{item.sequencia}
                              </td>
                              {tipo === BpaTipoRelatorio.INDIVIDUALIZADO && (
                                <td className="px-4 py-3">
                                  <div className="font-semibold text-slate-950 dark:text-white">
                                    {ind.nomePaciente}
                                  </div>
                                  <div className="font-mono text-xs text-slate-500 dark:text-slate-400">
                                    CNS {ind.cnsPaciente} • CID {ind.cid}
                                  </div>
                                </td>
                              )}
                              <td className="px-4 py-3">
                                <div className="font-mono text-xs font-bold text-blue-700 dark:text-blue-400">
                                  {item.procedimento}
                                </div>
                                <div className="mt-0.5 text-xs text-slate-700 dark:text-slate-300">
                                  {item.descricaoProcedimento}
                                </div>
                              </td>
                              <td className="px-4 py-3 font-mono text-xs font-semibold text-slate-800 dark:text-slate-200">
                                {item.cbo}
                              </td>
                              <td className="px-4 py-3 font-mono text-xs text-slate-700 dark:text-slate-300">
                                {Number(item.idade)} anos
                              </td>
                              <td className="px-4 py-3 text-right font-mono font-bold text-slate-950 dark:text-white">
                                {item.quantidade}
                              </td>
                              <td className="px-4 py-3 text-right font-mono text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                                {formatCurrency(item.quantidade * item.valorUnitario)}
                              </td>
                            </tr>
                          );
                        })}
                        {itensFiltrados.length === 0 && (
                          <tr>
                            <td
                              colSpan={tipo === BpaTipoRelatorio.INDIVIDUALIZADO ? 7 : 6}
                              className="px-4 py-10 text-center text-sm text-muted-foreground"
                            >
                              Nenhum procedimento encontrado para o filtro informado.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {activeTab === BpaPreviewTab.MAGNETICO && (
              <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-xs">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-slate-50/80 px-5 py-4 dark:bg-slate-800/40">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                      Layout Posicional DATASUS (BPA Magnético)
                    </h3>
                    <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
                      Linha 01: Cabeçalho <code>#BPA#</code> (130 posições + CRLF) • Linhas{" "}
                      {tipo === BpaTipoRelatorio.CONSOLIDADO
                        ? "02: Produção Consolidada (48 posições + CRLF)"
                        : "03: Produção Individualizada com dados do paciente"}
                    </p>
                  </div>

                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="cursor-pointer"
                    onClick={handleCopyMagnetico}
                  >
                    <Copy className="size-4" />
                    Copiar conteúdo
                  </Button>
                </div>

                <div className="overflow-x-auto bg-slate-950 p-5 text-slate-100">
                  <pre className="font-mono text-xs leading-6 whitespace-pre">
                    {data.previaMagnetico.split("\r\n").map((linha, idx) => {
                      if (!linha) return null;
                      const isHeader = linha.startsWith("01#BPA#");
                      return (
                        <div
                          key={idx}
                          className={
                            isHeader
                              ? "font-bold text-amber-300"
                              : "text-emerald-300/95"
                          }
                        >
                          <span className="mr-4 inline-block w-6 select-none text-right text-slate-500">
                            {idx + 1}
                          </span>
                          {linha}
                        </div>
                      );
                    })}
                  </pre>
                </div>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
