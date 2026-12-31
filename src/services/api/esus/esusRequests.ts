import { provider } from "../provider";

export type EsusNamedItem = {
  id?: string | null;
  nome?: string | null;
  sigla?: string | null;
  descricao?: string | null;
  cbo2002?: string | null;
  cbo?: string | null;
  cnes?: string | null;
  ine?: string | null;
};

export type EsusCidadaoVisualizacao = {
  id: string;
  detalhesToken?: string | null;
  cpf?: string | null;
  cns?: string | null;
  justificativaNaoPossuiCpf?: string | null;
  numeroDnv?: string | null;
  nome?: string | null;
  nomeSocial?: string | null;
  dataNascimento?: string | null;
  sexo?: string | null;
  microArea?: string | null;
  documentosAssociados?: Array<{
    id?: string | null;
    documento?: string | null;
    tipoDocumento?: string | null;
  }> | null;
  cidadaoNucleoFamiliar?: {
    id?: string | null;
    cpfCnsResponsavel?: string | null;
    mudouSe?: boolean | null;
    grauParentescoResponsavelFamiliar?: string | null;
    isResponsavel?: boolean | null;
    responsavelFamiliar?: EsusNamedItem | null;
    unidadeSaude?: (EsusNamedItem & { tipo?: { isTipoAps?: boolean | null } | null }) | null;
    profissional?: EsusNamedItem | null;
    equipe?: EsusNamedItem | null;
    cbo?: EsusNamedItem | null;
  } | null;
  racaCor?: (EsusNamedItem & { racaCorDbEnum?: string | null }) | null;
  etnia?: EsusNamedItem | null;
  nomeMae?: string | null;
  desconheceNomeMae?: boolean | null;
  nomePai?: string | null;
  desconheceNomePai?: boolean | null;
  nacionalidade?: { id?: string | null; nacionalidadeDbEnum?: string | null } | null;
  localidadeNascimento?: (EsusNamedItem & { uf?: EsusNamedItem | null }) | null;
  portariaNaturalizacao?: string | null;
  dataNaturalizacao?: string | null;
  paisNascimento?: EsusNamedItem | null;
  dataEntradaBrasil?: string | null;
  escolaridade?: EsusNamedItem | null;
  cbo?: EsusNamedItem | null;
  estadoCivil?: EsusNamedItem | null;
  tipoSanguineoEnum?: string | null;
  identidadeGeneroDbEnum?: string | null;
  orientacaoSexualDbEnum?: string | null;
  nisPisPasep?: string | null;
  telefoneResidencial?: string | null;
  telefoneCelular?: string | null;
  telefoneContato?: string | null;
  email?: string | null;
  dataUltimaRecusa?: string | null;
  dataObito?: string | null;
  numeroDocumentoObito?: string | null;
  numeroFamilia?: string | null;
  tipoEndereco?: string | null;
  stCompartilhaProntuario?: boolean | null;
  endereco?: {
    bairro?: string | null;
    cep?: string | null;
    complemento?: string | null;
    logradouro?: string | null;
    numero?: string | null;
    pontoReferencia?: string | null;
    semNumero?: boolean | null;
    municipio?: EsusNamedItem | null;
    tipoLogradouro?: EsusNamedItem | null;
    uf?: EsusNamedItem | null;
  } | null;
  enderecoIndigena?: {
    dseiResidencia?: EsusNamedItem | null;
    poloBaseResidencia?: EsusNamedItem | null;
    aldeiaResidencia?: EsusNamedItem | null;
    municipio?: EsusNamedItem | null;
    uf?: EsusNamedItem | null;
    numero?: string | null;
  } | null;
  informacoesSociodemograficas?: {
    frequentaEscolaOuCreche?: boolean | null;
    criancas0a9anosComQuemFica?: string[] | string | null;
    situacaoMercadoTrabalho?: string | null;
    possuiPlanoSaudePrivado?: boolean | null;
    frequentaCuidadorTradicional?: boolean | null;
    participaAlgumGrupoComunitario?: boolean | null;
    isMembroComunidadeTradicional?: boolean | null;
    povoComunidadeTradicional?: string | null;
    possuiDeficiencia?: boolean | null;
    deficiencias?: string[] | string | null;
    isAtendimentoSocioeducativo?: boolean | null;
    tipoAtendimentoSocioeducativo?: string | null;
    tempoAtendimentoSocioeducativo?: string | null;
  } | null;
  informacoesSocioEconomicas?: {
    statusAlimentosAcabaramAntesTerDinheiroComprarMais?: string | null;
    statusComeuAlgunsAlimentosQueTinhaDinheiroAcabou?: string | null;
  } | null;
  condicoesSaudeAutorreferidas?: {
    stGestante?: boolean | null;
    maternidadeReferencia?: string | null;
    autodenominacaoPeso?: string | null;
    stAcamado?: boolean | null;
    stDomiciliar?: boolean | null;
    stFumante?: boolean | null;
    stUsoAlcool?: boolean | null;
    stUsoOutrasDrogas?: boolean | null;
    stPraticasComplementares?: boolean | null;
    stProblemaSaudeMental?: boolean | null;
    stHipertensaoArterial?: boolean | null;
    stDiabetes?: boolean | null;
    stCancer?: boolean | null;
    stDerrame?: boolean | null;
    stInfarto?: boolean | null;
    stHanseniase?: boolean | null;
    stTuberculose?: boolean | null;
    stDoencaCardiaca?: boolean | null;
    doencaCardiaca?: string[] | string | null;
    stProblemaRins?: boolean | null;
    doencaRins?: string[] | string | null;
    stDoencaRespiratoria?: boolean | null;
    doencasRespiratorias?: string[] | string | null;
    stInternacaoUltimos12Meses?: boolean | null;
    causaInternacaoUltimos12Meses?: string | null;
    stPlantasMedicinais?: boolean | null;
    plantasMedicinais?: string | null;
    condicaoSaude1?: string | null;
    condicaoSaude2?: string | null;
    condicaoSaude3?: string | null;
  } | null;
  situacaoDeRua?: {
    stSituacaoDeRua?: boolean | null;
    tempoSituacaoDeRua?: string | null;
    recebeAlgumBeneficio?: boolean | null;
    possuiReferenciaFamiliar?: boolean | null;
    quantidadeAlimentacaoDiaria?: string | null;
    origemAlimentacao?: string[] | string | null;
    stAcompanhadoOutraInstituicao?: boolean | null;
    instituicaoAcompanhamento?: string | null;
    stAcessoHigienePessoal?: boolean | null;
    higienePessoal?: string[] | string | null;
    stVisitaFamiliarComFrequencia?: boolean | null;
    grauParentescoVisitaFamiliar?: string | null;
  } | null;
};

