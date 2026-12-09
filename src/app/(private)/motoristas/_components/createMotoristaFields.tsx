"use client";

import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import MotoristaBaseFields from "./motoristaBaseFields";
import { CreateMotoristaFormData } from "../_schemas/motoristaSchema";
import { useFormContext } from "react-hook-form";
import InputPassword from "@/src/components/ui/InputPassword";

export default function CreateMotoristaFields() {
  const {
    register,
    formState: { errors },
  } = useFormContext<CreateMotoristaFormData>();

  return (
    <section className="flex flex-col gap-5">
      <div className="flex gap-5">
        <MotoristaBaseFields />
      </div>

      <div className="flex flex-col gap-3">
        <div>
          <h2 className="text-sm font-bold text-slate-900 dark:text-white">Dados de usuário</h2>
          <p className="text-xs text-slate-600 dark:text-slate-400">Os dados abaixo poderão ser editados na tela de usuários</p>
        </div>

        <Separator />
      </div>

      <div className="flex flex-1 gap-5">
        <Field>
          <FieldLabel>
            Nome <span className="text-destructive">*</span>
          </FieldLabel>

          <Input
            required
            autoComplete="name"
            className="bg-muted/40 h-10"
            placeholder="Preencha aqui"
            {...register("nome")}
          />

          <FieldError errors={[errors.nome]} />
        </Field>

        <Field>
          <FieldLabel>
            Email <span className="text-destructive">*</span>
          </FieldLabel>

          <Input
            required
            type="email"
            autoComplete="email"
            className="bg-muted/40 h-10"
            placeholder="Preencha aqui"
            {...register("email")}
          />

          <FieldError errors={[errors.email]} />
        </Field>

        <Field>
          <FieldLabel>
            Senha <span className="text-destructive">*</span>
          </FieldLabel>

          <InputPassword
            required
            autoComplete="new-password"
            className="bg-muted/40 h-10"
            placeholder="Preencha aqui"
            {...register("password")}
          />

          <FieldError errors={[errors.password]} />
        </Field>
      </div>
    </section>
  );
}
