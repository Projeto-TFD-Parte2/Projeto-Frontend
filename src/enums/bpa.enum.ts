export enum BpaTipoRelatorio {
  CONSOLIDADO = "BPA-C",
  INDIVIDUALIZADO = "BPA-I",
}

export enum BpaFormatoExportacao {
  PDF = "pdf",
  TXT = "txt",
  CSV = "csv",
}

export enum BpaPreviewTab {
  FORMULARIO = "formulario",
  TABELA = "tabela",
  MAGNETICO = "magnetico",
}

export const BPA_FORM_CONFIG = {
  LINHAS_POR_FOLHA: 20,
  DIGITOS_CNES: 7,
  DIGITOS_UF: 2,
  DIGITOS_MES: 2,
  DIGITOS_ANO: 4,
  DIGITOS_FOLHA: 3,
  DIGITOS_PROCEDIMENTO: 10,
  DIGITOS_CBO: 6,
  DIGITOS_IDADE: 3,
  DIGITOS_QUANTIDADE: 6,
} as const;
