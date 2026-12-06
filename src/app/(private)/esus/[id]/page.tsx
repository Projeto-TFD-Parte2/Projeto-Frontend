"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  ClipboardList,
  HeartPulse,
  Home,
  LoaderCircle,
  MapPin,
  Phone,
  RefreshCw,
  Search,
  ShieldAlert,
  User,
  Users,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Rotas } from "@/src/constants/route.constants";
import {
  EsusAgendamento,
  EsusCidadaoVisualizacao,
  EsusFamilia,
  EsusRequests,
  EsusVisitaDomiciliar,
  EsusVulnerabilidade,
} from "@/src/services/api/esus/esusRequests";

type TabKey = "pessoais" | "saude" | "familia" | "agendamentos" | "visitas";

const SITUACAO_AGENDAMENTO_LABELS: Record<
  string,
  { label: string; className: string }
> = {
  AGENDADO: {
    label: "Agendado",
    className:
      "bg-blue-100 text-blue-800 dark:bg-blue-950/70 dark:text-blue-300",
  },
  ATENDIMENTO_REALIZADO: {
    label: "Atendimento realizado",
    className:
      "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300",
  },
  CIDADAO_PRESENTE_NA_UNIDADE: {
    label: "Presente na unidade",
    className:
      "bg-cyan-100 text-cyan-800 dark:bg-cyan-950/70 dark:text-cyan-300",
  },
  CANCELADO: {
    label: "Cancelado",
    className: "bg-red-100 text-red-800 dark:bg-red-950/70 dark:text-red-300",
  },
  NAO_COMPARECEU: {
    label: "Não compareceu",
    className:
      "bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300",
  },
  NAO_AGUARDOU: {
    label: "Não aguardou",
    className:
      "bg-orange-100 text-orange-800 dark:bg-orange-950/70 dark:text-orange-300",
  },
};

function formatCpf(value?: unknown): string | null {
  if (typeof value !== "string" && typeof value !== "number") return null;
  const str = String(value).trim();
  if (!str) return null;
  const digits = str.replace(/\D/g, "");
  if (digits.length === 11) {
    return digits.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4");
  }
  return str;
}

function formatCep(value?: unknown): string | null {
  if (typeof value !== "string" && typeof value !== "number") return null;
  const str = String(value).trim();
  if (!str) return null;
  const digits = str.replace(/\D/g, "");
  if (digits.length === 8) {
    return digits.replace(/(\d{5})(\d{3})/, "$1-$2");
  }
  return str;
}

function parseDateValue(value?: unknown): Date | null {
  if (value === null || value === undefined || value === "") return null;

  if (typeof value === "number") {
    const ms = value > 1e12 ? value : value * 1000;
    const date = new Date(ms);
    return Number.isNaN(date.getTime()) ? null : date;
  }

  if (typeof value !== "string") return null;

  const trimmed = value.trim();
  if (!trimmed) return null;

  if (/^\d+$/.test(trimmed)) {
    const num = Number(trimmed);
    const ms = num > 1e12 ? num : num * 1000;
    const date = new Date(ms);
    return Number.isNaN(date.getTime()) ? null : date;
  }

  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    const [year, month, day] = trimmed.split("-").map(Number);
    return new Date(year, month - 1, day);
  }

  const date = new Date(trimmed);
  return Number.isNaN(date.getTime()) ? null : date;
}

function formatDate(value?: unknown): string | null {
  const date = parseDateValue(value);
  if (!date) {
    return typeof value === "string" || typeof value === "number"
      ? String(value)
      : null;
  }
  return date.toLocaleDateString("pt-BR");
}

