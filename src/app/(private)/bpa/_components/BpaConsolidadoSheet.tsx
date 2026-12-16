"use client";

import { useState } from "react";
import { BPA_FORM_CONFIG, BpaTipoRelatorio } from "@/src/enums";
import {
  BpaFolhaType,
  BpaItemConsolidadoType,
  BpaItemIndividualizadoType,
  BpaRelatorioResponseType,
} from "@/src/types/bpa.types";

interface DigitBoxesProps {
  value: string;
  length: number;
  closedTop?: boolean;
  padChar?: string;
  alignRight?: boolean;
}

function DigitBoxes({
  value,
  length,
  closedTop = false,
  padChar = " ",
  alignRight = false,
}: DigitBoxesProps) {
  const clean = (value ?? "").slice(0, length);
  const formatted = alignRight
    ? clean.padStart(length, padChar)
    : clean.padEnd(length, padChar);

  return (
    <div
      className={`inline-flex items-end border-x border-b border-[#23406b] bg-white ${
        closedTop ? "border-t" : ""
      }`}
    >
      {Array.from({ length }).map((_, idx) => (
        <span
          key={idx}
          className={`relative flex h-6 w-5 sm:w-6 items-center justify-center font-mono text-xs sm:text-[13px] font-bold text-slate-900 ${
            idx > 0 ? "border-l border-[#23406b]/60" : ""
          }`}
        >
          {formatted[idx] !== " " ? formatted[idx] : ""}
        </span>
      ))}
    </div>
  );
}

interface BpaOfficialSheetProps {
  relatorio: BpaRelatorioResponseType;
  folha: BpaFolhaType;
}

