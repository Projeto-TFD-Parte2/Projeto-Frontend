"use client";

import { Controller, useFormContext } from "react-hook-form";
import { Info, Search } from "lucide-react";

import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { EsusDocumentoTamanho } from "@/src/enums";
import { formatarDocumentoCpfCns } from "@/src/utils/esusDocumento";
import { IncluirPassageiroEsusFormData } from "../_schemas/passageiroSchema";

export default function PassageiroEsusField() {
  const {
    control,
    formState: { errors },
  } = useFormContext<IncluirPassageiroEsusFormData>();

  return (
    <div className="flex flex-col gap-4">
      <Controller
        name="documento"
        control={control}
        render={({ field }) => (
          <Field>
            <FieldLabel>
              CPF ou Cartão SUS (CNS) <span className="text-destructive">*</span>
            </FieldLabel>

            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                autoFocus
                inputMode="numeric"
                maxLength={EsusDocumentoTamanho.INPUT_MAX_LENGTH}
                className="bg-muted/40 h-11 pl-9 font-mono"
                placeholder="000.000.000-00 ou 15 dígitos do CNS"
                value={field.value ?? ""}
                onChange={(e) => field.onChange(formatarDocumentoCpfCns(e.target.value))}
                onBlur={field.onBlur}
                ref={field.ref}
                aria-invalid={!!errors.documento}
              />
            </div>

            <FieldError errors={[errors.documento]} />
          </Field>
        )}
      />

      <div className="flex items-start gap-2.5 rounded-xl border border-blue-200 bg-blue-50/70 px-3.5 py-3 text-xs text-blue-900 dark:border-blue-900/70 dark:bg-blue-950/35 dark:text-blue-200">
        <Info className="mt-0.5 size-4 shrink-0 text-blue-600 dark:text-blue-400" />
        <p>
          Ao salvar, o sistema consultará o <strong>e-SUS</strong> pelo CPF ou CNS informado e preencherá
          automaticamente o nome, documento, data de nascimento, telefone, endereço e município do paciente.
        </p>
      </div>
    </div>
  );
}
