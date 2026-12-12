/**
 * Envoi d'e-mails via Resend (https://resend.com).
 * Actif seulement si RESEND_API_KEY est défini.
 */
export function isEmailConfigured(): boolean {
  return Boolean(process.env.RESEND_API_KEY);
}

type EmailInput = { to: string; subject: string; text: string };

export async function sendEmail({ to, subject, text }: EmailInput): Promise<boolean> {
  const key = process.env.RESEND_API_KEY;
  if (!key) return false;

  const from = process.env.EMAIL_FROM ?? "ManonShop <onboarding@resend.dev>";
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from, to, subject, text }),
  });

  if (!response.ok) {
    console.error("Échec d'envoi d'e-mail", response.status);
    return false;
  }
  return true;
}