function formatDateTime(value?: unknown): string | null {
  const date = parseDateValue(value);
  if (!date) {
    return typeof value === "string" || typeof value === "number"
      ? String(value)
      : null;
  }
  return date.toLocaleString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function calculateAge(value?: unknown): number | null {
  const birthDate = parseDateValue(value);
  if (!birthDate) return null;
  const today = new Date();
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();
  if (
    monthDiff < 0 ||
    (monthDiff === 0 && today.getDate() < birthDate.getDate())
  ) {
    age--;
  }
  return age >= 0 ? age : null;
}

function humanizeEnum(value?: unknown): string | null {
  if (value === null || value === undefined || value === "") return null;

  if (typeof value === "boolean") {
    return value ? "Sim" : "Não";
  }

  if (typeof value === "number") {
    return String(value);
  }

  if (Array.isArray(value)) {
    return formatList(value);
  }

  if (typeof value === "object") {
    const record = value as Record<string, unknown>;
    for (const key of ["descricao", "nome", "label", "valor", "codigo"]) {
      if (record[key] !== undefined && record[key] !== null) {
        const extracted = humanizeEnum(record[key]);
        if (extracted) return extracted;
      }
    }

    const fallback = Object.entries(record)
      .filter(([key]) => key !== "__typename" && key !== "id")
      .map(([, val]) => humanizeEnum(val))
      .filter((item): item is string => Boolean(item));

    return fallback.length > 0 ? fallback.join(", ") : null;
  }

  if (typeof value !== "string") return null;

  const normalized = value.trim();
  if (!normalized) return null;

  if (normalized === "MASCULINO" || normalized === "M") return "Masculino";
  if (normalized === "FEMININO" || normalized === "F") return "Feminino";
  if (normalized === "BRASILEIRA") return "Brasileira";
  if (normalized === "NATURALIZADO") return "Naturalizado";
  if (normalized === "ESTRANGEIRO") return "Estrangeiro";

  if (!normalized.includes("_") && normalized !== normalized.toUpperCase()) {
    return normalized;
  }

  const formatted = normalized.toLowerCase().replace(/_/g, " ");
  return formatted.charAt(0).toUpperCase() + formatted.slice(1);
}

function formatBool(value?: unknown): string | null {
  if (value === null || value === undefined) return null;
  if (typeof value === "boolean") return value ? "Sim" : "Não";
  return humanizeEnum(value);
}

function formatList(value?: unknown): string | null {
  if (value === null || value === undefined || value === "") return null;
  if (Array.isArray(value)) {
    const items = value
      .map((item) => humanizeEnum(item))
      .filter((item): item is string => Boolean(item));
    return items.length > 0 ? items.join(", ") : null;
  }
  return humanizeEnum(value);
}

function formatAddress(endereco?: EsusCidadaoVisualizacao["endereco"]): string | null {
  if (!endereco) return null;
  const logradouro = [endereco.tipoLogradouro?.nome, endereco.logradouro]
    .filter(Boolean)
    .join(" ");
  const numero = endereco.semNumero ? "S/N" : endereco.numero;
  const partes = [
    logradouro,
    numero ? `nº ${numero}` : null,
    endereco.complemento,
    endereco.bairro,
    [endereco.municipio?.nome, endereco.uf?.sigla ?? endereco.uf?.nome]
      .filter(Boolean)
      .join(" - "),
    endereco.cep ? `CEP ${formatCep(endereco.cep)}` : null,
  ].filter(Boolean);

  return partes.length > 0 ? partes.join(", ") : null;
}

function formatImovelAddress(imovel?: EsusFamilia["imovel"]): string | null {
  if (!imovel) return null;
  const logradouro = [imovel.tipoLogradouro?.nome, imovel.logradouro]
    .filter(Boolean)
    .join(" ");
  const partes = [
    logradouro,
    imovel.numero ? `nº ${imovel.numero}` : null,
    imovel.complemento,
    imovel.bairro,
    [imovel.municipio?.nome, imovel.municipio?.uf?.sigla]
      .filter(Boolean)
      .join(" - "),
    imovel.cep ? `CEP ${formatCep(imovel.cep)}` : null,
  ].filter(Boolean);

  return partes.length > 0 ? partes.join(", ") : null;
}

function getErrorMessage(error: unknown): string {
  if (error && typeof error === "object" && "response" in error) {
    const response = (
      error as {
        response?: { data?: { message?: string | string[] }; status?: number };
      }
    ).response;
    const msg = response?.data?.message;
    if (typeof msg === "string" && msg.trim()) return msg;
    if (Array.isArray(msg) && msg.length > 0) return msg.join(", ");
    if (response?.status === 404) return "Cidadão não encontrado no e-SUS.";
  }

  return "Não foi possível carregar os detalhes do cidadão no e-SUS.";
}

function InfoField({
  label,
  value,
}: {
  label: string;
  value?: unknown;
}) {
  const displayValue =
    typeof value === "string" || typeof value === "number"
      ? value
      : formatList(value);

  if (displayValue === null || displayValue === undefined || displayValue === "") {
    return null;
  }

  return (
    <div>
      <dt className="text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-400">
        {label}
      </dt>
      <dd className="mt-1 break-words text-[15px] font-semibold text-slate-950 dark:text-white">
        {displayValue}
      </dd>
    </div>
  );
}

function SectionCard({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="border-b border-slate-200 bg-slate-50/80 px-6 py-4 dark:border-slate-800 dark:bg-slate-800/40">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">
          {title}
        </h2>
        {subtitle && (
          <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-300">
            {subtitle}
          </p>
        )}
      </div>
      <div className="p-6">{children}</div>
    </div>
  );
}

function EmptyTabState({ message }: { message: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-10 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
      {message}
    </div>
  );
}

export default function EsusCidadaoDetalhesPage() {
  const params = useParams<{ id: string }>();
  const cidadaoId = typeof params?.id === "string" ? params.id : "";
  const [activeTab, setActiveTab] = useState<TabKey>("pessoais");

  const { data, isLoading, isError, error, refetch, isFetching } = useQuery({
    queryKey: ["esus-cidadao-detalhes", cidadaoId],
    queryFn: () => EsusRequests.buscarDetalhesPorId(cidadaoId),
    enabled: Boolean(cidadaoId),
    retry: false,
  });

  if (isLoading) {
    return (
      <section className="mx-auto flex w-full max-w-6xl flex-col gap-6">
        <div className="flex items-center gap-3">
          <Button asChild variant="outline" size="sm">
            <Link href={Rotas.Esus}>
              <ArrowLeft className="mr-1.5" size={16} />
              Voltar para busca
            </Link>
          </Button>
        </div>

        <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-slate-200 bg-white py-20 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <LoaderCircle className="animate-spin text-blue-600" size={32} />
          <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
            Carregando prontuário e detalhes do cidadão no e-SUS...
          </p>
        </div>
      </section>
    );
  }

  if (isError || !data?.cidadao) {
    return (
      <section className="mx-auto flex w-full max-w-6xl flex-col gap-6">
        <div className="flex items-center gap-3">
          <Button asChild variant="outline" size="sm">
            <Link href={Rotas.Esus}>
              <ArrowLeft className="mr-1.5" size={16} />
              Voltar para busca
            </Link>
          </Button>
        </div>

        <div
          className="flex flex-col gap-4 rounded-2xl border border-red-200 bg-red-50 p-6 text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300"
          role="alert"
        >
          <div className="flex items-start gap-3">
            <AlertCircle className="mt-0.5 shrink-0" size={20} />
            <div>
              <p className="font-semibold">
                Não foi possível carregar os dados do cidadão
              </p>
              <p className="mt-1 text-sm">{getErrorMessage(error)}</p>
            </div>
          </div>

          <div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => refetch()}
            >
              <RefreshCw className="mr-1.5" size={15} />
              Tentar novamente
            </Button>
          </div>
        </div>
      </section>
    );
  }

  const {
    cidadao,
    prontuarioFamiliar,
    vulnerabilidade,
    agendamentos,
    visitasDomiciliares,
  } = data;

  const age = calculateAge(cidadao.dataNascimento);
  const telefonePrincipal =
    cidadao.telefoneCelular ||
    cidadao.telefoneContato ||
    cidadao.telefoneResidencial;
  const familias = prontuarioFamiliar?.familias ?? [];
  const condicoes = cidadao.condicoesSaudeAutorreferidas;
  const isBolsaFamilia =
    vulnerabilidade?.beneficiarioBolsaFamilia?.isBeneficiario === true;

  const condicoesAtivas = [
    condicoes?.stGestante && "Gestante",
    condicoes?.stHipertensaoArterial && "Hipertensão Arterial",
    condicoes?.stDiabetes && "Diabetes",
    condicoes?.stAcamado && "Acamado",
    condicoes?.stDomiciliar && "Domiciliar",
    condicoes?.stDoencaCardiaca && "Doença Cardíaca",
    condicoes?.stDoencaRespiratoria && "Doença Respiratória",
    condicoes?.stProblemaRins && "Problema Renal",
    condicoes?.stProblemaSaudeMental && "Saúde Mental",
    condicoes?.stCancer && "Câncer",
    condicoes?.stDerrame && "AVC / Derrame",
    condicoes?.stInfarto && "Infarto",
    condicoes?.stHanseniase && "Hanseníase",
    condicoes?.stTuberculose && "Tuberculose",
    condicoes?.stFumante && "Fumante",
    condicoes?.stUsoAlcool && "Uso de Álcool",
    condicoes?.stUsoOutrasDrogas && "Uso de Outras Drogas",
    condicoes?.stInternacaoUltimos12Meses && "Internação nos últimos 12 meses",
    condicoes?.stPraticasComplementares && "Práticas Complementares",
    condicoes?.stPlantasMedicinais && "Plantas Medicinais",
  ].filter((item): item is string => Boolean(item));

  const tabs: Array<{
    key: TabKey;
    label: string;
    icon: typeof User;
    count?: number;
  }> = [
    { key: "pessoais", label: "Dados Pessoais", icon: User },
    {
      key: "saude",
      label: "Saúde",
      icon: HeartPulse,
      count: condicoesAtivas.length || undefined,
    },
    {
      key: "familia",
      label: "Família e Moradia",
      icon: Home,
      count: familias.length || undefined,
    },
    {
      key: "agendamentos",
      label: "Agendamentos",
      icon: Calendar,
      count: agendamentos.length,
    },
    {
      key: "visitas",
      label: "Visitas Domiciliares",
      icon: ClipboardList,
      count: visitasDomiciliares.length,
    },
  ];

  return (
    <section className="mx-auto flex w-full max-w-6xl flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button asChild variant="outline" size="sm">
          <Link href={Rotas.Esus}>
            <ArrowLeft className="mr-1.5" size={16} />
            Voltar para busca
          </Link>
        </Button>

        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={isFetching}
          onClick={() => refetch()}
        >
          <RefreshCw
            className={`mr-1.5 ${isFetching ? "animate-spin" : ""}`}
            size={15}
          />
          Atualizar dados
        </Button>
      </div>

      {/* Cabeçalho Resumo do Cidadão */}
      <header className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col gap-5 md:flex-row md:items-start md:justify-between">
          <div className="flex items-start gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300">
              <User size={28} />
            </div>

            <div className="flex-1">
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-2xl font-bold text-slate-950 dark:text-white sm:text-3xl">
                  {cidadao.nome || "Cidadão sem nome"}
                </h1>

                {cidadao.dataObito ? (
                  <span className="rounded-full bg-red-100 px-3 py-1 text-xs font-semibold text-red-800 dark:bg-red-950/80 dark:text-red-200 sm:text-sm">
                    Óbito ({formatDate(cidadao.dataObito)})
                  </span>
                ) : (
                  <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-200 sm:text-sm">
                    Cadastro ativo
                  </span>
                )}

                {isBolsaFamilia && (
                  <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-800 dark:bg-blue-950/80 dark:text-blue-200 sm:text-sm">
                    Bolsa Família
                  </span>
                )}

                {cidadao.tipoSanguineoEnum && (
                  <span className="rounded-full bg-rose-100 px-3 py-1 text-xs font-semibold text-rose-800 dark:bg-rose-950/80 dark:text-rose-200 sm:text-sm">
                    Sangue: {humanizeEnum(cidadao.tipoSanguineoEnum)}
                  </span>
                )}
              </div>

              {cidadao.nomeSocial && (
                <p className="mt-1 text-base font-medium text-slate-600 dark:text-slate-300">
                  Nome social: {cidadao.nomeSocial}
                </p>
              )}

              <div className="mt-4 flex flex-wrap gap-2.5">
                {cidadao.cpf && (
                  <div className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm sm:text-base dark:border-slate-700 dark:bg-slate-800/80">
                    <span className="font-medium text-slate-600 dark:text-slate-300">
                      CPF:{" "}
                    </span>
                    <strong className="font-bold text-slate-950 dark:text-white">
                      {formatCpf(cidadao.cpf)}
                    </strong>
                  </div>
                )}
                {cidadao.cns && (
                  <div className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm sm:text-base dark:border-slate-700 dark:bg-slate-800/80">
                    <span className="font-medium text-slate-600 dark:text-slate-300">
                      CNS:{" "}
                    </span>
                    <strong className="font-bold text-slate-950 dark:text-white">
                      {cidadao.cns}
                    </strong>
                  </div>
                )}
                {cidadao.dataNascimento && (
                  <div className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm sm:text-base dark:border-slate-700 dark:bg-slate-800/80">
                    <span className="font-medium text-slate-600 dark:text-slate-300">
                      Nascimento:{" "}
                    </span>
                    <strong className="font-bold text-slate-950 dark:text-white">
                      {formatDate(cidadao.dataNascimento)}
                      {age !== null ? ` (${age} anos)` : ""}
                    </strong>
                  </div>
                )}
                {cidadao.sexo && (
                  <div className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm sm:text-base dark:border-slate-700 dark:bg-slate-800/80">
                    <span className="font-medium text-slate-600 dark:text-slate-300">
                      Sexo:{" "}
                    </span>
                    <strong className="font-bold text-slate-950 dark:text-white">
                      {humanizeEnum(cidadao.sexo)}
                    </strong>
                  </div>
                )}
              </div>

              <div className="mt-3.5 flex flex-wrap gap-x-6 gap-y-2 text-sm font-medium text-slate-700 dark:text-slate-200">
                {telefonePrincipal && (
                  <span className="inline-flex items-center gap-2">
                    <Phone size={16} className="text-blue-600 dark:text-blue-400" />
                    {telefonePrincipal}
                  </span>
                )}
                {cidadao.cidadaoNucleoFamiliar?.unidadeSaude?.nome && (
                  <span className="inline-flex items-center gap-2">
                    <MapPin size={16} className="text-blue-600 dark:text-blue-400" />
                    {cidadao.cidadaoNucleoFamiliar.unidadeSaude.nome}
                    {cidadao.cidadaoNucleoFamiliar.equipe?.nome
                      ? ` • ${cidadao.cidadaoNucleoFamiliar.equipe.nome}`
                      : ""}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="shrink-0 self-start rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
            ID e-SUS: {cidadao.id}
          </div>
        </div>
      </header>

      {/* Navegação por Abas */}
      <div className="overflow-x-auto border-b border-slate-200 dark:border-slate-800">
        <nav className="flex min-w-max gap-1" aria-label="Abas de detalhes">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key)}
                className={`inline-flex cursor-pointer items-center gap-2 border-b-2 px-4 py-3.5 text-sm font-semibold transition-colors sm:text-[15px] ${
                  isActive
                    ? "border-blue-600 text-blue-700 dark:border-blue-400 dark:text-blue-300"
                    : "border-transparent text-slate-600 hover:border-slate-300 hover:text-slate-900 dark:text-slate-300 dark:hover:border-slate-700 dark:hover:text-white"
                }`}
              >
                <Icon size={18} />
                {tab.label}
                {typeof tab.count === "number" && (
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                      isActive
                        ? "bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-200"
                        : "bg-slate-200/80 text-slate-700 dark:bg-slate-800 dark:text-slate-200"
                    }`}
                  >
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Conteúdo das Abas */}
      <div className="min-h-[260px]">
        {activeTab === "pessoais" && <DadosPessoaisTab cidadao={cidadao} />}
        {activeTab === "saude" && (
          <SaudeTab cidadao={cidadao} condicoesAtivas={condicoesAtivas} />
        )}
        {activeTab === "familia" && (
          <FamiliaMoradiaTab
            cidadao={cidadao}
            familias={familias}
            vulnerabilidade={vulnerabilidade}
          />
        )}
        {activeTab === "agendamentos" && (
          <AgendamentosTab agendamentos={agendamentos} />
        )}
        {activeTab === "visitas" && (
          <VisitasTab visitas={visitasDomiciliares} />
        )}
      </div>
    </section>
  );
}

function DadosPessoaisTab({ cidadao }: { cidadao: EsusCidadaoVisualizacao }) {
  const enderecoFormatado = formatAddress(cidadao.endereco);
  const socioDemo = cidadao.informacoesSociodemograficas;
  const socioEcon = cidadao.informacoesSocioEconomicas;

  return (
    <div className="flex flex-col gap-6">
      <SectionCard title="Identificação e Documentos">
        <dl className="grid gap-x-8 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">
          <InfoField label="Nome completo" value={cidadao.nome} />
          <InfoField label="Nome social" value={cidadao.nomeSocial} />
          <InfoField label="CPF" value={formatCpf(cidadao.cpf)} />
          <InfoField
            label="Justificativa sem CPF"
            value={cidadao.justificativaNaoPossuiCpf}
          />
          <InfoField label="Cartão SUS (CNS)" value={cidadao.cns} />
          <InfoField label="NIS / PIS / PASEP" value={cidadao.nisPisPasep} />
          <InfoField label="Número DNV" value={cidadao.numeroDnv} />
          <InfoField
            label="Data de nascimento"
            value={formatDate(cidadao.dataNascimento)}
          />
          <InfoField label="Sexo" value={humanizeEnum(cidadao.sexo)} />
          <InfoField label="Raça / Cor" value={cidadao.racaCor?.nome} />
          <InfoField label="Etnia" value={cidadao.etnia?.nome} />
          <InfoField label="Estado civil" value={cidadao.estadoCivil?.nome} />
          <InfoField
            label="Tipo sanguíneo"
            value={humanizeEnum(cidadao.tipoSanguineoEnum)}
          />
          <InfoField
            label="Identidade de gênero"
            value={humanizeEnum(cidadao.identidadeGeneroDbEnum)}
          />
          <InfoField
            label="Orientação sexual"
            value={humanizeEnum(cidadao.orientacaoSexualDbEnum)}
          />
          <InfoField
            label="Compartilha prontuário"
            value={formatBool(cidadao.stCompartilhaProntuario)}
          />
        </dl>

        {cidadao.documentosAssociados &&
          cidadao.documentosAssociados.length > 0 && (
            <div className="mt-6 border-t border-slate-100 pt-4 dark:border-slate-800">
              <p className="mb-2 text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
                Documentos associados
              </p>
              <div className="flex flex-wrap gap-2">
                {cidadao.documentosAssociados.map((doc, idx) => (
                  <span
                    key={doc.id ?? idx}
                    className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                  >
                    <strong>{humanizeEnum(doc.tipoDocumento) ?? "Doc"}:</strong>{" "}
                    {doc.documento}
                  </span>
                ))}
              </div>
            </div>
          )}
      </SectionCard>

      <SectionCard title="Filiação e Origem">
        <dl className="grid gap-x-8 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">
          <InfoField
            label="Nome da mãe"
            value={
              cidadao.desconheceNomeMae
                ? "Desconhecido"
                : cidadao.nomeMae
            }
          />
          <InfoField
            label="Nome do pai"
            value={
              cidadao.desconheceNomePai
                ? "Desconhecido"
                : cidadao.nomePai
            }
          />
          <InfoField
            label="Nacionalidade"
            value={humanizeEnum(cidadao.nacionalidade?.nacionalidadeDbEnum)}
          />
          <InfoField
            label="Naturalidade"
            value={
              cidadao.localidadeNascimento?.nome
                ? [
                    cidadao.localidadeNascimento.nome,
                    cidadao.localidadeNascimento.uf?.sigla,
                  ]
                    .filter(Boolean)
                    .join(" - ")
                : null
            }
          />
          <InfoField
            label="País de nascimento"
            value={cidadao.paisNascimento?.nome}
          />
          <InfoField
            label="Data de entrada no Brasil"
            value={formatDate(cidadao.dataEntradaBrasil)}
          />
          <InfoField
            label="Portaria de naturalização"
            value={cidadao.portariaNaturalizacao}
          />
          <InfoField
            label="Data de naturalização"
            value={formatDate(cidadao.dataNaturalizacao)}
          />
        </dl>
      </SectionCard>

      <SectionCard title="Contatos e Endereço">
        <dl className="grid gap-x-8 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">
          <InfoField label="Telefone celular" value={cidadao.telefoneCelular} />
          <InfoField
            label="Telefone residencial"
            value={cidadao.telefoneResidencial}
          />
          <InfoField label="Telefone de contato" value={cidadao.telefoneContato} />
          <InfoField label="E-mail" value={cidadao.email} />
          <InfoField label="Microárea" value={cidadao.microArea} />
          <InfoField
            label="Tipo de endereço"
            value={humanizeEnum(cidadao.tipoEndereco)}
          />
          <div className="sm:col-span-2 lg:col-span-3">
            <InfoField label="Endereço completo" value={enderecoFormatado} />
          </div>
          <InfoField
            label="Ponto de referência"
            value={cidadao.endereco?.pontoReferencia}
          />
          {cidadao.enderecoIndigena?.aldeiaResidencia?.nome && (
            <InfoField
              label="Aldeia / DSEI"
              value={[
                cidadao.enderecoIndigena.aldeiaResidencia.nome,
                cidadao.enderecoIndigena.poloBaseResidencia?.nome,
                cidadao.enderecoIndigena.dseiResidencia?.nome,
              ]
                .filter(Boolean)
                .join(" • ")}
            />
          )}
        </dl>
      </SectionCard>

      <SectionCard title="Informações Sociodemográficas e Socioeconômicas">
        <dl className="grid gap-x-8 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">
          <InfoField label="Escolaridade" value={cidadao.escolaridade?.nome} />
          <InfoField
            label="Ocupação (CBO)"
            value={
              cidadao.cbo?.nome
                ? `${cidadao.cbo.nome}${cidadao.cbo.cbo2002 ? ` (${cidadao.cbo.cbo2002})` : ""}`
                : null
            }
          />
          <InfoField
            label="Frequenta escola/creche"
            value={formatBool(socioDemo?.frequentaEscolaOuCreche)}
          />
          <InfoField
            label="Situação no mercado de trabalho"
            value={humanizeEnum(socioDemo?.situacaoMercadoTrabalho)}
          />
          <InfoField
            label="Possui plano de saúde privado"
            value={formatBool(socioDemo?.possuiPlanoSaudePrivado)}
          />
          <InfoField
            label="Possui deficiência"
            value={formatBool(socioDemo?.possuiDeficiencia)}
          />
          <InfoField
            label="Deficiências"
            value={formatList(socioDemo?.deficiencias)}
          />
          <InfoField
            label="Membro de comunidade tradicional"
            value={formatBool(socioDemo?.isMembroComunidadeTradicional)}
          />
          <InfoField
            label="Povo/Comunidade tradicional"
            value={socioDemo?.povoComunidadeTradicional}
          />
          <InfoField
            label="Participa de grupo comunitário"
            value={formatBool(socioDemo?.participaAlgumGrupoComunitario)}
          />
          <InfoField
            label="Frequenta cuidador tradicional"
            value={formatBool(socioDemo?.frequentaCuidadorTradicional)}
          />
          <InfoField
            label="Alimentos acabaram antes de ter dinheiro"
            value={humanizeEnum(
              socioEcon?.statusAlimentosAcabaramAntesTerDinheiroComprarMais,
            )}
          />
          <InfoField
            label="Comeu apenas alguns alimentos por falta de dinheiro"
            value={humanizeEnum(
              socioEcon?.statusComeuAlgunsAlimentosQueTinhaDinheiroAcabou,
            )}
          />
        </dl>
      </SectionCard>
    </div>
  );
}

function SaudeTab({
  cidadao,
  condicoesAtivas,
}: {
  cidadao: EsusCidadaoVisualizacao;
  condicoesAtivas: string[];
}) {
  const nucleo = cidadao.cidadaoNucleoFamiliar;
  const condicoes = cidadao.condicoesSaudeAutorreferidas;
  const rua = cidadao.situacaoDeRua;

  return (
    <div className="flex flex-col gap-6">
      <SectionCard
        title="Equipe e Unidade de Saúde de Referência"
        subtitle="Vínculo territorial do cidadão na Atenção Primária"
      >
        {nucleo?.unidadeSaude || nucleo?.equipe || nucleo?.profissional ? (
          <dl className="grid gap-x-8 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">
            <InfoField
              label="Unidade de Saúde"
              value={nucleo.unidadeSaude?.nome}
            />
            <InfoField label="CNES" value={nucleo.unidadeSaude?.cnes} />
            <InfoField label="Equipe" value={nucleo.equipe?.nome} />
            <InfoField label="INE" value={nucleo.equipe?.ine} />
            <InfoField
              label="Profissional de referência"
              value={nucleo.profissional?.nome}
            />
            <InfoField
              label="CBO do profissional"
              value={
                nucleo.cbo?.nome
                  ? `${nucleo.cbo.nome}${nucleo.cbo.cbo2002 ? ` (${nucleo.cbo.cbo2002})` : ""}`
                  : null
              }
            />
            <InfoField label="Microárea" value={cidadao.microArea} />
          </dl>
        ) : (
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Nenhum vínculo de equipe ou unidade de saúde informado.
          </p>
        )}
      </SectionCard>

      <SectionCard title="Condições de Saúde Autorreferidas">
        {condicoesAtivas.length > 0 ? (
          <div className="mb-6 flex flex-wrap gap-2">
            {condicoesAtivas.map((item) => (
              <span
                key={item}
                className="rounded-full bg-rose-100 px-3 py-1 text-xs font-semibold text-rose-800 dark:bg-rose-950/70 dark:text-rose-300"
              >
                {item}
              </span>
            ))}
          </div>
        ) : (
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Nenhuma condição de saúde autorreferida marcada como ativa.
          </p>
        )}

        {condicoes && (
          <dl className="mt-4 grid gap-x-8 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">
            <InfoField
              label="Autodenominação de peso"
              value={humanizeEnum(condicoes.autodenominacaoPeso)}
            />
            <InfoField
              label="Maternidade de referência"
              value={condicoes.maternidadeReferencia}
            />
            <InfoField
              label="Doença cardíaca"
              value={formatList(condicoes.doencaCardiaca)}
            />
            <InfoField
              label="Doença respiratória"
              value={formatList(condicoes.doencasRespiratorias)}
            />
            <InfoField
              label="Problema renal"
              value={formatList(condicoes.doencaRins)}
            />
            <InfoField
              label="Causa de internação (últimos 12 meses)"
              value={condicoes.causaInternacaoUltimos12Meses}
            />
            <InfoField
              label="Plantas medicinais"
              value={condicoes.plantasMedicinais}
            />
            <InfoField label="Outra condição 1" value={condicoes.condicaoSaude1} />
            <InfoField label="Outra condição 2" value={condicoes.condicaoSaude2} />
            <InfoField label="Outra condição 3" value={condicoes.condicaoSaude3} />
          </dl>
        )}
      </SectionCard>

      {rua?.stSituacaoDeRua && (
        <SectionCard title="Situação de Rua">
          <dl className="grid gap-x-8 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">
            <InfoField
              label="Tempo em situação de rua"
              value={humanizeEnum(rua.tempoSituacaoDeRua)}
            />
            <InfoField
              label="Recebe algum benefício"
              value={formatBool(rua.recebeAlgumBeneficio)}
            />
            <InfoField
              label="Possui referência familiar"
              value={formatBool(rua.possuiReferenciaFamiliar)}
            />
            <InfoField
              label="Alimentação diária"
              value={humanizeEnum(rua.quantidadeAlimentacaoDiaria)}
            />
            <InfoField
              label="Origem da alimentação"
              value={formatList(rua.origemAlimentacao)}
            />
            <InfoField
              label="Acompanhado por outra instituição"
              value={
                rua.stAcompanhadoOutraInstituicao
                  ? rua.instituicaoAcompanhamento || "Sim"
                  : formatBool(rua.stAcompanhadoOutraInstituicao)
              }
            />
            <InfoField
              label="Acesso à higiene pessoal"
              value={formatList(rua.higienePessoal)}
            />
          </dl>
        </SectionCard>
      )}
    </div>
  );
}

function FamiliaMoradiaTab({
  cidadao,
  familias,
  vulnerabilidade,
}: {
  cidadao: EsusCidadaoVisualizacao;
  familias: EsusFamilia[];
  vulnerabilidade: EsusVulnerabilidade | null;
}) {
  const vulnFamilia = vulnerabilidade?.familias?.[0]?.vulnerabilidadeFamiliar;
  const nucleo = cidadao.cidadaoNucleoFamiliar;

  if (familias.length === 0 && !vulnFamilia && !nucleo) {
    return (
      <EmptyTabState message="Nenhum prontuário familiar ativo encontrado para este cidadão." />
    );
  }

  return (
    <div className="flex flex-col gap-6">
      {vulnFamilia && (
        <SectionCard
          title="Vulnerabilidade Familiar"
          subtitle="Classificação de risco e critérios pontuados no prontuário familiar"
        >
          <div className="mb-5 flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800 dark:bg-amber-950/70 dark:text-amber-300">
              <ShieldAlert size={14} />
              Classificação: {humanizeEnum(vulnFamilia.classificacao) ?? "-"}
            </span>
            {vulnFamilia.escore !== null && vulnFamilia.escore !== undefined && (
              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                Escore: {vulnFamilia.escore}
              </span>
            )}
            {vulnFamilia.grauSugestivo && (
              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                Grau sugestivo: {humanizeEnum(vulnFamilia.grauSugestivo)}
              </span>
            )}
          </div>

          {vulnFamilia.criterios?.criteriosPontuados &&
            vulnFamilia.criterios.criteriosPontuados.length > 0 && (
              <div className="space-y-2">
                <p className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  Critérios pontuados
                </p>
                <div className="grid gap-2 sm:grid-cols-2">
                  {vulnFamilia.criterios.criteriosPontuados.map((crit, idx) => (
                    <div
                      key={crit.id ?? idx}
                      className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm dark:border-slate-800 dark:bg-slate-800/60"
                    >
                      <span className="text-slate-700 dark:text-slate-200">
                        {crit.descricao}
                      </span>
                      <span className="ml-2 shrink-0 text-xs font-semibold text-slate-500 dark:text-slate-400">
                        Peso {crit.peso ?? "-"} • Pts {crit.resultado ?? "-"}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
        </SectionCard>
      )}

      {familias.map((familia, index) => {
        const moradia = familia.imovel?.condicoesMoradia;
        const animais = familia.imovel?.animaisImovel;
        const listaAnimais = [
          animais?.possuiCachorro && "Cachorro",
          animais?.possuiGato && "Gato",
          animais?.possuiPassaro && "Pássaro",
          animais?.possuiGalinha && "Galinha",
          animais?.possuiPorco && "Porco",
          animais?.possuiMacaco && "Macaco",
          animais?.possuiRepteis && "Répteis",
          animais?.possuiOutros && "Outros",
        ].filter((a): a is string => Boolean(a));

        return (
          <div key={familia.id ?? index} className="flex flex-col gap-6">
            <SectionCard
              title={`Prontuário Familiar${familia.numeroProntuarioFamiliar ? ` #${familia.numeroProntuarioFamiliar}` : ""}`}
            >
              <dl className="grid gap-x-8 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">
                <InfoField label="Equipe" value={familia.equipe?.nome} />
                <InfoField label="CNES" value={familia.cnes} />
                <InfoField label="INE" value={familia.ine} />
                <InfoField
                  label="Reside desde"
                  value={formatDate(familia.resideDesde)}
                />
                <InfoField
                  label="Renda familiar"
                  value={humanizeEnum(familia.rendaFamiliar)}
                />
                <InfoField
                  label="Número de membros"
                  value={familia.numeroMembros}
                />
                <InfoField
                  label="Responsável familiar"
                  value={nucleo?.responsavelFamiliar?.nome}
                />
                <InfoField
                  label="Parentesco com responsável"
                  value={humanizeEnum(
                    nucleo?.grauParentescoResponsavelFamiliar,
                  )}
                />
                <InfoField
                  label="CPF/CNS do responsável"
                  value={formatCpf(familia.cpfCnsResponsavel)}
                />
              </dl>
            </SectionCard>

            {familia.cidadaosTerritorioBasico &&
              familia.cidadaosTerritorioBasico.length > 0 && (
                <SectionCard
                  title="Membros da Família"
                  subtitle={`${familia.cidadaosTerritorioBasico.length} integrante(s) vinculado(s)`}
                >
                  <div className="flex flex-col gap-3">
                    {familia.cidadaosTerritorioBasico.map((membro, idx) => {
                      const parentesco = humanizeEnum(
                        membro.cidadaoNucleoFamiliar
                          ?.grauParentescoResponsavelFamiliar,
                      );

                      return (
                        <div
                          key={membro.id ?? idx}
                          className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-slate-50/80 p-4 dark:border-slate-800 dark:bg-slate-800/50"
                        >
                          <div className="flex items-start gap-3.5">
                            <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300">
                              <Users size={20} />
                            </div>
                            <div>
                              <div className="flex flex-wrap items-center gap-2">
                                <p className="text-base font-bold text-slate-950 dark:text-white">
                                  {membro.nome}
                                </p>
                                {membro.id === cidadao.id && (
                                  <span className="rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-semibold text-blue-800 dark:bg-blue-950 dark:text-blue-200">
                                    Atual
                                  </span>
                                )}
                                {parentesco && (
                                  <span className="rounded-full bg-slate-200/90 px-2.5 py-0.5 text-xs font-semibold text-slate-800 dark:bg-slate-700 dark:text-slate-100">
                                    {parentesco}
                                  </span>
                                )}
                              </div>

                              <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm text-slate-700 dark:text-slate-200">
                                {membro.cpf && (
                                  <span>
                                    <strong className="font-semibold text-slate-900 dark:text-white">
                                      CPF:
                                    </strong>{" "}
                                    {formatCpf(membro.cpf)}
                                  </span>
                                )}
                                {membro.cns && (
                                  <span>
                                    <strong className="font-semibold text-slate-900 dark:text-white">
                                      CNS:
                                    </strong>{" "}
                                    {membro.cns}
                                  </span>
                                )}
                                {membro.dataNascimento && (
                                  <span>
                                    <strong className="font-semibold text-slate-900 dark:text-white">
                                      Nascimento:
                                    </strong>{" "}
                                    {formatDate(membro.dataNascimento)}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>

                          {membro.id && membro.id !== cidadao.id && (
                            <Button
                              asChild
                              size="default"
                              className="bg-blue-700 text-white hover:bg-blue-600"
                            >
                              <Link
                                href={`${Rotas.Esus}/${encodeURIComponent(membro.id)}`}
                              >
                                <Search className="mr-2" size={17} />
                                Ver detalhes
                              </Link>
                            </Button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </SectionCard>
              )}

            {familia.imovel && (
              <SectionCard title="Imóvel e Condições de Moradia">
                <dl className="grid gap-x-8 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">
                  <div className="sm:col-span-2 lg:col-span-3">
                    <InfoField
                      label="Endereço do imóvel"
                      value={formatImovelAddress(familia.imovel)}
                    />
                  </div>
                  <InfoField
                    label="Tipo de imóvel"
                    value={humanizeEnum(familia.imovel.tipoImovel)}
                  />
                  <InfoField
                    label="Microárea"
                    value={familia.imovel.microarea}
                  />
                  <InfoField
                    label="Moradores no imóvel"
                    value={familia.imovel.numeroMoradores}
                  />
                  <InfoField
                    label="Localização"
                    value={humanizeEnum(moradia?.tipoLocalizacao)}
                  />
                  <InfoField
                    label="Situação de moradia"
                    value={humanizeEnum(moradia?.tipoSituacaoMoradia)}
                  />
                  <InfoField
                    label="Tipo de domicílio"
                    value={humanizeEnum(moradia?.tipoDomicilio)}
                  />
                  <InfoField
                    label="Nº de cômodos"
                    value={moradia?.numeroComodos}
                  />
                  <InfoField
                    label="Material da parede"
                    value={humanizeEnum(moradia?.tipoMaterialParede)}
                  />
                  <InfoField
                    label="Acesso ao domicílio"
                    value={humanizeEnum(moradia?.tipoAcessoDomicilio)}
                  />
                  <InfoField
                    label="Abastecimento de água"
                    value={humanizeEnum(moradia?.tipoAbastecimentoAgua)}
                  />
                  <InfoField
                    label="Tratamento da água"
                    value={humanizeEnum(moradia?.tipoTratamentoAgua)}
                  />
                  <InfoField
                    label="Escoamento sanitário"
                    value={humanizeEnum(moradia?.tipoEscoamentoSanitario)}
                  />
                  <InfoField
                    label="Destino do lixo"
                    value={humanizeEnum(moradia?.tipoDestinoLixo)}
                  />
                  <InfoField
                    label="Energia elétrica"
                    value={
                      moradia?.isEnergiaEletricaDisponivel
                        ? moradia.tipoOrigemEnergiaEletrica
                          ? `Sim (${humanizeEnum(moradia.tipoOrigemEnergiaEletrica)})`
                          : "Sim"
                        : formatBool(moradia?.isEnergiaEletricaDisponivel)
                    }
                  />
                  <InfoField
                    label="Animais no domicílio"
                    value={
                      animais?.possuiAnimais
                        ? listaAnimais.length > 0
                          ? `${listaAnimais.join(", ")}${animais.quantidadeAnimais ? ` (${animais.quantidadeAnimais})` : ""}`
                          : "Sim"
                        : formatBool(animais?.possuiAnimais)
                    }
                  />
                </dl>
              </SectionCard>
            )}
          </div>
        );
      })}
    </div>
  );
}

function AgendamentosTab({
  agendamentos,
}: {
  agendamentos: EsusAgendamento[];
}) {
  const lista = Array.isArray(agendamentos) ? agendamentos : [];

  if (lista.length === 0) {
    return (
      <EmptyTabState message="Nenhum agendamento encontrado no e-SUS para este cidadão." />
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {lista.map((ag, idx) => {
        const situacaoStyle = ag.situacao
          ? SITUACAO_AGENDAMENTO_LABELS[ag.situacao]
          : undefined;

        return (
          <div
            key={ag.id ?? idx}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3 dark:border-slate-800">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-800 dark:text-slate-100">
                <Calendar size={16} className="text-blue-600" />
                <span>
                  {formatDateTime(ag.horarioInicial) ?? "Horário não informado"}
                </span>
              </div>

              {ag.situacao && (
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                    situacaoStyle?.className ??
                    "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200"
                  }`}
                >
                  {situacaoStyle?.label ?? humanizeEnum(ag.situacao)}
                </span>
              )}
            </div>

            <dl className="mt-4 grid gap-x-8 gap-y-4 sm:grid-cols-2 lg:grid-cols-3">
              <InfoField
                label="Unidade de Saúde"
                value={ag.lotacaoAgendada?.unidadeSaude?.nome}
              />
              <InfoField
                label="Profissional"
                value={ag.lotacaoAgendada?.profissional?.nome}
              />
              <InfoField
                label="Especialidade / CBO"
                value={ag.lotacaoAgendada?.cbo?.nome}
              />
              <InfoField
                label="Equipe"
                value={ag.lotacaoAgendada?.equipe?.nome}
              />
              <InfoField
                label="Local de atendimento"
                value={ag.localAtendimento?.localAtendimentoExibicao}
              />
              <InfoField
                label="Tipo / Origem"
                value={[
                  humanizeEnum(ag.tipoAgendamento),
                  humanizeEnum(ag.origem),
                ]
                  .filter(Boolean)
                  .join(" • ")}
              />
              {ag.observacao && (
                <div className="sm:col-span-2 lg:col-span-3">
                  <InfoField label="Observação" value={ag.observacao} />
                </div>
              )}
              {ag.justificativaCancelamento?.justificativa && (
                <div className="sm:col-span-2 lg:col-span-3">
                  <InfoField
                    label="Justificativa de cancelamento"
                    value={ag.justificativaCancelamento.justificativa}
                  />
                </div>
              )}
            </dl>
          </div>
        );
      })}
    </div>
  );
}

