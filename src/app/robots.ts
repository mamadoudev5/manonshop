import type { MetadataRoute } from "next";

const base = (process.env.SITE_URL ?? "https://manonshop.com").replace(/\/$/, "");

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin", "/compte", "/api", "/panier", "/commande", "/connexion", "/inscription", "/mot-de-passe-oublie", "/favoris"],
      },
    ],
    sitemap: `${base}/sitemap.xml`,
  };
}