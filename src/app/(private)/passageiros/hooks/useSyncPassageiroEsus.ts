"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { queryKeys } from "@/src/constants/query-keys.constants";
import { PassageiroRequests } from "@/src/services/api/passageiro/passageiroRequests";
import { PassageiroIdType } from "@/src/types/passageiros.types";
import { extrairMensagemErroApi } from "@/src/utils/esusDocumento";

export function useSyncPassageiroEsus() {
  const queryClient = useQueryClient();
  const [syncingId, setSyncingId] = useState<PassageiroIdType | null>(null);

  const mutation = useMutation({
    mutationFn: async (id: PassageiroIdType) => {
      setSyncingId(id);
      return PassageiroRequests.syncByEsus(id);
    },

    onSuccess(paciente) {
      queryClient.invalidateQueries({
        queryKey: queryKeys.PASSAGEIROS,
      });

      toast.success(`Dados de ${paciente.nome} atualizados a partir do e-SUS!`);
    },

    onError(error) {
      toast.error(
        extrairMensagemErroApi(
          error,
          "Não foi possível sincronizar os dados do paciente com o e-SUS.",
        ),
      );
    },

    onSettled() {
      setSyncingId(null);
    },
  });

  return {
    ...mutation,
    syncingId,
  };
}
