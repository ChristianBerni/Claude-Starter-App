/**
 * Erlaubt nur relative Pfade innerhalb der App als Rücksprungziel.
 * Verhindert Weiterleitungen auf fremde Seiten (z. B. "//evil.com" oder "https://…").
 */
export function safeRedirectPath(value: unknown, fallback = "/weg"): string {
  if (typeof value !== "string") return fallback;
  if (!value.startsWith("/") || value.startsWith("//") || value.startsWith("/\\")) return fallback;
  return value;
}
