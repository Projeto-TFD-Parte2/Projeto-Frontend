"use client";

import usePassageiros from "./hooks/usePassageiros";
import FormModal from "@/src/components/layout/modais/FormModal";
import PassageiroFields from "./_components/passageiroFields";
import PassageiroEsusField from "./_components/passageiroEsusField";
import { useMemo } from "react";
import getPassageiroColumns from "./_components/passageiroColumns";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import DataTable from "@/src/components/layout/data-table/DataTable";
import { FormProvider } from "react-hook-form";
import EmptyCustom from "@/src/components/ui/Empty";
import ConfirmModal from "@/src/components/layout/modais/ConfirmModal";

export default function PassageirosPage() {
  const {
    handleDelete,
    handleReativar,
    handleSyncEsus,
    syncingPassageiroId,
    isModalOpen,
    setIsModalOpen,
    handleOpenEdit,
    handleOpenAdd,
    createForm,
    form,
    onSubmitCreate,
    onSubmitEdit,
    onSubmitDelete,
    isLoading,
    data,
    isError,
    isConfirmModalOpen,
    isEditing,
    passageiroSelecionado,
    deletePassageiroMutation,
    setIsConfirmModalOpen,
    createPassageiroMutation,
    editPassageiroMutation,
  } = usePassageiros();

  const columns = useMemo(
    () =>
      getPassageiroColumns({
        onEdit: handleOpenEdit,
        onDelete: handleDelete,
        onReativar: handleReativar,
        onSyncEsus: handleSyncEsus,
        syncingId: syncingPassageiroId,
      }),
    [handleOpenEdit, handleDelete, handleReativar, handleSyncEsus, syncingPassageiroId],
  );

  return (
    <div className="flex flex-col gap-7">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-[26px] font-bold tracking-tight text-slate-950 dark:text-white">
            Passageiros Cadastrados
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Consulte e mantenha o cadastro de pacientes e acompanhantes
          </p>
        </div>

        <Button
          className="bg-blue-700 hover:bg-blue-600 text-white cursor-pointer"
          title="Incluir novo paciente via e-SUS"
          size="lg"
          onClick={handleOpenAdd}
        >
          <Plus size={18} /> Novo Passageiro
        </Button>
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
          searchPlaceholder="Pesquisar passageiros..."
        />
      )}

      {isEditing ? (
        <FormProvider {...form}>
          <FormModal
            open={isModalOpen}
            onOpenChange={setIsModalOpen}
            onSubmit={form.handleSubmit(onSubmitEdit)}
            title="Editar Passageiro"
            size="xl"
            className="sm:max-w-1/2"
            disabled={!form.formState.isDirty}
            loading={editPassageiroMutation.isPending}
          >
            <PassageiroFields />
          </FormModal>
        </FormProvider>
      ) : (
        <FormProvider {...createForm}>
          <FormModal
            open={isModalOpen}
            onOpenChange={setIsModalOpen}
            onSubmit={createForm.handleSubmit(onSubmitCreate)}
            title="Incluir Paciente via e-SUS"
            description="Informe apenas o CPF ou Cartão SUS (CNS) para buscar e preencher os dados automaticamente."
            size="md"
            loading={createPassageiroMutation.isPending}
          >
            <PassageiroEsusField />
          </FormModal>
        </FormProvider>
      )}

      <ConfirmModal
        title="Confirmação de desativação"
        description={
          <>
            Deseja realmente desativar o passageiro{" "}
            <strong className="text-destructive">{passageiroSelecionado?.nome}</strong>?
          </>
        }
        open={isConfirmModalOpen}
        onOpenChange={setIsConfirmModalOpen}
        onClick={onSubmitDelete}
        loading={deletePassageiroMutation.isPending}
      />
    </div>
  );
}
