"use client";

import { ColumnDef } from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import { Eye, Pencil, Trash2 } from "lucide-react";
import { ViagemType } from "@/src/types/viagem.types";

interface ViagemColumnsProps {
  onViewDetalhes: (viagem: ViagemType) => void;
  onEdit: (viagem: ViagemType) => void;
  onDelete: (viagem: ViagemType) => void;
}

export default function getViagemColumns({
  onViewDetalhes,
  onEdit,
  onDelete,
}: ViagemColumnsProps): ColumnDef<ViagemType>[] {
  return [
    {
      accessorKey: "dataSaida",
      header: "Data de Saída",
      cell: ({ row }) => new Date(row.original.dataSaida).toLocaleString("pt-BR"),
    },

    {
      accessorKey: "dataEntrada",
      header: "Data de Entrada",
      cell: ({ row }) => (row.original.dataEntrada ? new Date(row.original.dataEntrada).toLocaleString("pt-BR") : "-"),
    },

    {
      id: "motorista",
      header: "Motorista",
      accessorFn: (row) => row.motorista.nome,
    },

    {
      id: "cidadeOrigem",
      header: "Cidade de Origem",
      accessorFn: (row) => `${row.cidadeOrigem.nome}/${row.cidadeOrigem.uf}`,
    },

    {
      id: "cidadeDestino",
      header: "Cidade de Destino",
      accessorFn: (row) => `${row.cidadeDestino.nome}/${row.cidadeDestino.uf}`,
    },

    {
      accessorKey: "observacao",
      header: "Observação",
      cell: ({ row }) => row.original.observacao || "-",
    },

    {
      id: "actions",
      header: "Ações",
      cell: ({ row }) => (
        <div className="flex gap-1.5">
          <Button
            title="Ver detalhes da viagem"
            className="cursor-pointer text-blue-600 hover:bg-blue-50 hover:text-blue-700 dark:text-blue-400 dark:hover:bg-blue-950/60 dark:hover:text-blue-300"
            size="icon-sm"
            variant="ghost"
            onClick={() => onViewDetalhes(row.original)}
          >
            <Eye className="size-4" />
          </Button>

          <Button
            title="Editar viagem"
            className="cursor-pointer text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
            size="icon-sm"
            variant="ghost"
            onClick={() => onEdit(row.original)}
          >
            <Pencil className="size-4" />
          </Button>

          <Button
            title="Cancelar viagem"
            className="cursor-pointer text-red-600 hover:bg-red-50 hover:text-red-700 dark:text-red-400 dark:hover:bg-red-950/60 dark:hover:text-red-300"
            size="icon-sm"
            variant="ghost"
            onClick={() => onDelete(row.original)}
          >
            <Trash2 className="size-4" />
          </Button>
        </div>
      ),
    },
  ];
}
