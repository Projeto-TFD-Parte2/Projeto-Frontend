"use client";

import useMotoristas from "./hooks/useMotoristas";
import FormModal from "@/src/components/layout/modais/FormModal";
import { Button } from "@/components/ui/button";
import { Clock4, Plus } from "lucide-react";
import MotoristaFields from "./_components/motoristaFields";
import EmptyCustom from "@/src/components/ui/Empty";
import DataTable from "@/src/components/layout/data-table/DataTable";
import { useMemo } from "react";
import getMotoristaColumns from "./_components/motoristaColumns";
import { TipoVinculoMotorista } from "@/src/types/motorista.types";
import { FormProvider } from "react-hook-form";
import ConfirmModal from "@/src/components/layout/modais/ConfirmModal";
import InfoModal from "@/src/components/layout/modais/InfoModal";
import HabilitacoesVencendoView from "./_components/habilitacoesVencendoView";
import CreateMotoristaFields from "./_components/createMotoristaFields";

export default function MotoristasPage() {
  const {
    handleDelete,
    handleReativar,
    handleOpenAdd,
    onEditSubmit,
    onCreateSubmit,
    handleOpenEdit,
    isModalOpen,
    setIsModalOpen,
    isEditing,
    isLoading,
    data,
    isError,
    createMotoristaMutation,
    editMotoristaMutation,
    deleteMotoristaMutation,
    onSubmitDelete,
    baseForm,
    createForm,
    isConfirmModalOpen,
    setIsConfirmModalOpen,
    motoristaSelecionado,
    isInfoModalOpen,
    setIsInfoModalOpen,
  } = useMotoristas();

  const columns = useMemo(
    () =>
      getMotoristaColumns({
        onEdit: handleOpenEdit,
        onDelete: handleDelete,
        onReativar: handleReativar,
      }),
    [handleOpenEdit, handleDelete, handleReativar],
  );

  return (
    <>
      <div className="flex flex-col gap-7">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-[26px] font-bold tracking-tight text-slate-950 dark:text-white">
              Motoristas Cadastrados
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Gerencie motoristas, vínculos e alertas de validade da CNH
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5 items-center">
            <Button
              variant="outline"
              className="border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100 hover:text-amber-900 dark:border-amber-800/80 dark:bg-amber-950/50 dark:text-amber-300 dark:hover:bg-amber-950/80 cursor-pointer"
              title="Habilitações prestes a vencer"
              size="lg"
              onClick={() => setIsInfoModalOpen(true)}
            >
              <Clock4 size={18} /> Habilitações vencendo
            </Button>

            <Button
              className="bg-blue-700 hover:bg-blue-600 text-white cursor-pointer"
              title="Adicionar novo motorista"
              size="lg"
              onClick={handleOpenAdd}
            >
              <Plus size={18} /> Novo Motorista
            </Button>
          </div>
        </div>

        {isError ? (
          <div className="my-10">
            <EmptyCustom isError />
          </div>
        ) : (
          <DataTable
            columns={columns}
            data={data || []}
            searchColumn="nome"
            isLoading={isLoading}
            searchPlaceholder="Pesquisar motoristas..."
            statusFilter={{
              column: "tipoVinculo",
              options: [
                { label: "Efetivos", value: TipoVinculoMotorista.Efetivo },
                { label: "Contratados", value: TipoVinculoMotorista.Contratado },
                { label: "Comissionados", value: TipoVinculoMotorista.Comissionado },
              ],
            }}
          />
        )}
      </div>

      {isEditing ? (
        <FormProvider {...baseForm}>
          <FormModal
            open={isModalOpen}
            onOpenChange={setIsModalOpen}
            title="Editar Motorista"
            onSubmit={baseForm.handleSubmit(onEditSubmit)}
            disabled={!baseForm.formState.isDirty}
            loading={editMotoristaMutation.isPending}
            size="xl"
            className="sm:max-w-1/2"
          >
            <MotoristaFields />
          </FormModal>
        </FormProvider>
      ) : (
        <FormProvider {...createForm}>
          <FormModal
            open={isModalOpen}
            onOpenChange={setIsModalOpen}
            title="Novo Motorista"
            onSubmit={createForm.handleSubmit(onCreateSubmit)}
            loading={createMotoristaMutation.isPending}
            size="xl"
            className="sm:max-w-1/2"
          >
            <CreateMotoristaFields />
          </FormModal>
        </FormProvider>
      )}

      <ConfirmModal
        title="Confirmação de desativação"
        description={
          <>
            Deseja realmente desativar o motorista{" "}
            <strong className="text-destructive">{motoristaSelecionado?.nome}</strong>?
          </>
        }
        open={isConfirmModalOpen}
        onOpenChange={setIsConfirmModalOpen}
        onClick={onSubmitDelete}
        loading={deleteMotoristaMutation.isPending}
      />

      <InfoModal
        title="Habilitações prestes a vencer"
        description="Motoristas que estão com habilitação perto do vencimento no período selecionado"
        open={isInfoModalOpen}
        onOpenChange={setIsInfoModalOpen}
        size="xl"
      >
        <HabilitacoesVencendoView />
      </InfoModal>
    </>
  );
}
