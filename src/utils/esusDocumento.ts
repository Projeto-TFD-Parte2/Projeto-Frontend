import { EsusDocumentoTamanho } from "@/src/enums";

export function limparDocumentoCpfCns(value: string): string {
  return value.replace(/\D/g, "").slice(0, EsusDocumentoTamanho.CNS);
}

export function formatarDocumentoCpfCns(value: string): string {
  const digits = limparDocumentoCpfCns(value);

  if (digits.length <= EsusDocumentoTamanho.CPF) {
    return digits
      .replace(/(\d{3})(\d)/, "$1.$2")
      .replace(/(\d{3})(\d)/, "$1.$2")
      .replace(/(\d{3})(\d{1,2})$/, "$1-$2");
  }

  return digits;
}

export function isDocumentoCpfCnsValido(value: string): boolean {
  const digits = limparDocumentoCpfCns(value);
  return (
    digits.length === EsusDocumentoTamanho.CPF ||
    digits.length === EsusDocumentoTamanho.CNS
  );
}

export function extrairMensagemErroApi(error: unknown, fallback: string): string {
  if (error && typeof error === "object" && "response" in error) {
    const data = (
      error as {
        response?: {
          data?: { message?: unknown; error?: unknown };
        };
      }
    ).response?.data;

    const rawMessage = data?.message ?? data?.error;

    if (Array.isArray(rawMessage)) {
      const joined = rawMessage
        .filter((item): item is string => typeof item === "string" && item.trim().length > 0)
        .join(" ");
      if (joined) return joined;
    }

    if (typeof rawMessage === "string" && rawMessage.trim().length > 0) {
      return rawMessage;
    }
  }

  return fallback;
}
