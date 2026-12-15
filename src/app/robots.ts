import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

const base = SITE_URL;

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