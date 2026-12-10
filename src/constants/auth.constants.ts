export function parseBooleanEnv(value?: string | null): boolean {
  if (!value) return false;
  const normalized = value
    .trim()
    .replace(/^["']|["']$/g, "")
    .toLowerCase();

  return (
    normalized === "true" ||
    normalized === "1" ||
    normalized === "yes" ||
    normalized === "on"
  );
}

export const authConstants = {
  NAME_TOKEN_IN_STORAGE: "token",
  BASE_URL: process.env.NEXT_PUBLIC_API_URL,
  ESUS_LAST_SEARCH_STORAGE_KEY: "tfd:esus:last-search",
  ENABLE_COLD_START_ALERT: parseBooleanEnv(
    process.env.NEXT_PUBLIC_ENABLE_COLD_START_ALERT,
  ),
} as const;

export function clearEsusLastSearch() {
  if (typeof window === "undefined") return;

  try {
    sessionStorage.removeItem(authConstants.ESUS_LAST_SEARCH_STORAGE_KEY);
  } catch {
    // Ignora indisponibilidade de storage no navegador
  }
}
