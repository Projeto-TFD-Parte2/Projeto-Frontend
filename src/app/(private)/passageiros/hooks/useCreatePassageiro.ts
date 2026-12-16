"use client";

import { queryKeys } from "@/src/constants/query-keys.constants";
import { PassageiroRequests } from "@/src/services/api/passageiro/passageiroRequests";
import { extrairMensagemErroApi } from "@/src/utils/esusDocumento";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

export function useCreatePassageiro() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (documento: string) => PassageiroRequests.createByEsus(documento),

    onSuccess(paciente) {
      queryClient.invalidateQueries({
        queryKey: queryKeys.PASSAGEIROS,
      });

      toast.success(`Paciente ${paciente.nome} incluído(a) via e-SUS com sucesso!`);
    },

    onError(error) {
      toast.error(
        extrairMensagemErroApi(
          error,
          "Não foi possível consultar o paciente no e-SUS. Verifique o CPF/CNS informado.",
        ),
      );
    },
  });
}
