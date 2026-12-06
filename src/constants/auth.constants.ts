export const authConstants = {
  NAME_TOKEN_IN_STORAGE: "token",
  BASE_URL: process.env.NEXT_PUBLIC_API_URL,
  ESUS_LAST_SEARCH_STORAGE_KEY: "tfd:esus:last-search",
} as const;

export function clearEsusLastSearch() {
  if (typeof window === "undefined") return;

  try {
    sessionStorage.removeItem(authConstants.ESUS_LAST_SEARCH_STORAGE_KEY);
  } catch {
    // Ignora indisponibilidade de storage no navegador
  }
}
