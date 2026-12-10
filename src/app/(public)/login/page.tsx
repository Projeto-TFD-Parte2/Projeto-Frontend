"use client";

import { useSyncExternalStore } from "react";
import { Field, FieldLabel } from "@/components/ui/field";
import useLogin from "./useLogin";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import InputPassword from "@/src/components/ui/InputPassword";
import { ColdStartMessage, ColdStartStatus } from "@/src/enums";
import {
  getColdStartServerSnapshot,
  getColdStartSnapshot,
  isColdStartAlertEnabled,
  subscribeColdStart,
} from "@/src/services/api/coldStartMonitor";
import { Bus, LoaderCircle, Server } from "lucide-react";

export default function Login() {
  const { form, onSubmit, loginMutation } = useLogin();
  const coldStart = useSyncExternalStore(
    subscribeColdStart,
    getColdStartSnapshot,
    getColdStartServerSnapshot,
  );

  const showColdStartHint =
    isColdStartAlertEnabled() &&
    loginMutation.isPending &&
    coldStart.status === ColdStartStatus.STARTING;

  return (
    <div className="min-h-screen flex flex-col bg-slate-100 dark:bg-slate-950 transition-colors">
      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md animate-fade-up">
          <div className="bg-card rounded-2xl p-8 sm:p-10 shadow-lg border border-border">
            <div className="flex flex-col items-center text-center mb-8">
              <div className="flex size-14 items-center justify-center rounded-2xl bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300 mb-4">
                <Bus size={28} />
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-950 dark:text-white">
                TFD Admin
              </h1>
              <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
                Entre com suas credenciais para acessar o painel
              </p>
            </div>

            <form className="space-y-5" onSubmit={form.handleSubmit(onSubmit)}>
              <Field>
                <FieldLabel className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                  E-mail <span className="text-destructive">*</span>
                </FieldLabel>

                <Input
                  required
                  type="email"
                  autoComplete="email"
                  className="h-11 px-3.5 text-sm"
                  placeholder="seu@email.com"
                  {...form.register("email")}
                />
              </Field>

              <Field>
                <FieldLabel className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                  Senha <span className="text-destructive">*</span>
                </FieldLabel>

                <InputPassword
                  required
                  autoComplete="current-password"
                  className="h-11 px-3.5 text-sm"
                  placeholder="Digite sua senha"
                  {...form.register("password")}
                />
              </Field>

              <Button
                type="submit"
                size="lg"
                className="w-full h-11 rounded-xl bg-blue-700 text-white font-semibold hover:bg-blue-600 cursor-pointer"
                disabled={loginMutation.isPending}
              >
                {loginMutation.isPending ? (
                  <>
                    <LoaderCircle className="mr-2 size-4 animate-spin" />
                    Entrando...
                  </>
                ) : (
                  "Entrar"
                )}
              </Button>

              {showColdStartHint && (
                <div
                  role="status"
                  className="animate-fade-up flex items-start gap-2.5 rounded-xl border border-blue-300 bg-blue-50/90 px-3.5 py-3 text-xs font-medium text-blue-900 dark:border-blue-800/80 dark:bg-blue-950/50 dark:text-blue-200"
                >
                  <Server className="mt-0.5 size-4 shrink-0 text-blue-700 dark:text-blue-300" />
                  <span>{ColdStartMessage.LOGIN_INLINE_HINT}</span>
                </div>
              )}
            </form>
          </div>
        </div>
      </main>
    </div>
  );
}