export default function BpaOfficialSheet({
  relatorio,
  folha,
}: BpaOfficialSheetProps) {
  const [selectedRow, setSelectedRow] = useState<number | null>(null);
  const { estabelecimento, mes, ano, tipo } = relatorio;

  if (tipo === BpaTipoRelatorio.INDIVIDUALIZADO) {
    const itens = folha.itens as BpaItemIndividualizadoType[];
    return (
      <div className="overflow-x-auto">
        <div className="mx-auto min-w-[760px] max-w-4xl rounded-xl border-2 border-[#23406b] bg-white p-5 text-slate-900 shadow-md">
          {/* Cabeçalho BPA-I */}
          <div className="grid grid-cols-12 gap-2 border-b-2 border-[#23406b] pb-3">
            <div className="col-span-4 flex items-center gap-2.5 border border-[#23406b] p-2.5">
              <div className="text-[11px] leading-tight text-[#1e3a6d]">
                <div>Ministério</div>
                <div>da Saúde</div>
              </div>
              <div className="relative size-8 shrink-0">
                <div className="absolute inset-y-0 left-1/2 w-2.5 -translate-x-1/2 bg-[#1e3a6d]" />
                <div className="absolute inset-x-0 top-1/2 h-2.5 -translate-y-1/2 bg-[#1e3a6d]" />
              </div>
              <div className="leading-none text-[#1e3a6d]">
                <div className="text-lg font-extrabold tracking-tight">SUS</div>
                <div className="text-[8px] font-semibold">Sistema Único de Saúde</div>
              </div>
            </div>

            <div className="col-span-8 flex flex-col justify-center border border-[#23406b] px-4 py-2 text-[#1e3a6d]">
              <div className="flex items-baseline gap-3">
                <span className="text-2xl font-black tracking-tight">BPA-I</span>
                <span className="text-sm font-bold">
                  Boletim de Produção Ambulatorial — Dados Individualizados
                </span>
              </div>
              <div className="mt-1 text-xs font-medium text-slate-700">
                CNES: <strong>{estabelecimento.cnes}</strong> •{" "}
                {estabelecimento.nomeEstabelecimento} • Competência:{" "}
                <strong>
                  {mes}/{ano}
                </strong>{" "}
                • Folha: <strong>{folha.numeroFolha}</strong>
              </div>
            </div>
          </div>

          <div className="mt-4 overflow-hidden border border-[#23406b]">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="bg-[#eef3fa] text-[#1e3a6d]">
                  <th className="border-b border-[#23406b] px-2.5 py-2 font-bold">SEQ</th>
                  <th className="border-b border-[#23406b] px-2.5 py-2 font-bold">PACIENTE / CNS</th>
                  <th className="border-b border-[#23406b] px-2.5 py-2 font-bold">SEXO / IDADE</th>
                  <th className="border-b border-[#23406b] px-2.5 py-2 font-bold">PROCEDIMENTO</th>
                  <th className="border-b border-[#23406b] px-2.5 py-2 font-bold">CID</th>
                  <th className="border-b border-[#23406b] px-2.5 py-2 font-bold">DATA</th>
                  <th className="border-b border-[#23406b] px-2.5 py-2 font-bold">DESTINO</th>
                  <th className="border-b border-[#23406b] px-2.5 py-2 text-right font-bold">QTD</th>
                </tr>
              </thead>
              <tbody>
                {itens.map((item) => (
                  <tr
                    key={`${item.sequencia}-${item.cnsPaciente}`}
                    className="border-b border-slate-200 hover:bg-blue-50/70 transition-colors"
                  >
                    <td className="px-2.5 py-2 font-mono font-bold text-[#1e3a6d]">
                      {item.sequencia}
                    </td>
                    <td className="px-2.5 py-2">
                      <div className="font-bold text-slate-900">{item.nomePaciente}</div>
                      <div className="font-mono text-[11px] text-slate-600">
                        CNS: {item.cnsPaciente}
                      </div>
                    </td>
                    <td className="px-2.5 py-2 font-medium text-slate-800">
                      {item.sexo} • {Number(item.idade)}a
                    </td>
                    <td className="px-2.5 py-2">
                      <div className="font-mono font-bold text-[#1e3a6d]">
                        {item.procedimento}
                      </div>
                      <div className="max-w-[200px] truncate text-[11px] text-slate-600" title={item.descricaoProcedimento}>
                        {item.descricaoProcedimento}
                      </div>
                    </td>
                    <td className="px-2.5 py-2 font-mono font-semibold text-slate-800">
                      {item.cid}
                    </td>
                    <td className="px-2.5 py-2 font-mono text-slate-700">
                      {`${item.dataAtendimento.slice(6, 8)}/${item.dataAtendimento.slice(4, 6)}/${item.dataAtendimento.slice(0, 4)}`}
                    </td>
                    <td className="px-2.5 py-2 text-slate-700">
                      {item.municipioDestino}
                    </td>
                    <td className="px-2.5 py-2 text-right font-mono font-bold text-slate-950">
                      {String(item.quantidade).padStart(3, "0")}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="bg-[#eef3fa] font-bold text-[#1e3a6d]">
                  <td colSpan={7} className="px-3 py-2 text-right">
                    TOTAL DA FOLHA
                  </td>
                  <td className="px-2.5 py-2 text-right font-mono text-sm">
                    {String(folha.totalQuantidade).padStart(6, "0")}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      </div>
    );
  }

  // ==================== ESPELHO OFICIAL BPA-C (IGUAL À FOTO DO CLIENTE) ====================
  const itens = folha.itens as BpaItemConsolidadoType[];
  const activeItem = selectedRow !== null ? itens[selectedRow] : null;

  return (
    <div className="flex flex-col gap-4">
      <div className="overflow-x-auto">
        <div className="mx-auto min-w-[760px] max-w-[820px] rounded-lg border-2 border-[#23406b] bg-white p-4 sm:p-6 text-slate-900 shadow-md">
          {/* Cabeçalho SUS + BPA-C */}
          <div className="grid grid-cols-12 gap-2.5">
            <div className="col-span-4 flex items-center justify-center gap-2.5 border border-[#23406b] px-3 py-2.5">
              <div className="text-xs leading-tight font-medium text-[#1e3a6d]">
                <div>Ministério</div>
                <div>da Saúde</div>
              </div>
              <div className="relative size-9 shrink-0">
                <div className="absolute inset-y-0 left-1/2 w-3 -translate-x-1/2 bg-[#1e3a6d]" />
                <div className="absolute inset-x-0 top-1/2 h-3 -translate-y-1/2 bg-[#1e3a6d]" />
              </div>
              <div className="leading-none text-[#1e3a6d]">
                <div className="text-2xl font-black tracking-tight">SUS</div>
                <div className="text-[8.5px] font-semibold">Sistema Único</div>
                <div className="text-[8.5px] font-semibold">de Saúde</div>
              </div>
            </div>

            <div className="col-span-8 flex items-center justify-between gap-3 border border-[#23406b] px-4 py-2 text-[#1e3a6d]">
              <span className="text-3xl font-black tracking-tight">BPA-C</span>
              <div className="text-center leading-tight">
                <div className="text-sm sm:text-base font-extrabold">
                  Boletim de Produção Ambulatorial
                </div>
                <div className="text-sm font-bold">Dados Consolidados</div>
              </div>
            </div>
          </div>

          {/* Seção Dados Operacionais */}
          <fieldset className="mt-4 border border-[#23406b] px-4 pt-2 pb-4">
            <legend className="px-1.5 text-xs font-bold text-[#1e3a6d]">
              Dados Operacionais
            </legend>

            <div className="grid grid-cols-12 gap-4 items-end">
              <div className="col-span-4">
                <div className="mb-1 text-[10px] font-bold uppercase text-[#1e3a6d]">
                  CNES do Estabelecimento
                </div>
                <DigitBoxes
                  value={estabelecimento.cnes}
                  length={BPA_FORM_CONFIG.DIGITOS_CNES}
                  closedTop
                  padChar="0"
                  alignRight
                />
              </div>

              <div className="col-span-8">
                <div className="mb-1 text-[10px] font-bold uppercase text-[#1e3a6d]">
                  NOME DO ESTABELECIMENTO DE SAÚDE
                </div>
                <div className="flex h-6 items-center border border-[#23406b] px-2 font-mono text-xs font-bold text-slate-900">
                  {estabelecimento.nomeEstabelecimento}
                </div>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
              <div>
                <div className="mb-1 text-[10px] font-bold uppercase text-[#1e3a6d]">
                  UF
                </div>
                <DigitBoxes
                  value={estabelecimento.uf}
                  length={BPA_FORM_CONFIG.DIGITOS_UF}
                  closedTop
                />
              </div>

              <div className="flex items-end gap-0">
                <div>
                  <div className="mb-1 text-center text-[10px] font-bold uppercase text-[#1e3a6d]">
                    MÊS
                  </div>
                  <DigitBoxes
                    value={mes}
                    length={BPA_FORM_CONFIG.DIGITOS_MES}
                    closedTop
                    padChar="0"
                    alignRight
                  />
                </div>
                <div className="-ml-px">
                  <div className="mb-1 text-center text-[10px] font-bold uppercase text-[#1e3a6d]">
                    ANO
                  </div>
                  <DigitBoxes
                    value={ano}
                    length={BPA_FORM_CONFIG.DIGITOS_ANO}
                    closedTop
                    padChar="0"
                    alignRight
                  />
                </div>
              </div>

              <div>
                <div className="mb-1 text-center text-[10px] font-bold uppercase text-[#1e3a6d]">
                  FOLHA
                </div>
                <DigitBoxes
                  value={folha.numeroFolha}
                  length={BPA_FORM_CONFIG.DIGITOS_FOLHA}
                  closedTop
                  padChar="0"
                  alignRight
                />
              </div>
            </div>
          </fieldset>

          {/* Seção ATENDIMENTO REALIZADO (20 linhas 01..20) */}
          <fieldset className="mt-4 border border-[#23406b] px-4 pt-2 pb-4">
            <legend className="px-1.5 text-xs font-bold uppercase text-[#1e3a6d]">
              ATENDIMENTO REALIZADO
            </legend>

            <div className="mb-2 grid grid-cols-[52px_1fr_auto_auto_auto] items-center gap-3 text-center text-[10px] font-bold uppercase text-[#1e3a6d]">
              <span>SEQUÊNCIA</span>
              <span>PROCEDIMENTO</span>
              <span className="w-[120px] sm:w-[144px]">CBO</span>
              <span className="w-[60px] sm:w-[72px]">IDADE</span>
              <span className="w-[120px] sm:w-[144px]">QUANTIDADE</span>
            </div>

            <div className="space-y-1.5">
              {Array.from({ length: BPA_FORM_CONFIG.LINHAS_POR_FOLHA }).map(
                (_, idx) => {
                  const item = itens[idx];
                  const isSelected = selectedRow === idx;
                  const seq = String(idx + 1).padStart(2, "0");

                  return (
                    <div
                      key={seq}
                      onClick={() =>
                        item && setSelectedRow(isSelected ? null : idx)
                      }
                      title={
                        item
                          ? `${item.procedimento} — ${item.descricaoProcedimento}`
                          : undefined
                      }
                      className={`grid grid-cols-[52px_1fr_auto_auto_auto] items-center gap-3 rounded px-1 py-0.5 transition-colors ${
                        item
                          ? isSelected
                            ? "cursor-pointer bg-blue-100/90"
                            : "cursor-pointer hover:bg-blue-50/80"
                          : "opacity-80"
                      }`}
                    >
                      <div className="flex h-6 items-center justify-center border-x border-b border-[#23406b] font-mono text-xs font-bold text-[#1e3a6d]">
                        {seq}
                      </div>

                      <div className="flex justify-center">
                        <DigitBoxes
                          value={item ? item.procedimento : ""}
                          length={BPA_FORM_CONFIG.DIGITOS_PROCEDIMENTO}
                          padChar={item ? "0" : " "}
                          alignRight={Boolean(item)}
                        />
                      </div>

                      <DigitBoxes
                        value={item ? item.cbo : ""}
                        length={BPA_FORM_CONFIG.DIGITOS_CBO}
                      />

                      <DigitBoxes
                        value={item ? item.idade : ""}
                        length={BPA_FORM_CONFIG.DIGITOS_IDADE}
                        padChar={item ? "0" : " "}
                        alignRight={Boolean(item)}
                      />

                      <DigitBoxes
                        value={item ? String(item.quantidade) : ""}
                        length={BPA_FORM_CONFIG.DIGITOS_QUANTIDADE}
                        padChar={item ? "0" : " "}
                        alignRight={Boolean(item)}
                      />
                    </div>
                  );
                },
              )}
            </div>

            {/* Linha TOTAL */}
            <div className="mt-4 flex items-center justify-end gap-3 pr-1">
              <span className="text-xs font-extrabold uppercase text-[#1e3a6d]">
                TOTAL
              </span>
              <DigitBoxes
                value={String(folha.totalQuantidade)}
                length={BPA_FORM_CONFIG.DIGITOS_QUANTIDADE}
                padChar="0"
                alignRight
              />
            </div>
          </fieldset>

          {/* Seção Formalização */}
          <fieldset className="mt-4 border border-[#23406b] px-4 pt-2 pb-3">
            <legend className="px-1.5 text-xs font-bold text-[#1e3a6d]">
              Formalização
            </legend>

            <div className="grid grid-cols-2 gap-4">
              <fieldset className="border border-[#23406b] px-3 pt-1 pb-2.5">
                <legend className="px-1 text-[10px] font-bold text-[#1e3a6d]">
                  RESPONSÁVEL (Estabelecimento de Saúde)
                </legend>
                <div className="flex justify-between text-[9px] font-semibold text-slate-500">
                  <span>CARIMBO</span>
                  <span>RUBRICA</span>
                </div>
                <div className="mt-7 text-[10px] font-semibold text-slate-600">
                  DATA &nbsp;&nbsp;&nbsp;&nbsp;/&nbsp;&nbsp;&nbsp;&nbsp;/&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;
                </div>
              </fieldset>

              <fieldset className="border border-[#23406b] px-3 pt-1 pb-2.5">
                <legend className="px-1 text-[10px] font-bold text-[#1e3a6d]">
                  GESTOR MUNICIPAL/ESTADUAL
                </legend>
                <div className="flex justify-between text-[9px] font-semibold text-slate-500">
                  <span>CARIMBO</span>
                  <span>RUBRICA</span>
                </div>
                <div className="mt-7 text-[10px] font-semibold text-slate-600">
                  DATA &nbsp;&nbsp;&nbsp;&nbsp;/&nbsp;&nbsp;&nbsp;&nbsp;/&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;
                </div>
              </fieldset>
            </div>
          </fieldset>
        </div>
      </div>

      {/* Painel interativo de inspeção da linha clicada */}
      {activeItem && (
        <div className="mx-auto w-full max-w-[820px] animate-fade-up rounded-xl border border-blue-300 bg-blue-50/80 p-4 text-sm dark:border-blue-800/80 dark:bg-blue-950/40 print:hidden">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-xs font-bold uppercase text-blue-700 dark:text-blue-300">
              Linha {activeItem.sequencia} • SIGTAP {activeItem.procedimento} • CBO {activeItem.cbo}
            </span>
            <span className="text-xs font-bold text-slate-800 dark:text-slate-100">
              Qtd: {activeItem.quantidade} • Est. R${" "}
              {(activeItem.quantidade * activeItem.valorUnitario).toFixed(2).replace(".", ",")}
            </span>
          </div>
          <p className="mt-1 font-semibold text-slate-900 dark:text-white">
            {activeItem.descricaoProcedimento}
          </p>
          <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
            CBO: {activeItem.descricaoCbo} • Faixa/Idade: {Number(activeItem.idade)} anos
          </p>
        </div>
      )}
    </div>
  );
}
