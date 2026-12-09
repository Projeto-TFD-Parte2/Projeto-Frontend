"use client";

import { ColumnDef } from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import { Pencil, RotateCcw, Trash2 } from "lucide-react";
import { MotoristaType } from "@/src/types/motorista.types";
import { BadgeVariant } from "@/src/components/ui/Badge";
import Badge from "@/src/components/ui/Badge";

interface MotoristaColumnsProps {
  onEdit: (motorista: MotoristaType) => void;
  onDelete: (motorista: MotoristaType) => void;
  onReativar?: (motorista: MotoristaType) => void;
}

export default function getMotoristaColumns({
  onEdit,
  onDelete,
  onReativar,
}: MotoristaColumnsProps): ColumnDef<MotoristaType>[] {
  return [
    {
      accessorKey: "nome",
      header: "Nome",
    },

    {
      accessorKey: "cpf",
      header: "CPF",
    },

    {
      accessorKey: "renach",
      header: "RENACH",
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
      accessorKey: "validadeHabilitacao",
      header: "Validade da Habilitação",
      cell: ({ row }) => {
        const validade = new Date(row.original.validadeHabilitacao);
        const vencida = validade < new Date();

        return (
          <span className="flex gap-1">
            <span className={vencida ? "line-through" : ""}>{validade.toLocaleDateString("pt-BR")}</span>
            {vencida && <Badge variant="danger">Vencida</Badge>}
          </span>
        );
      },
    },

    {
      accessorKey: "tipoHabilitacao",
      header: "Categoria",
      cell: ({ row }) => {
        const variantMap: Record<MotoristaType["tipoHabilitacao"], BadgeVariant> = {
          A: "default",
          B: "info",
          C: "warning",
          D: "success",
          E: "danger",
        };

        return (
          <Badge variant={variantMap[row.original.tipoHabilitacao]}>Categoria {row.original.tipoHabilitacao}</Badge>
        );
      },
    },

    {
      accessorKey: "tipoVinculo",
      header: "Vínculo",
      cell: ({ row }) => {
        const variantMap: Record<MotoristaType["tipoVinculo"], BadgeVariant> = {
          EFETIVO: "success",
          CONTRATADO: "warning",
          COMISSIONADO: "info",
        };

        const labelMap: Record<MotoristaType["tipoVinculo"], string> = {
          EFETIVO: "Efetivo",
          CONTRATADO: "Contratado",
          COMISSIONADO: "Comissionado",
        };

        return <Badge variant={variantMap[row.original.tipoVinculo]}>{labelMap[row.original.tipoVinculo]}</Badge>;
      },
    },

    {
      accessorKey: "endereco",
      header: "Endereço",
      cell: ({ row }) => row.original.endereco || "-",
    },

    {
      id: "actions",
      header: "Ações",
      cell: ({ row }) => {
        const isAtivo = row.original.ativo !== false;

        return (
          <div className="flex gap-1.5">
            <Button
              title="Editar motorista"
              className="cursor-pointer text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
              size="icon-sm"
              variant="ghost"
              onClick={() => onEdit(row.original)}
            >
              <Pencil className="size-4" />
            </Button>

            {isAtivo ? (
              <Button
                title="Desativar motorista"
                className="cursor-pointer text-red-600 hover:bg-red-50 hover:text-red-700 dark:text-red-400 dark:hover:bg-red-950/60 dark:hover:text-red-300"
                size="icon-sm"
                variant="ghost"
                onClick={() => onDelete(row.original)}
              >
                <Trash2 className="size-4" />
              </Button>
            ) : (
              <Button
                title="Reativar motorista"
                className="cursor-pointer text-emerald-600 hover:bg-emerald-50 hover:text-emerald-700 dark:text-emerald-400 dark:hover:bg-emerald-950/60 dark:hover:text-emerald-300"
                size="icon-sm"
                variant="ghost"
                onClick={() => onReativar?.(row.original)}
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
