"use client";

import { Button } from "@/components/ui/button";
import { Table } from "@tanstack/react-table";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface PaginationProps<TData> {
  table: Table<TData>;
  isLoading: boolean;
  hasNextPage?: boolean;
}

export default function Pagination<TData>({ table, isLoading, hasNextPage }: PaginationProps<TData>) {
  const isManual = hasNextPage !== undefined;
  const canNextPage = isManual ? hasNextPage : table.getCanNextPage();

  return (
    <div className="flex items-center justify-between gap-2">
      <span className="text-sm font-medium text-slate-600 dark:text-slate-300 tabular-nums">
        {isManual
          ? `Página ${table.getState().pagination.pageIndex + 1}`
          : `Página ${table.getState().pagination.pageIndex + 1} de ${Math.max(1, table.getPageCount())}`}
      </span>
      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          className="cursor-pointer"
          onClick={() => table.previousPage()}
          disabled={!table.getCanPreviousPage() || isLoading}
        >
          <ChevronLeft className="size-4" />
          Anterior
        </Button>
        <Button
          variant="outline"
          size="sm"
          className="cursor-pointer"
          onClick={() => table.nextPage()}
          disabled={!canNextPage || isLoading}
        >
          Próxima
          <ChevronRight className="size-4" />
        </Button>
      </div>
    </div>
  );
}