function VisitasTab({ visitas }: { visitas: EsusVisitaDomiciliar[] }) {
  const lista = Array.isArray(visitas) ? visitas : [];

  if (lista.length === 0) {
    return (
      <EmptyTabState message="Nenhuma visita domiciliar realizada encontrada para o imóvel deste cidadão." />
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {lista.map((visita, idx) => (
        <div
          key={visita?.id ?? idx}
          className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3 dark:border-slate-800">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-800 dark:text-slate-100">
              <ClipboardList size={16} className="text-emerald-600" />
              <span>
                {formatDate(visita?.dataVisita) ?? "Data não informada"}
              </span>
              {humanizeEnum(visita?.turno?.descricao) && (
                <span className="text-xs font-normal text-slate-500 dark:text-slate-400">
                  • Turno: {humanizeEnum(visita?.turno?.descricao)}
                </span>
              )}
            </div>

            {humanizeEnum(visita?.tipoVisita) && (
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                {humanizeEnum(visita?.tipoVisita)}
              </span>
            )}
          </div>

          <dl className="mt-4 grid gap-x-8 gap-y-4 sm:grid-cols-2 lg:grid-cols-3">
            <InfoField
              label="Profissional"
              value={visita?.dimensaoProfissional?.nome}
            />
            <InfoField label="CBO" value={visita?.dimensaoCbo?.nome} />
            <InfoField label="Equipe" value={visita?.dimensaoEquipe?.nome} />
            <InfoField
              label="Motivo da visita"
              value={formatList(visita?.motivoVisita)}
            />
            <InfoField
              label="Busca ativa"
              value={formatList(visita?.buscaAtiva)}
            />
            <InfoField
              label="Acompanhamento"
              value={formatList(visita?.acompanhamento)}
            />
            <InfoField
              label="Controle ambiental"
              value={formatList(visita?.controleAmbiental)}
            />
            {formatList(visita?.anotacoes) && (
              <div className="sm:col-span-2 lg:col-span-3">
                <InfoField label="Anotações" value={visita?.anotacoes} />
              </div>
            )}
          </dl>
        </div>
      ))}
    </div>
  );
}
