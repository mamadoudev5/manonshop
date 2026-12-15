/**
 * Informations affichées sur les pages Contact et légales.
 * Remplissez ce que vous avez : tout champ laissé vide ("") n'est pas affiché.
 */
export const SITE_INFO = {
  name: "ManonShop",
  /** Nom de la personne ou de la société qui exploite le site. */
  owner: "",
  /** Numéro d'immatriculation (RCCM, NIF…), si vous en avez un. */
  registration: "",
  address: "",
  email: "",
  /** Téléphone affiché, ex. "+223 70 00 00 00". */
  phone: "",
  /** Numéro WhatsApp, chiffres seulement avec l'indicatif, ex. "22370000000". */
  whatsapp: "",
  hours: "",
  /** Nombre de jours pour signaler un produit défectueux ou non conforme. null = non précisé. */
  returnDays: null as number | null,
};
