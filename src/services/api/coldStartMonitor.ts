import { authConstants } from "@/src/constants/auth.constants";
import {
  COLD_START_CONFIG,
  ColdStartStatus,
  ColdStartStorageKey,
} from "@/src/enums";
import type { AxiosError, AxiosInstance, InternalAxiosRequestConfig } from "axios";

export type ColdStartSnapshot = {
  status: ColdStartStatus;
  startedAt: number | null;
};

type TrackedRequestConfig = InternalAxiosRequestConfig & {
  __coldStartReqId?: number;
};

let snapshot: ColdStartSnapshot = {
  status: ColdStartStatus.IDLE,
  startedAt: null,
};

const listeners = new Set<() => void>();
const pendingColdRequests = new Set<number>();

let nextRequestId = 1;
let lastWarmAtMemory: number | null = null;
let storageHydrated = false;
let firstPendingStartedAt: number | null = null;
let detectionTimer: ReturnType<typeof setTimeout> | null = null;
let readyTimer: ReturnType<typeof setTimeout> | null = null;
let initialPingTriggered = false;

function emitChange() {
  listeners.forEach((listener) => listener());
}

function setSnapshot(next: ColdStartSnapshot) {
  if (
    snapshot.status === next.status &&
    snapshot.startedAt === next.startedAt
  ) {
    return;
  }

  snapshot = next;
  emitChange();
}

function getLastWarmAt(): number | null {
  if (typeof window === "undefined") return null;

  if (!storageHydrated) {
    storageHydrated = true;
    try {
      const raw = sessionStorage.getItem(ColdStartStorageKey.LAST_WARM_AT);
      const parsed = raw ? Number(raw) : NaN;
      if (Number.isFinite(parsed) && parsed > 0) {
        lastWarmAtMemory = parsed;
      }
    } catch {
      // Ignora indisponibilidade de sessionStorage
    }
  }

  return lastWarmAtMemory;
}

export function isApiConfirmedWarm(): boolean {
  const lastWarmAt = getLastWarmAt();
  if (!lastWarmAt) return false;

  return Date.now() - lastWarmAt < COLD_START_CONFIG.WARM_WINDOW_MS;
}

function clearTimers() {
  if (detectionTimer) {
    clearTimeout(detectionTimer);
    detectionTimer = null;
  }
  if (readyTimer) {
    clearTimeout(readyTimer);
    readyTimer = null;
  }
}

function markApiWarm() {
  const now = Date.now();
  lastWarmAtMemory = now;
  storageHydrated = true;

  if (typeof window !== "undefined") {
    try {
      sessionStorage.setItem(ColdStartStorageKey.LAST_WARM_AT, String(now));
    } catch {
      // Ignora indisponibilidade de sessionStorage
    }
  }

  pendingColdRequests.clear();
  firstPendingStartedAt = null;

  if (detectionTimer) {
    clearTimeout(detectionTimer);
    detectionTimer = null;
  }

  if (snapshot.status === ColdStartStatus.STARTING) {
    setSnapshot({ status: ColdStartStatus.READY, startedAt: null });

    if (readyTimer) clearTimeout(readyTimer);
    readyTimer = setTimeout(() => {
      readyTimer = null;
      setSnapshot({ status: ColdStartStatus.IDLE, startedAt: null });
    }, COLD_START_CONFIG.READY_BANNER_DURATION_MS);
  }
}

function handleTrackedRequestEnd(reqId: number | undefined, isServerAwake: boolean) {
  if (isServerAwake) {
    markApiWarm();
    return;
  }

  if (reqId !== undefined) {
    pendingColdRequests.delete(reqId);
  }

  if (pendingColdRequests.size === 0) {
    clearTimers();
    firstPendingStartedAt = null;
    if (snapshot.status === ColdStartStatus.STARTING) {
      setSnapshot({ status: ColdStartStatus.IDLE, startedAt: null });
    }
  }
}

export function attachColdStartInterceptors(instance: AxiosInstance) {
  instance.interceptors.request.use((config: TrackedRequestConfig) => {
    if (
      typeof window === "undefined" ||
      !authConstants.ENABLE_COLD_START_ALERT
    ) {
      return config;
    }

    if (isApiConfirmedWarm()) {
      return config;
    }

    const reqId = nextRequestId++;
    config.__coldStartReqId = reqId;
    pendingColdRequests.add(reqId);

    if (!firstPendingStartedAt) {
      firstPendingStartedAt = Date.now();
    }

    if (!detectionTimer && snapshot.status !== ColdStartStatus.STARTING) {
      detectionTimer = setTimeout(() => {
        detectionTimer = null;
        if (pendingColdRequests.size > 0 && !isApiConfirmedWarm()) {
          setSnapshot({
            status: ColdStartStatus.STARTING,
            startedAt: firstPendingStartedAt ?? Date.now(),
          });
        }
      }, COLD_START_CONFIG.DETECTION_DELAY_MS);
    }

    return config;
  });

  instance.interceptors.response.use(
    (response) => {
      if (authConstants.ENABLE_COLD_START_ALERT) {
        const reqId = (response.config as TrackedRequestConfig)?.__coldStartReqId;
        handleTrackedRequestEnd(reqId, true);
      }
      return response;
    },
    (error: AxiosError) => {
      if (authConstants.ENABLE_COLD_START_ALERT) {
        const reqId = (error.config as TrackedRequestConfig | undefined)
          ?.__coldStartReqId;
        const status = error.response?.status ?? error.status;
        // Qualquer resposta HTTP < 500 (ex: 400, 401, 404) confirma que o container NestJS já acordou
        const isServerAwake =
          typeof status === "number" && status >= 200 && status < 500;
        handleTrackedRequestEnd(reqId, isServerAwake);
      }
      return Promise.reject(error);
    },
  );
}

export function triggerInitialWarmupPing(publicInstance: AxiosInstance) {
  if (
    typeof window === "undefined" ||
    !authConstants.ENABLE_COLD_START_ALERT ||
    initialPingTriggered
  ) {
    return;
  }

  initialPingTriggered = true;

  if (isApiConfirmedWarm() || pendingColdRequests.size > 0) {
    return;
  }

  void publicInstance
    .get(COLD_START_CONFIG.HEALTH_ENDPOINT, {
      timeout: COLD_START_CONFIG.HEALTH_PING_TIMEOUT_MS,
    })
    .catch(() => {
      // Silencioso: falhas de rede/503 são tratadas pelo interceptor
    });
}

export function subscribeColdStart(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getColdStartSnapshot(): ColdStartSnapshot {
  return snapshot;
}

const SERVER_SNAPSHOT: ColdStartSnapshot = {
  status: ColdStartStatus.IDLE,
  startedAt: null,
};

export function getColdStartServerSnapshot(): ColdStartSnapshot {
  return SERVER_SNAPSHOT;
}
