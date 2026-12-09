export enum ColdStartStorageKey {
  LAST_WARM_AT = "tfd:api:last-warm-at",
}

export enum ColdStartStatus {
  IDLE = "idle",
  STARTING = "starting",
  READY = "ready",
}

export const COLD_START_CONFIG = {
  /** Tempo de espera antes de considerar que a API está em cold start (evita falso alerta em respostas rápidas) */
  DETECTION_DELAY_MS: 2500,
  /** Janela em que a API é considerada aquecida desde a última resposta válida (Render hiberna após ~15 min) */
  WARM_WINDOW_MS: 12 * 60 * 1000,
  /** Tempo que o feedback de "Aplicação pronta!" permanece visível antes de fechar */
  READY_BANNER_DURATION_MS: 1400,
  /** Intervalo de atualização do contador de segundos decorridos */
  TICK_INTERVAL_MS: 1000,
  /** Timeout dedicado para o ping inicial de aquecimento */
  HEALTH_PING_TIMEOUT_MS: 65000,
  /** Rota pública de healthcheck da API */
  HEALTH_ENDPOINT: "/health",
} as const;

export enum ColdStartMessage {
  STARTING_TITLE = "Inicializando aplicação...",
  STARTING_DESCRIPTION = "O servidor estava em repouso. Isso pode demorar alguns segundos.",
  READY_TITLE = "Aplicação pronta!",
  READY_DESCRIPTION = "Conexão estabelecida com o servidor.",
}
