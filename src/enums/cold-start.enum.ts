export enum ColdStartStatus {
  IDLE = "idle",
  STARTING = "starting",
  READY = "ready",
}

export const COLD_START_CONFIG = {
  /** Tempo de espera antes de exibir o aviso de cold start (evita piscar quando o servidor já está acordado) */
  DETECTION_DELAY_MS: 1800,
  /** Janela em que API + Neon DB são considerados aquecidos (Neon hiberna após ~5 min de inatividade) */
  WARM_WINDOW_MS: 4 * 60 * 1000,
  /** Tempo que o feedback de "Aplicação pronta!" permanece visível antes de fechar */
  READY_BANNER_DURATION_MS: 1600,
  /** Intervalo de atualização do contador de segundos decorridos */
  TICK_INTERVAL_MS: 1000,
  /** Timeout dedicado para o ping inicial de aquecimento */
  HEALTH_PING_TIMEOUT_MS: 65000,
  /** Rota pública de healthcheck da API */
  HEALTH_ENDPOINT: "/health",
} as const;

export enum ColdStartRoutePattern {
  AUTH = "auth/",
  HEALTH = "/health",
  ESUS = "/esus",
}

export enum ColdStartMessage {
  STARTING_TITLE = "Inicializando aplicação...",
  STARTING_DESCRIPTION = "O servidor estava em repouso. Isso pode demorar alguns segundos.",
  LOGIN_INLINE_HINT = "Inicializando aplicação... isso pode demorar alguns segundos no primeiro acesso.",
  READY_TITLE = "Aplicação pronta!",
  READY_DESCRIPTION = "Conexão estabelecida com o servidor.",
}
