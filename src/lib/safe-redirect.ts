/** N'autorise que des chemins internes (évite les redirections vers un site externe). */
export function safeRedirect(value: unknown, fallback = "/compte"): string {
  if (typeof value !== "string") return fallback;
  if (!value.startsWith("/") || value.startsWith("//") || value.includes("\\")) return fallback;
  return value;
}