export enum EsusDetalhesTab {
  PESSOAIS = "pessoais",
  SAUDE = "saude",
  FAMILIA = "familia",
  AGENDAMENTOS = "agendamentos",
  VISITAS = "visitas",
}

export enum EsusSituacaoAgendamento {
  AGENDADO = "AGENDADO",
  ATENDIMENTO_REALIZADO = "ATENDIMENTO_REALIZADO",
  CIDADAO_PRESENTE_NA_UNIDADE = "CIDADAO_PRESENTE_NA_UNIDADE",
  CANCELADO = "CANCELADO",
  NAO_AGUARDOU = "NAO_AGUARDOU",
  NAO_COMPARECEU = "NAO_COMPARECEU",
}

export const ESUS_SITUACAO_AGENDAMENTO_CONFIG: Record<
  EsusSituacaoAgendamento,
  { label: string; className: string }
> = {
  [EsusSituacaoAgendamento.AGENDADO]: {
    label: "Agendado",
    className:
      "bg-blue-100 text-blue-800 dark:bg-blue-950/70 dark:text-blue-300",
  },
  [EsusSituacaoAgendamento.ATENDIMENTO_REALIZADO]: {
    label: "Atendimento realizado",
    className:
      "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300",
  },
  [EsusSituacaoAgendamento.CIDADAO_PRESENTE_NA_UNIDADE]: {
    label: "Presente na unidade",
    className:
      "bg-cyan-100 text-cyan-800 dark:bg-cyan-950/70 dark:text-cyan-300",
  },
  [EsusSituacaoAgendamento.CANCELADO]: {
    label: "Cancelado",
    className: "bg-red-100 text-red-800 dark:bg-red-950/70 dark:text-red-300",
  },
  [EsusSituacaoAgendamento.NAO_COMPARECEU]: {
    label: "Não compareceu",
    className:
      "bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300",
  },
  [EsusSituacaoAgendamento.NAO_AGUARDOU]: {
    label: "Não aguardou",
    className:
      "bg-orange-100 text-orange-800 dark:bg-orange-950/70 dark:text-orange-300",
  },
};
