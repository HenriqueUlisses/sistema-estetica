/** Remove tudo que não for dígito. */
function digits(s: string): string {
  return s.replace(/\D/g, "");
}

/** Formata telefone BR — aceita 10 ou 11 dígitos. */
export function formatPhone(phone: string | null | undefined): string {
  if (!phone) return "";
  const d = digits(phone);
  if (d.length === 11) return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
  if (d.length === 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return phone;
}

/** Retorna telefone no formato E.164 (ex: 5511999998888) ou null se inválido. */
export function toE164BR(phone: string | null | undefined): string | null {
  if (!phone) return null;
  const cc = process.env.NEXT_PUBLIC_WHATSAPP_COUNTRY_CODE ?? "55";
  const d = digits(phone);
  if (d.length < 10 || d.length > 11) return null;
  return `${cc}${d}`;
}
