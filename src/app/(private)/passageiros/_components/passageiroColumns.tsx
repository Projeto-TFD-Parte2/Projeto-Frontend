"use client";

import { ColumnDef } from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import { Pencil, RefreshCw, RotateCcw, Trash2 } from "lucide-react";
import { PassageiroIdType, PassageiroType } from "@/src/types/passageiros.types";
import { mascararCpf } from "@/src/utils/maskCpf";
import Badge from "@/src/components/ui/Badge";

interface PassageiroColumnsProps {
  onEdit: (passageiro: PassageiroType) => void;
  onDelete: (passageiro: PassageiroType) => void;
  onReativar?: (passageiro: PassageiroType) => void;
  onSyncEsus?: (passageiro: PassageiroType) => void;
  syncingId?: PassageiroIdType | null;
}

export default function getPassageiroColumns({
  onEdit,
  onDelete,
  onReativar,
  onSyncEsus,
  syncingId,
}: PassageiroColumnsProps): ColumnDef<PassageiroType>[] {
  return [
    {
      accessorKey: "nome",
      header: "Nome",
    },

    {
      accessorKey: "cpf",
      header: "CPF",
      cell: ({ row }) => mascararCpf(row.original.cpf),
    },

    {
      accessorKey: "cartaoSus",
      header: "Cartão do SUS",
      cell: ({ row }) => row.original.cartaoSus || "-",
    },

    {
      accessorKey: "dataNascimento",
      header: "Data de Nascimento",
      cell: ({ row }) =>
        row.original.dataNascimento ? new Date(row.original.dataNascimento).toLocaleDateString("pt-BR") : "-",
    },

    {
      accessorKey: "telefone",
      header: "Telefone",
      cell: ({ row }) => row.original.telefone || "-",
    },

    {
      accessorKey: "endereco",
      header: "Endereço",
      cell: ({ row }) => row.original.endereco || "-",
    },

    {
      accessorKey: "municipio",
      header: "Município",
      cell: ({ row }) => row.original.municipio || "-",
    },

    {
      accessorKey: "ativo",
      header: "Status",
      cell: ({ row }) => {
        const isAtivo = row.original.ativo !== false;
        return (
          <Badge variant={isAtivo ? "success" : "danger"}>
            {isAtivo ? "Ativo" : "Inativo"}
          </Badge>
        );
      },
    },

    {
      id: "actions",
      header: "Ações",
      cell: ({ row }) => {
        const passageiro = row.original;
        const isAtivo = passageiro.ativo !== false;
        const isSyncing = syncingId === passageiro.id;
        const podeSincronizar = Boolean(passageiro.cpf || passageiro.cartaoSus || passageiro.esusId);
        const ultimaSyncTexto = passageiro.esusSincronizadoEm
          ? `Última sincronização: ${new Date(passageiro.esusSincronizadoEm).toLocaleString("pt-BR")}`
          : "Ainda não sincronizado com o e-SUS";

        return (
          <div className="flex gap-1.5">
            {onSyncEsus && (
              <Button
                title={
                  podeSincronizar
                    ? `Sincronizar com e-SUS (${ultimaSyncTexto})`
                    : "Paciente sem CPF/CNS cadastrado para sincronizar no e-SUS"
                }
                className="cursor-pointer text-blue-600 hover:bg-blue-50 hover:text-blue-700 dark:text-blue-400 dark:hover:bg-blue-950/60 dark:hover:text-blue-300"
                size="icon-sm"
                variant="ghost"
                disabled={!podeSincronizar || isSyncing}
                onClick={() => onSyncEsus(passageiro)}
              >
                <RefreshCw className={`size-4 ${isSyncing ? "animate-spin" : ""}`} />
              </Button>
            )}

            <Button
              title="Editar passageiro"
              className="cursor-pointer text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
              size="icon-sm"
              variant="ghost"
              onClick={() => onEdit(passageiro)}
            >
              <Pencil className="size-4" />
            </Button>

            {isAtivo ? (
              <Button
                title="Desativar passageiro"
                className="cursor-pointer text-red-600 hover:bg-red-50 hover:text-red-700 dark:text-red-400 dark:hover:bg-red-950/60 dark:hover:text-red-300"
                size="icon-sm"
                variant="ghost"
                onClick={() => onDelete(passageiro)}
              >
                <Trash2 className="size-4" />
              </Button>
            ) : (
              <Button
                title="Reativar passageiro"
                className="cursor-pointer text-emerald-600 hover:bg-emerald-50 hover:text-emerald-700 dark:text-emerald-400 dark:hover:bg-emerald-950/60 dark:hover:text-emerald-300"
                size="icon-sm"
                variant="ghost"
                onClick={() => onReativar?.(passageiro)}
              >
                <RotateCcw className="size-4" />
              </Button>
            )}
          </div>
        );
      },
    },
  ];
}
