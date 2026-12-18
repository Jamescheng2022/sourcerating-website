// The second way to reach the studio, beside email (which stays the main route): the owner's
// WhatsApp business number. NEXT_PUBLIC_STUDIO_WHATSAPP (international format) overrides it at build time.
const NUMBER = process.env.NEXT_PUBLIC_STUDIO_WHATSAPP || "+66 90 292 1749";

export const STUDIO_WHATSAPP = NUMBER.replace(/\D/g, "");

export const WHATSAPP_LABEL = `WhatsApp ${NUMBER}`;

export function whatsappHref(number: string): string {
  return `https://wa.me/${number.replace(/\D/g, "")}`;
}
