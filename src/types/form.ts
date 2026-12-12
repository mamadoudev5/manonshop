/** État renvoyé par les actions de formulaire (useActionState). */
export type FormState =
  | {
      error?: string;
      success?: string;
      fieldErrors?: Record<string, string[] | undefined>;
      /** Valeurs à remettre dans les champs après une erreur (jamais les mots de passe). */
      values?: Record<string, string>;
    }
  | undefined;