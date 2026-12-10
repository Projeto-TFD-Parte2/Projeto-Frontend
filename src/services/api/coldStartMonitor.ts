import { authConstants } from "@/src/constants/auth.constants";
import {
  COLD_START_CONFIG,
  ColdStartRoutePattern,
  ColdStartStatus,
} from "@/src/enums";
import type {
  AxiosError,
  AxiosInstance,
  InternalAxiosRequestConfig,
} from "axios";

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

let runtimeEnabled = authConstants.ENABLE_COLD_START_ALERT;
let nextRequestId = 1;
let lastWarmAtMemory: number | null = null;
let firstPendingStartedAt: number | null = null;
let detectionTimer: ReturnType<typeof setTimeout> | null = null;
let readyTimer: ReturnType<typeof setTimeout> | null = null;
let initialPingTriggered = false;

export function setColdStartAlertEnabled(enabled: boolean) {
  runtimeEnabled = enabled || authConstants.ENABLE_COLD_START_ALERT;
}

export function isColdStartAlertEnabled(): boolean {
  return runtimeEnabled || authConstants.ENABLE_COLD_START_ALERT;
}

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

export function isApiConfirmedWarm(): boolean {
  if (!lastWarmAtMemory) return false;

  return Date.now() - lastWarmAtMemory < COLD_START_CONFIG.WARM_WINDOW_MS;
}

function shouldTrackRequest(url?: string): boolean {
  const normalizedUrl = (url ?? "").toLowerCase();

  // Rotas de autenticação e healthcheck nunca devem demorar >1.8s com servidor e banco aquecidos
  if (
    normalizedUrl.includes(ColdStartRoutePattern.AUTH) ||
    normalizedUrl.includes(ColdStartRoutePattern.HEALTH)
  ) {
    return true;
  }

  // Consulta externa ao e-SUS pode demorar mesmo com a API aquecida: só monitora se a API estiver fria
  if (normalizedUrl.includes(ColdStartRoutePattern.ESUS)) {
    return !isApiConfirmedWarm();
  }

  return !isApiConfirmedWarm();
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
  lastWarmAtMemory = Date.now();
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

function handleTrackedRequestEnd(
  reqId: number | undefined,
  isServerAwake: boolean,
) {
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
    if (typeof window === "undefined" || !isColdStartAlertEnabled()) {
      return config;
    }

    if (!shouldTrackRequest(config.url)) {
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
        if (pendingColdRequests.size > 0) {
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
      if (isColdStartAlertEnabled()) {
        const reqId = (response.config as TrackedRequestConfig)
          ?.__coldStartReqId;
        handleTrackedRequestEnd(reqId, true);
      }
      return response;
    },
    (error: AxiosError) => {
      if (isColdStartAlertEnabled()) {
        const config = error.config as TrackedRequestConfig | undefined;
        const reqId = config?.__coldStartReqId;
        const url = (config?.url ?? "").toLowerCase();
        const status = error.response?.status ?? error.status;

        const isHealthRequest = url.includes(ColdStartRoutePattern.HEALTH);
        const isServerAwake = isHealthRequest
          ? typeof status === "number" && status >= 200 && status < 300
          : typeof status === "number" &&
            status >= 200 &&
            status < 500 &&
            status !== 408;

        handleTrackedRequestEnd(reqId, isServerAwake);
      }
      return Promise.reject(error);
    },
  );
}

export function triggerInitialWarmupPing(publicInstance: AxiosInstance) {
  if (
    typeof window === "undefined" ||
    !isColdStartAlertEnabled() ||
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
      // Silencioso: falhas de rede/503 durante o boot são tratadas pelo interceptor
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