export type EsusFamilia = {
  id?: string | null;
  cnes?: string | null;
  ine?: string | null;
  equipe?: EsusNamedItem | null;
  resideDesde?: string | null;
  numeroProntuarioFamiliar?: string | null;
  rendaFamiliar?: string | null;
  cpfCnsResponsavel?: string | null;
  numeroMembros?: number | null;
  cidadaosTerritorioBasico?: Array<{
    id?: string | null;
    detalhesToken?: string | null;
    nome?: string | null;
    nomeSocial?: string | null;
    sexo?: string | null;
    dataNascimento?: string | null;
    cpf?: string | null;
    cns?: string | null;
    cidadaoNucleoFamiliar?: {
      grauParentescoResponsavelFamiliar?: string | null;
    } | null;
  }> | null;
  imovel?: {
    id?: string | null;
    tipoEndereco?: string | null;
    tipoImovel?: string | null;
    logradouro?: string | null;
    tipoLogradouro?: EsusNamedItem | null;
    numero?: string | null;
    complemento?: string | null;
    pontoReferencia?: string | null;
    bairro?: string | null;
    cep?: string | null;
    microarea?: string | null;
    numeroMoradores?: number | null;
    telefoneContato?: string | null;
    telefoneResidencial?: string | null;
    municipio?: (EsusNamedItem & { uf?: EsusNamedItem | null }) | null;
    condicoesMoradia?: {
      tipoAbastecimentoAgua?: string | null;
      tipoSituacaoMoradia?: string | null;
      tipoTratamentoAgua?: string | null;
      tipoPosseTerra?: string | null;
      tipoMaterialParede?: string | null;
      tipoLocalizacao?: string | null;
      tipoEscoamentoSanitario?: string | null;
      tipoDomicilio?: string | null;
      tipoDestinoLixo?: string | null;
      tipoAcessoDomicilio?: string | null;
      isEnergiaEletricaDisponivel?: boolean | null;
      tipoOrigemEnergiaEletrica?: string | null;
      numeroComodos?: number | null;
    } | null;
    animaisImovel?: {
      possuiAnimais?: boolean | null;
      possuiGato?: boolean | null;
      possuiCachorro?: boolean | null;
      possuiPassaro?: boolean | null;
      possuiMacaco?: boolean | null;
      possuiGalinha?: boolean | null;
      possuiPorco?: boolean | null;
      possuiRepteis?: boolean | null;
      possuiOutros?: boolean | null;
      quantidadeAnimais?: number | null;
    } | null;
  } | null;
};

