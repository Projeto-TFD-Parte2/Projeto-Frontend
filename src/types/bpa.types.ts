import { BpaFormatoExportacao, BpaTipoRelatorio } from "@/src/enums";

export interface BpaEstabelecimentoType {
  cnes: string;
  nomeEstabelecimento: string;
  uf: string;
  municipio: string;
  codigoIbgeMunicipio: string;
  orgaoResponsavel: string;
  siglaOrgao: string;
  cnpj: string;
  orgaoDestino: string;
  indicadorDestino: "M" | "E";
}

export interface BpaItemConsolidadoType {
  sequencia: string;
  procedimento: string;
  descricaoProcedimento: string;
  cbo: string;
  descricaoCbo: string;
  idade: string;
  quantidade: number;
  valorUnitario: number;
}

export interface BpaItemIndividualizadoType extends BpaItemConsolidadoType {
  cnsProfissional: string;
  dataAtendimento: string;
  cnsPaciente: string;
  nomePaciente: string;
  sexo: "M" | "F";
  dataNascimento: string;
  codigoIbgeResidencia: string;
  racaCor: string;
  cid: string;
  caraterAtendimento: string;
  cep: string;
  municipioDestino: string;
}

export interface BpaFolhaType {
  numeroFolha: string;
  itens: Array<BpaItemConsolidadoType | BpaItemIndividualizadoType>;
  totalQuantidade: number;
}

export interface BpaRelatorioResponseType {
  mockado: boolean;
  avisoMock: string;
  tipo: BpaTipoRelatorio;
  competencia: string;
  mes: string;
  ano: string;
  geradoEm: string;
  estabelecimento: BpaEstabelecimentoType;
  resumo: {
    totalLinhas: number;
    totalFolhas: number;
    totalQuantidade: number;
    campoControle: string;
    valorEstimadoTotal: number;
  };
  folhas: BpaFolhaType[];
  previaMagnetico: string;
}

export interface BpaPreviewParams {
  competencia: string;
  tipo: BpaTipoRelatorio;
}

export interface BpaExportParams extends BpaPreviewParams {
  formato: BpaFormatoExportacao;
}
