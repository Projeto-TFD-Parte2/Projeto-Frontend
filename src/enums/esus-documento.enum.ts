export enum EsusDocumentoTamanho {
  CEP = 8,
  CPF = 11,
  CNS = 15,
  INPUT_MAX_LENGTH = 18,
}

export enum EsusSexo {
  MASCULINO = "MASCULINO",
  M = "M",
  FEMININO = "FEMININO",
  F = "F",
}

export enum EsusNacionalidade {
  BRASILEIRA = "BRASILEIRA",
  NATURALIZADO = "NATURALIZADO",
  ESTRANGEIRO = "ESTRANGEIRO",
}

export const ESUS_TIMESTAMP_CONFIG = {
  MS_THRESHOLD: 1e12,
  MS_PER_SECOND: 1000,
} as const;
