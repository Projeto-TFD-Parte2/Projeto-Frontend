"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { CheckCircle2, LoaderCircle } from "lucide-react";

import { authConstants } from "@/src/constants/auth.constants";
import {
  COLD_START_CONFIG,
  ColdStartMessage,
  ColdStartStatus,
} from "@/src/enums";
import {
  getColdStartServerSnapshot,
  getColdStartSnapshot,
  subscribeColdStart,
  triggerInitialWarmupPing,
} from "@/src/services/api/coldStartMonitor";
import { providerPubic } from "@/src/services/api/provider";

export default function ColdStartAlert() {
  const { status, startedAt } = useSyncExternalStore(
    subscribeColdStart,
    getColdStartSnapshot,
    getColdStartServerSnapshot,
  );

  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  useEffect(() => {
    if (!authConstants.ENABLE_COLD_START_ALERT) return;
    triggerInitialWarmupPing(providerPubic);
  }, []);

  useEffect(() => {
    if (status !== ColdStartStatus.STARTING || !startedAt) {
      setElapsedSeconds(0);
      return;
    }

    const updateElapsed = () => {
      setElapsedSeconds(
        Math.max(1, Math.floor((Date.now() - startedAt) / 1000)),
      );
    };

    updateElapsed();
    const interval = setInterval(
      updateElapsed,
      COLD_START_CONFIG.TICK_INTERVAL_MS,
    );

    return () => clearInterval(interval);
  }, [status, startedAt]);

  if (
    !authConstants.ENABLE_COLD_START_ALERT ||
    status === ColdStartStatus.IDLE
  ) {
    return null;
  }

  const isReady = status === ColdStartStatus.READY;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed right-4 bottom-4 left-4 z-[60] sm:left-auto sm:w-96 animate-fade-up"
    >
      <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-xl">
        <div className="flex items-start gap-3.5 p-4">
          <div
            className={`mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-xl ${
              isReady
                ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"
                : "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300"
            }`}
          >
            {isReady ? (
              <CheckCircle2 size={20} />
            ) : (
              <LoaderCircle size={20} className="animate-spin" />
            )}
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm font-bold text-slate-950 dark:text-white">
                {isReady
                  ? ColdStartMessage.READY_TITLE
                  : ColdStartMessage.STARTING_TITLE}
              </p>

              {!isReady && elapsedSeconds > 0 && (
                <span className="shrink-0 rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold tabular-nums text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                  {elapsedSeconds}s
                </span>
              )}
            </div>

            <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              {isReady
                ? ColdStartMessage.READY_DESCRIPTION
                : ColdStartMessage.STARTING_DESCRIPTION}
            </p>
          </div>
        </div>

        {!isReady && (
          <div className="h-1 w-full overflow-hidden bg-blue-100 dark:bg-blue-950/70">
            <div className="h-full w-2/5 rounded-full bg-blue-600 dark:bg-blue-400 animate-progress-indeterminate" />
          </div>
        )}
      </div>
    </div>
  );
}
