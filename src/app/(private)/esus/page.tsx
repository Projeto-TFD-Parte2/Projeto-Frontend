
"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";
import { useMutation } from "@tanstack/react-query";
import {
  AlertCircle,
  CheckCircle2,
  LoaderCircle,
  Search,
  UserRoundSearch,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { authConstants, clearEsusLastSearch } from "@/src/constants/auth.constants";
import { Rotas } from "@/src/constants/route.constants";
import { EsusDocumentoTamanho } from "@/src/enums";
import { EsusRequests } from "@/src/services/api/esus/esusRequests";

type CitizenRecord = Record<string, unknown>;

const fieldAliases: Array<{ label: string; keys: string[] }> = [
  { label: "Nome", keys: ["nome", "name", "nomeCompleto", "fullName"] },
  { label: "Nome social", keys: ["nomeSocial", "socialName"] },
  { label: "CPF", keys: ["cpf", "documentoCpf"] },
  {
    label: "Cartão SUS (CNS)",
    keys: ["cns", "cartaoSus", "numeroCns", "cnsNumero"],
  },
  {
    label: "Data de nascimento",
    keys: ["dataNascimento", "birthDate", "dateOfBirth"],
  },
  { label: "Sexo", keys: ["sexo", "sex", "gender"] },
  { label: "Nome da mãe", keys: ["nomeMae", "nomeDaMae", "motherName"] },
  {
    label: "Telefone",
    keys: ["telefone", "celular", "phone", "telefoneCelular", "telefoneResidencial"],
  },
  {
    label: "Endereço",
    keys: ["endereco", "logradouro", "address", "enderecoCompleto"],
  },
  {
    label: "Município",
    keys: ["municipio", "cidade", "city", "nomeMunicipio"],
  },
];

function asRecord(value: unknown): CitizenRecord | null {
  if (value && typeof value === "object" && !Array.isArray(value)) {
    return value as CitizenRecord;
  }

  return null;
}

function findCitizen(value: unknown): CitizenRecord | null {
  const record = asRecord(value);

  if (!record) return null;

  for (const key of [
    "cidadaos",
    "cidadao",
    "citizen",
    "data",
    "resultado",
    "result",
    "individual",
  ]) {
    const nested = record[key];
    const nestedRecord = asRecord(nested);

    if (nestedRecord) {
      const found = findCitizen(nestedRecord);
      if (found) return found;
    }

    if (Array.isArray(nested)) {
      if (nested.length === 0) {
        return null;
      }

      const first = asRecord(nested[0]);
      if (first) return first;
    }
  }

  return record;
}

function formatValue(value: unknown): string | null {
  if (value === null || value === undefined || value === "") {
    return null;
  }

  if (
    typeof value === "string" ||
    typeof value === "number" ||
    typeof value === "boolean"
  ) {
    return String(value);
  }

  if (Array.isArray(value)) {
    return value.map(formatValue).filter(Boolean).join(", ") || null;
  }

  const record = asRecord(value);

  if (record) {
    const preferred = ["descricao", "nome", "valor", "label", "logradouro"];

    for (const key of preferred) {
      const formatted = formatValue(record[key]);
      if (formatted) return formatted;
    }

    return Object.values(record).map(formatValue).filter(Boolean).join(", ") || null;
  }

  return null;
}

function getField(record: CitizenRecord, keys: string[]): string | null {
  const normalized = new Map(
    Object.entries(record).map(([key, value]) => [key.toLowerCase(), value]),
  );

  for (const key of keys) {
    const value = formatValue(normalized.get(key.toLowerCase()));
    if (value) return value;
  }

  return null;
}

function formatarDocumentoInput(value: string): string {
  const digits = value.replace(/\D/g, "").slice(0, EsusDocumentoTamanho.CNS);

  if (digits.length <= EsusDocumentoTamanho.CPF) {
    return digits
      .replace(/(\d{3})(\d)/, "$1.$2")
      .replace(/(\d{3})(\d)/, "$1.$2")
      .replace(/(\d{3})(\d{1,2})$/, "$1-$2");
  }

  return digits;
}

function getErrorMessage(error: unknown): string {
  if (error && typeof error === "object" && "response" in error) {
    const response = (
      error as {
        response?: {
          data?: unknown;
          status?: number;
        };
      }
    ).response;

    const data = asRecord(response?.data);
    const message = formatValue(data?.message ?? data?.error);

    if (message) return message;

    if (response?.status === 403) {
      return "Acesso restrito a administradores.";
    }

    if (response?.status === 404) {
      return "Nenhum cidadão encontrado com esse documento.";
    }

    if (response?.status === 429) {
      return "Muitas consultas em sequência. Aguarde alguns segundos e tente novamente.";
    }

    if (response?.status === 401) {
      return "Sua sessão expirou. Entre novamente no sistema.";
    }
  }

  return "Não foi possível consultar o e-SUS. Verifique a conexão com a API e tente novamente.";
}

export default function EsusSearchPage() {
  const [documento, setDocumento] = useState("");
  const [citizen, setCitizen] = useState<CitizenRecord | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [validationError, setValidationError] = useState("");

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(authConstants.ESUS_LAST_SEARCH_STORAGE_KEY);
      if (!raw) return;

      const parsed = JSON.parse(raw) as {
        documento?: unknown;
        citizen?: unknown;
      };

      const savedCitizen = asRecord(parsed.citizen);
      const hasSignedToken =
        typeof savedCitizen?.detalhesToken === "string" &&
        savedCitizen.detalhesToken.length > 0;

      if (savedCitizen && Object.keys(savedCitizen).length > 0 && hasSignedToken) {
        if (typeof parsed.documento === "string") {
          setDocumento(formatarDocumentoInput(parsed.documento));
        }
        setCitizen(savedCitizen);
        setNotFound(false);
      } else {
        clearEsusLastSearch();
      }
    } catch {
      clearEsusLastSearch();
    }
  }, []);

  const searchMutation = useMutation({
    mutationFn: ({ digits }: { documento: string; digits: string }) =>
      EsusRequests.buscarPorDocumento(digits),

    retry: false,

    onSuccess: (response, variables) => {
      const result = findCitizen(response);
      const found = Boolean(result && Object.keys(result).length > 0);

      setCitizen(found ? result : null);
      setNotFound(!found);

      if (found && result) {
        try {
          sessionStorage.setItem(
            authConstants.ESUS_LAST_SEARCH_STORAGE_KEY,
            JSON.stringify({
              documento: variables.documento,
              citizen: result,
            }),
          );
        } catch {
          // Ignora indisponibilidade de storage no navegador
        }
      } else {
        clearEsusLastSearch();
      }
    },

    onError: () => {
      setCitizen(null);
      setNotFound(false);
      clearEsusLastSearch();
    },
  });

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const digits = documento.replace(/\D/g, "");

    if (
      digits.length !== EsusDocumentoTamanho.CPF &&
      digits.length !== EsusDocumentoTamanho.CNS
    ) {
      setValidationError(
        "Informe um CPF com 11 dígitos ou um Cartão SUS (CNS) com 15 dígitos.",
      );
      return;
    }

    setValidationError("");
    setCitizen(null);
    setNotFound(false);

    searchMutation.mutate({ documento, digits });
  }

  function handleClear() {
    setDocumento("");
    setCitizen(null);
    setNotFound(false);
    setValidationError("");
    clearEsusLastSearch();
  }

  const citizenDetailsToken = citizen
    ? getField(citizen, ["detalhesToken"])
    : null;

  const displayFields = citizen
    ? fieldAliases
        .map((field) => ({
          label: field.label,
          value: getField(citizen, field.keys),
        }))
        .filter((field) => field.value)
    : [];

  return (
    <section className="mx-auto flex w-full max-w-5xl flex-col gap-7">
      <header>
        <div className="mb-2 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300">
            <UserRoundSearch size={23} />
          </div>

          <div>
            <h1 className="text-2xl sm:text-[26px] font-bold tracking-tight text-slate-950 dark:text-white">
              Buscar cidadão no e-SUS
            </h1>

            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Consulte os dados cadastrais pelo CPF ou Cartão SUS.
            </p>
          </div>
        </div>
      </header>

      <div className="rounded-2xl border border-border bg-card p-6 shadow-xs">
        <form
          onSubmit={handleSubmit}
          className="flex flex-col gap-3 sm:flex-row sm:items-end"
        >
          <div className="flex-1">
            <label
              htmlFor="documento-esus"
              className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300"
            >
              CPF ou Cartão SUS (CNS)
            </label>

            <Input
              id="documento-esus"
              value={documento}
              onChange={(event) =>
                setDocumento(formatarDocumentoInput(event.target.value))
              }
              placeholder="000.000.000-00 ou Cartão SUS (15 dígitos)"
              inputMode="numeric"
              autoComplete="off"
              maxLength={EsusDocumentoTamanho.INPUT_MAX_LENGTH}
              aria-invalid={Boolean(validationError)}
            />

            {validationError && (
              <p className="mt-2 text-sm text-red-600">
                {validationError}
              </p>
            )}
          </div>

          <Button
            type="submit"
            size="lg"
            className="h-10 bg-blue-700 text-white hover:bg-blue-600 cursor-pointer"
            disabled={searchMutation.isPending}
          >
            {searchMutation.isPending ? (
              <LoaderCircle className="mr-2 animate-spin" size={17} />
            ) : (
              <Search className="mr-2" size={17} />
            )}

            {searchMutation.isPending
              ? "Consultando..."
              : "Buscar cidadão"}
          </Button>
        </form>

        <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
          A consulta é feita pela API do sistema, com sua sessão autenticada.
          Informe apenas documentos de cidadãos que você está autorizado a consultar.
        </p>
      </div>

      {searchMutation.isError && (
        <div
          className="animate-fade-up flex items-start gap-3 rounded-xl border border-red-300 bg-red-50 p-4 text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300"
          role="alert"
        >
          <AlertCircle className="mt-0.5 shrink-0" size={19} />

          <div>
            <p className="font-semibold">Falha na consulta</p>

            <p className="mt-1 text-sm">
              {getErrorMessage(searchMutation.error)}
            </p>
          </div>
        </div>
      )}

      {notFound && !searchMutation.isError && (
        <div className="animate-fade-up rounded-2xl border border-border bg-card p-8 text-center">
          <UserRoundSearch
            className="mx-auto mb-3 text-slate-400"
            size={30}
          />

          <p className="font-semibold text-slate-800 dark:text-slate-100">
            Nenhum cidadão retornado
          </p>

          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Confira o documento informado e tente novamente.
          </p>
        </div>
      )}

      {citizen && !notFound && (
        <div className="animate-fade-up overflow-hidden rounded-2xl border border-border bg-card shadow-xs">
          <div className="flex items-center justify-between gap-3 border-b border-border bg-slate-50/80 px-6 py-5 dark:bg-slate-800/40">
            <div className="flex items-center gap-3">
              <CheckCircle2
                className="text-emerald-600 dark:text-emerald-400"
                size={22}
              />

              <div>
                <h2 className="font-semibold text-slate-800 dark:text-slate-100">
                  Cidadão localizado
                </h2>

                <p className="text-sm text-slate-500 dark:text-slate-400">
                  Dados retornados pelo e-SUS PEC
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              {citizenDetailsToken && (
                <Button
                  asChild
                  size="default"
                  title="Ver mais informações do cidadão"
                  className="bg-blue-700 text-white hover:bg-blue-600"
                >
                  <Link href={`${Rotas.Esus}/${encodeURIComponent(citizenDetailsToken)}`}>
                    <Search className="mr-2" size={17} />
                    Ver detalhes
                  </Link>
                </Button>
              )}

              <Button type="button" variant="outline" size="default" onClick={handleClear}>
                Limpar
              </Button>
            </div>
          </div>

          {displayFields.length > 0 ? (
            <dl className="grid gap-x-8 gap-y-5 p-6 sm:grid-cols-2">
              {displayFields.map((field) => (
                <div key={field.label}>
                  <dt className="text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-400">
                    {field.label}
                  </dt>

                  <dd className="mt-1 break-words text-[15px] font-semibold text-slate-950 dark:text-white">
                    {field.value}
                  </dd>
                </div>
              ))}
            </dl>
          ) : (
            <div className="p-6 text-sm text-slate-600 dark:text-slate-300">
              A API retornou um cidadão, mas os campos não correspondem
              aos nomes esperados para exibição. Verifique o formato da
              resposta do endpoint.
            </div>
          )}
        </div>
      )}
    </section>
  );
}
