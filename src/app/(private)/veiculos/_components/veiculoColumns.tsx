"use client";

import { ColumnDef } from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import { Pencil, RotateCcw, Trash2 } from "lucide-react";
import { TipoVeiculo, VeiculoType } from "@/src/types/veiculos.types";
import Badge from "@/src/components/ui/Badge";

interface VehicleColumnsProps {
  onEdit: (vehicle: VeiculoType) => void;
  onDelete: (vehicle: VeiculoType) => void;
  onReativar?: (vehicle: VeiculoType) => void;
}

export default function getVehicleColumns({
  onEdit,
  onDelete,
  onReativar,
}: VehicleColumnsProps): ColumnDef<VeiculoType>[] {
  return [
    {
      accessorKey: "nome",
      header: "Nome",
    },

    {
      accessorKey: "placa",
      header: "Placa",
    },

    {
      accessorKey: "ano",
      header: "Ano",
    },

    {
      accessorKey: "renavam",
      header: "Renavam",
      cell: ({ row }) => row.original.renavam || "-",
    },

    {
      accessorKey: "tipo",
      header: "Tipo",
      cell: ({ row }) => (
        <Badge variant={row.original.tipo === TipoVeiculo.Proprio ? "success" : "warning"}>{row.original.tipo}</Badge>
      ),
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
        const isAtivo = row.original.ativo !== false;

        return (
          <div className="flex gap-1.5">
            <Button
              title="Editar veículo"
              className="cursor-pointer text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
              size="icon-sm"
              variant="ghost"
              onClick={() => onEdit(row.original)}
            >
              <Pencil className="size-4" />
            </Button>

            {isAtivo ? (
              <Button
                title="Desativar veículo"
                className="cursor-pointer text-red-600 hover:bg-red-50 hover:text-red-700 dark:text-red-400 dark:hover:bg-red-950/60 dark:hover:text-red-300"
                size="icon-sm"
                variant="ghost"
                onClick={() => onDelete(row.original)}
              >
                <Trash2 className="size-4" />
              </Button>
            ) : (
              <Button
                title="Reativar veículo"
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
