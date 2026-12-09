"use client";

import { ColumnDef } from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import { KeyRound, Pencil } from "lucide-react";
import { UsuarioType } from "@/src/types/usuario.types";
import { BadgeVariant } from "@/src/components/ui/Badge";
import Badge from "@/src/components/ui/Badge";

interface UsuarioColumnsProps {
  onEdit: (usuario: UsuarioType) => void;
  onEditSenha: (usuario: UsuarioType) => void;
}

export default function getUsuarioColumns({ onEdit, onEditSenha }: UsuarioColumnsProps): ColumnDef<UsuarioType>[] {
  return [
    {
      accessorKey: "nome",
      header: "Nome",
    },

    {
      accessorKey: "email",
      header: "Email",
    },

    {
      accessorKey: "role",
      header: "Cargo",
      cell: ({ row }) => {
        const variantMap: Record<UsuarioType["role"], BadgeVariant> = {
          ADMIN: "info",
          MOTORISTA: "warning",
        };

        const labelMap: Record<UsuarioType["role"], string> = {
          ADMIN: "Administrador",
          MOTORISTA: "Motorista",
        };

        return <Badge variant={variantMap[row.original.role]}>{labelMap[row.original.role]}</Badge>;
      },
    },

    {
      accessorKey: "ativo",
      header: "Ativo",
      cell: ({ row }) => (
        <Badge variant={row.original.ativo ? "success" : "danger"}>{row.original.ativo ? "Ativo" : "Inativo"}</Badge>
      ),
    },

    {
      accessorKey: "createdAt",
      header: "Data de Criação",
      cell: ({ row }) => new Date(row.original.createdAt).toLocaleDateString("pt-BR"),
    },

    {
      id: "actions",
      header: "Ações",
      cell: ({ row }) => (
        <div className="flex gap-1.5">
          <Button
            title="Editar usuário"
            className="cursor-pointer text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
            size="icon-sm"
            variant="ghost"
            onClick={() => onEdit(row.original)}
          >
            <Pencil className="size-4" />
          </Button>

          <Button
            title="Editar senha"
            className="cursor-pointer text-blue-600 hover:bg-blue-50 hover:text-blue-700 dark:text-blue-400 dark:hover:bg-blue-950/60 dark:hover:text-blue-300"
            size="icon-sm"
            variant="ghost"
            onClick={() => onEditSenha(row.original)}
          >
            <KeyRound className="size-4" />
          </Button>
        </div>
      ),
    },
  ];
}
