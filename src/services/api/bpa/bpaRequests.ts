import {
  BpaExportParams,
  BpaPreviewParams,
  BpaRelatorioResponseType,
} from "@/src/types/bpa.types";
import { BpaTipoRelatorio } from "@/src/enums";
import { provider } from "../provider";

function extractFilename(
  contentDisposition: string | undefined,
  fallback: string,
): string {
  if (!contentDisposition) return fallback;
  const match = contentDisposition.match(/filename="?([^"]+)"?/i);
  return match?.[1] || fallback;
}

export class BpaRequests {
  private static readonly BASE_ROUTE = "/bpa";

  static async getPreview(
    params: BpaPreviewParams,
  ): Promise<BpaRelatorioResponseType> {
    const { data } = await provider.get<BpaRelatorioResponseType>(
      `${this.BASE_ROUTE}/preview`,
      { params },
    );

    return data;
  }

  static async exportFile(params: BpaExportParams): Promise<{
    blob: Blob;
    filename: string;
  }> {
    const response = await provider.get<Blob>(`${this.BASE_ROUTE}/export`, {
      params,
      responseType: "blob",
    });

    const sufixo =
      params.tipo === BpaTipoRelatorio.CONSOLIDADO ? "BPAC" : "BPAI";
    const fallbackName = `PA_${params.competencia}_${sufixo}.${params.formato}`;
    const filename = extractFilename(
      response.headers["content-disposition"],
      fallbackName,
    );

    return {
      blob: response.data,
      filename,
    };
  }
}
