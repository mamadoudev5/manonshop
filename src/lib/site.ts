/**
 * Adresse officielle du site. manonshop.com redirige vers www.manonshop.com :
 * on garde donc la version www partout (sitemap, robots, balises).
 * Définie par la variable SITE_URL sur Vercel.
 */
export const SITE_URL = (process.env.SITE_URL ?? "https://www.manonshop.com").replace(/\/$/, "");