export type EsusVulnerabilidade = {
  id?: string | null;
  dataRegistroRiscoInsegurancaAlimentar?: string | null;
  beneficiarioBolsaFamilia?: {
    id?: string | null;
    isBeneficiario?: boolean | null;
  } | null;
  familias?: Array<{
    id?: string | null;
    vulnerabilidadeFamiliar?: {
      classificacao?: string | null;
      grauSugestivo?: string | null;
      escore?: number | null;
      classificacaoSubestimada?: boolean | null;
      criterios?: {
        criteriosInequivocos?: string[] | null;
        criteriosSugestivos?: string[] | null;
        criteriosPontuados?: Array<{
          id?: string | null;
          descricao?: string | null;
          numeroMoradores?: number | null;
          peso?: number | null;
          resultado?: number | null;
        }> | null;
      } | null;
    } | null;
  }> | null;
};

export type EsusAgendamento = {
  id?: string | null;
  horarioInicial?: string | null;
  horarioFinal?: string | null;
  dataCriacao?: string | null;
  origem?: string | null;
  observacao?: string | null;
  situacao?: string | null;
  isForaUbs?: boolean | null;
  isAtencaoDomiciliar?: boolean | null;
  tipoAgendamento?: string | null;
  localAtendimento?: {
    localAtendimentoExibicao?: string | null;
  } | null;
  lotacaoAgendada?: {
    profissional?: EsusNamedItem | null;
    cbo?: EsusNamedItem | null;
    equipe?: EsusNamedItem | null;
    unidadeSaude?: EsusNamedItem | null;
  } | null;
  justificativaCancelamento?: {
    justificativa?: string | null;
    data?: string | null;
  } | null;
};

export type EsusVisitaDomiciliar = {
  id?: string | null;
  dataVisita?: string | null;
  dimensaoProfissional?: EsusNamedItem | null;
  dimensaoEquipe?: EsusNamedItem | null;
  dimensaoCbo?: EsusNamedItem | null;
  motivoVisita?: string[] | string | null;
  buscaAtiva?: string[] | string | null;
  acompanhamento?: string[] | string | null;
  controleAmbiental?: string[] | string | null;
  tipoVisita?: string | null;
  anotacoes?: string | null;
  turno?: EsusNamedItem | null;
  cidadaoPec?: {
    id?: string | null;
    nome?: string | null;
    cpf?: string | null;
    cns?: string | null;
  } | null;
};

export type EsusCidadaoDetalhesResponse = {
  cidadao: EsusCidadaoVisualizacao;
  prontuarioFamiliar: {
    id?: string | null;
    cidadaoNucleoFamiliar?: { mudouSe?: boolean | null } | null;
    familias?: EsusFamilia[] | null;
  } | null;
  vulnerabilidade: EsusVulnerabilidade | null;
  agendamentos: EsusAgendamento[];
  visitasDomiciliares: EsusVisitaDomiciliar[];
};

export class EsusRequests {
  private static readonly BASE_ROUTE = "/esus/cidadaos";

  static async buscarPorDocumento(documento: string): Promise<unknown> {
    const { data } = await provider.get(this.BASE_ROUTE, {
      params: { documento },
    });

    return data;
  }

  static async buscarDetalhesPorId(
    id: string,
  ): Promise<EsusCidadaoDetalhesResponse> {
    const { data } = await provider.get<EsusCidadaoDetalhesResponse>(
      `${this.BASE_ROUTE}/${encodeURIComponent(id)}`,
    );

    return data;
  }
}
