"use client";

import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Controller, useFieldArray, useFormContext } from "react-hook-form";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { LoaderCircle, Plus, Search, Trash2, Users } from "lucide-react";
import Badge from "@/src/components/ui/Badge";
import { queryKeys } from "@/src/constants/query-keys.constants";
import { EsusDocumentoTamanho } from "@/src/enums";
import { PassageiroRequests } from "@/src/services/api/passageiro/passageiroRequests";
import {
  extrairMensagemErroApi,
  formatarDocumentoCpfCns,
  isDocumentoCpfCnsValido,
  limparDocumentoCpfCns,
} from "@/src/utils/esusDocumento";
import { VeiculoType } from "@/src/types/veiculos.types";
import { CidadeType } from "@/src/types/cidade.types";
import { PassageiroType } from "@/src/types/passageiros.types";
import { TipoParticipacao } from "@/src/types/viagem.types";
import { MotoristaType } from "@/src/types/motorista.types";
import { EditViagemFormData } from "../_schemas/viagemSchema";
import { toast } from "sonner";

interface ViagemEditFieldsProps {
  veiculos: VeiculoType[];
  motoristas: MotoristaType[];
  cidades: CidadeType[];
  passageiros: PassageiroType[];
}

export default function ViagemEditFields({ veiculos, motoristas, cidades, passageiros }: ViagemEditFieldsProps) {
  const {
    register,
    control,
    watch,
    formState: { errors },
  } = useFormContext<EditViagemFormData>();

  const { fields, append, remove } = useFieldArray({
    control,
    name: "pessoas",
  });

  const queryClient = useQueryClient();

  // State for adding a new passenger to the trip via e-SUS CPF/CNS lookup
  const [documentoPassageiro, setDocumentoPassageiro] = useState<string>("");
  const [novoTipoParticipacao, setNovoTipoParticipacao] = useState<TipoParticipacao>(TipoParticipacao.Paciente);
  const [novaObservacao, setNovaObservacao] = useState<string>("");
  const [buscandoEsus, setBuscandoEsus] = useState<boolean>(false);
  const [erroBuscaEsus, setErroBuscaEsus] = useState<string | null>(null);

  const cidadeOrigemIdSelecionada = watch("cidadeOrigemId");
  const dataSaidaSelecionada = watch("dataSaida");

  const passageirosJaAdicionadosIds = new Set(fields.map((f) => f.pessoaId));

  const handleAdicionarPassageiro = async () => {
    const documentoLimpo = limparDocumentoCpfCns(documentoPassageiro);

    if (!isDocumentoCpfCnsValido(documentoLimpo)) {
      setErroBuscaEsus("Informe um CPF (11 dígitos) ou Cartão SUS (15 dígitos).");
      return;
    }

    setErroBuscaEsus(null);
    setBuscandoEsus(true);

    try {
      const pessoa = await PassageiroRequests.createByEsus(documentoLimpo);

      if (passageirosJaAdicionadosIds.has(pessoa.id)) {
        setErroBuscaEsus(`${pessoa.nome} já está vinculado(a) a esta viagem.`);
        return;
      }

      append({
        pessoaId: pessoa.id,
        tipoParticipacao: novoTipoParticipacao,
        observacao: novaObservacao.trim() ? novaObservacao.trim() : undefined,
        nome: pessoa.nome,
        cpf: pessoa.cpf,
      });

      queryClient.invalidateQueries({ queryKey: queryKeys.PASSAGEIROS });
      toast.success(`${pessoa.nome} adicionado(a) à viagem via e-SUS!`);

      setDocumentoPassageiro("");
      setNovoTipoParticipacao(TipoParticipacao.Paciente);
      setNovaObservacao("");
    } catch (error) {
      const mensagem = extrairMensagemErroApi(
        error,
        "Não foi possível localizar o paciente no e-SUS.",
      );
      setErroBuscaEsus(mensagem);
      toast.error(mensagem);
    } finally {
      setBuscandoEsus(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Dados Principais da Viagem */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Controller
          name="veiculoId"
          control={control}
          render={({ field, fieldState }) => (
            <Field>
              <FieldLabel>
                Veículo <span className="text-destructive">*</span>
              </FieldLabel>

              <Select
                value={field.value ? String(field.value) : ""}
                onValueChange={(val) => field.onChange(val ? Number(val) : undefined)}
              >
                <SelectTrigger className="w-full bg-muted/40 h-10" aria-invalid={fieldState.invalid}>
                  <SelectValue placeholder="Selecione o veículo" />
                </SelectTrigger>

                <SelectContent>
                  {veiculos
                    .filter((v) => v.ativo !== false || v.id === field.value)
                    .map((v) => (
                      <SelectItem key={v.id} value={String(v.id)}>
                        {v.nome} - {v.placa} ({v.tipo}){v.ativo === false ? " (Inativo)" : ""}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>

              <FieldError errors={[fieldState.error]} />
            </Field>
          )}
        />

        <Controller
          name="motoristaId"
          control={control}
          render={({ field, fieldState }) => (
            <Field>
              <FieldLabel>
                Motorista <span className="text-destructive">*</span>
              </FieldLabel>

              <Select
                value={field.value ? String(field.value) : ""}
                onValueChange={(val) => field.onChange(val ? Number(val) : undefined)}
              >
                <SelectTrigger className="w-full bg-muted/40 h-10" aria-invalid={fieldState.invalid}>
                  <SelectValue placeholder="Selecione o motorista" />
                </SelectTrigger>

                <SelectContent>
                  {motoristas
                    .filter((m) => m.ativo !== false || m.id === field.value)
                    .map((m) => (
                      <SelectItem key={m.id} value={String(m.id)}>
                        {m.nome} (CNH: {m.tipoHabilitacao}){m.ativo === false ? " (Inativo)" : ""}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>

              <FieldError errors={[fieldState.error]} />
            </Field>
          )}
        />

        <Controller
          name="cidadeOrigemId"
          control={control}
          render={({ field, fieldState }) => (
            <Field>
              <FieldLabel>
                Cidade de Origem <span className="text-destructive">*</span>
              </FieldLabel>

              <Select
                value={field.value ? String(field.value) : ""}
                onValueChange={(val) => field.onChange(val ? Number(val) : undefined)}
              >
                <SelectTrigger className="w-full bg-muted/40 h-10" aria-invalid={fieldState.invalid}>
                  <SelectValue placeholder="Selecione a cidade de origem" />
                </SelectTrigger>

                <SelectContent>
                  {cidades
                    .filter((c) => c.ativo !== false || c.id === field.value)
                    .map((c) => (
                      <SelectItem key={c.id} value={String(c.id)}>
                        {c.nome}/{c.uf}{c.ativo === false ? " (Inativa)" : ""}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>

              <FieldError errors={[fieldState.error]} />
            </Field>
          )}
        />

        <Controller
          name="cidadeDestinoId"
          control={control}
          render={({ field, fieldState }) => (
            <Field>
              <FieldLabel>
                Cidade de Destino <span className="text-destructive">*</span>
              </FieldLabel>

              <Select
                value={field.value ? String(field.value) : ""}
                onValueChange={(val) => field.onChange(val ? Number(val) : undefined)}
              >
                <SelectTrigger className="w-full bg-muted/40 h-10" aria-invalid={fieldState.invalid}>
                  <SelectValue placeholder="Selecione a cidade de destino" />
                </SelectTrigger>

                <SelectContent>
                  {cidades
                    .filter((c) => c.ativo !== false || c.id === field.value)
                    .map((c) => (
                      <SelectItem
                        key={c.id}
                        value={String(c.id)}
                        disabled={c.id === cidadeOrigemIdSelecionada}
                      >
                        {c.nome}/{c.uf}{c.ativo === false ? " (Inativa)" : ""}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>

              <FieldError errors={[fieldState.error]} />
            </Field>
          )}
        />

        <Field>
          <FieldLabel>
            Data e Horário de Saída <span className="text-destructive">*</span>
          </FieldLabel>

          <Input
            type="datetime-local"
            className="bg-muted/40 h-10"
            {...register("dataSaida")}
            aria-invalid={!!errors.dataSaida}
          />

          <FieldError errors={[errors.dataSaida]} />
        </Field>

        <Field>
          <FieldLabel>Data e Horário de Retorno / Entrada</FieldLabel>

          <Input
            type="datetime-local"
            min={dataSaidaSelecionada || undefined}
            className="bg-muted/40 h-10"
            {...register("dataEntrada")}
            aria-invalid={!!errors.dataEntrada}
          />

          <FieldError errors={[errors.dataEntrada]} />
        </Field>

        <div className="sm:col-span-2">
          <Field>
            <FieldLabel>Observação</FieldLabel>

            <Input
              placeholder="Observações da viagem (opcional)"
              className="bg-muted/40 h-10"
              {...register("observacao")}
              aria-invalid={!!errors.observacao}
            />

            <FieldError errors={[errors.observacao]} />
          </Field>
        </div>
      </section>

      {/* Seção de Passageiros */}
      <section className="flex flex-col gap-3 rounded-lg border dark:border-slate-800 p-4 bg-slate-50/50 dark:bg-slate-900/50">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Users className="size-4 text-blue-600 dark:text-blue-400" />
            <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-100">
              Passageiros vinculados ({fields.length})
            </h3>
          </div>
          {errors.pessoas && (
            <span className="text-xs text-destructive font-medium">
              {errors.pessoas.message || errors.pessoas.root?.message}
            </span>
          )}
        </div>

        {/* Lista de Passageiros Atuais */}
        {fields.length === 0 ? (
          <p className="text-xs text-muted-foreground py-2 text-center">
            Nenhum passageiro vinculado. Adicione ao menos um passageiro abaixo.
          </p>
        ) : (
          <div className="flex flex-col gap-2 max-h-48 overflow-y-auto pr-1">
            {fields.map((item, index) => {
              const pessoaNome =
                item.nome ||
                passageiros.find((p) => p.id === item.pessoaId)?.nome ||
                `Passageiro #${item.pessoaId}`;

              return (
                <div
                  key={item.id}
                  className="flex items-center justify-between rounded-md border dark:border-slate-800 bg-white dark:bg-slate-800/80 p-2.5 shadow-xs transition-colors"
                >
                  <div className="flex flex-col gap-0.5">
                    <span className="text-sm font-medium text-slate-900 dark:text-slate-100">{pessoaNome}</span>
                    <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <span>{item.tipoParticipacao === TipoParticipacao.Paciente ? "Paciente" : "Acompanhante"}</span>
                      {item.observacao && <span>• Obs: {item.observacao}</span>}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Badge variant={item.tipoParticipacao === TipoParticipacao.Paciente ? "info" : "default"}>
                      {item.tipoParticipacao === TipoParticipacao.Paciente ? "Paciente" : "Acompanhante"}
                    </Badge>

                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="size-8 cursor-pointer text-destructive hover:bg-destructive/10"
                      title="Remover passageiro"
                      onClick={() => remove(index)}
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Adicionar Passageiro via CPF/CNS (e-SUS) */}
        <div className="mt-2 flex flex-col gap-2 border-t dark:border-slate-800 pt-3">
          <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            Incluir passageiro pelo CPF ou Cartão SUS (busca automática no e-SUS):
          </span>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-12 sm:items-end">
            <div className="sm:col-span-5">
              <div className="relative">
                <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
                <Input
                  inputMode="numeric"
                  maxLength={EsusDocumentoTamanho.INPUT_MAX_LENGTH}
                  placeholder="CPF ou CNS (11 ou 15 dígitos)"
                  value={documentoPassageiro}
                  onChange={(e) => {
                    setDocumentoPassageiro(formatarDocumentoCpfCns(e.target.value));
                    if (erroBuscaEsus) setErroBuscaEsus(null);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      void handleAdicionarPassageiro();
                    }
                  }}
                  disabled={buscandoEsus}
                  className="bg-card h-9 pl-8 font-mono text-sm"
                />
              </div>
            </div>

            <div className="sm:col-span-3">
              <Select
                value={novoTipoParticipacao}
                onValueChange={(val) => setNovoTipoParticipacao(val as TipoParticipacao)}
                disabled={buscandoEsus}
              >
                <SelectTrigger className="w-full bg-card h-9 text-sm">
                  <SelectValue placeholder="Tipo" />
                </SelectTrigger>

                <SelectContent>
                  <SelectItem value={TipoParticipacao.Paciente} className="text-xs">
                    Paciente
                  </SelectItem>
                  <SelectItem value={TipoParticipacao.Acompanhante} className="text-xs">
                    Acompanhante
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="sm:col-span-3">
              <Input
                placeholder="Obs. (opcional)"
                value={novaObservacao}
                onChange={(e) => setNovaObservacao(e.target.value)}
                disabled={buscandoEsus}
                className="bg-card h-9 text-sm"
              />
            </div>

            <div className="sm:col-span-1">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="w-full h-9 cursor-pointer bg-blue-600 text-white hover:bg-blue-500 hover:text-white"
                disabled={buscandoEsus || !isDocumentoCpfCnsValido(documentoPassageiro)}
                onClick={() => void handleAdicionarPassageiro()}
                title="Buscar no e-SUS e adicionar à viagem"
              >
                {buscandoEsus ? <LoaderCircle className="size-4 animate-spin" /> : <Plus className="size-4" />}
              </Button>
            </div>
          </div>

          {erroBuscaEsus && (
            <p className="text-xs font-medium text-destructive">{erroBuscaEsus}</p>
          )}
        </div>
      </section>
    </div>
  );
}
