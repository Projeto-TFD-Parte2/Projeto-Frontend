"use client";

import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import { toast } from "sonner";

import { queryKeys } from "@/src/constants/query-keys.constants";
import {
  BpaFormatoExportacao,
  BpaPreviewTab,
  BpaTipoRelatorio,
} from "@/src/enums";
import { BpaRequests } from "@/src/services/api/bpa/bpaRequests";

export function useBpa() {
  const [date, setDate] = useState<Date>(new Date());
  const [tipo, setTipo] = useState<BpaTipoRelatorio>(
    BpaTipoRelatorio.CONSOLIDADO,
  );
  const [activeTab, setActiveTab] = useState<BpaPreviewTab>(
    BpaPreviewTab.FORMULARIO,
  );
  const [folhaIndex, setFolhaIndex] = useState(0);
  const [buscaTabela, setBuscaTabela] = useState("");
  const [downloadingFormat, setDownloadingFormat] =
    useState<BpaFormatoExportacao | null>(null);

  const competencia = useMemo(() => format(date, "yyyyMM"), [date]);

  const query = useQuery({
    queryKey: [...queryKeys.BPA_PREVIEW, competencia, tipo],
    queryFn: () => BpaRequests.getPreview({ competencia, tipo }),
    retry: false,
  });

  const handleChangeDate = (nextDate: Date) => {
    setDate(nextDate);
    setFolhaIndex(0);
  };

  const handleChangeTipo = (nextTipo: BpaTipoRelatorio) => {
    setTipo(nextTipo);
    setFolhaIndex(0);
    setBuscaTabela("");
  };

  const handleDownload = async (formato: BpaFormatoExportacao) => {
    try {
      setDownloadingFormat(formato);
      const { blob, filename } = await BpaRequests.exportFile({
        competencia,
        tipo,
        formato,
      });

      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = filename;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);

      toast.success(`Arquivo ${filename} baixado com sucesso!`);
    } catch {
      toast.error("Não foi possível gerar o arquivo BPA. Tente novamente.");
    } finally {
      setDownloadingFormat(null);
    }
  };

  const handleCopyMagnetico = async () => {
    const content = query.data?.previaMagnetico;
    if (!content) return;
    try {
      await navigator.clipboard.writeText(content);
      toast.success("Conteúdo do BPA Magnético copiado para a área de transferência!");
    } catch {
      toast.error("Não foi possível copiar o conteúdo.");
    }
  };

  return {
    date,
    competencia,
    tipo,
    activeTab,
    setActiveTab,
    folhaIndex,
    setFolhaIndex,
    buscaTabela,
    setBuscaTabela,
    downloadingFormat,
    handleChangeDate,
    handleChangeTipo,
    handleDownload,
    handleCopyMagnetico,
    ...query,
  };
}
