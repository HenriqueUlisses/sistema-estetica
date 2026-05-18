/**
 * Validação de placas brasileiras nos dois padrões:
 * - Antigo:   AAA1234
 * - Mercosul: AAA1A23
 */
const ANTIGO = /^[A-Z]{3}[0-9]{4}$/;
const MERCOSUL = /^[A-Z]{3}[0-9][A-Z][0-9]{2}$/;

export function normalizePlate(input: string): string {
  return input.replace(/[^a-zA-Z0-9]/g, "").toUpperCase();
}

export function isValidPlate(input: string): boolean {
  const p = normalizePlate(input);
  return ANTIGO.test(p) || MERCOSUL.test(p);
}

/** Formata como "AAA-1234" / "AAA-1A23" para exibição. */
export function formatPlate(input: string): string {
  const p = normalizePlate(input);
  if (p.length !== 7) return input;
  return `${p.slice(0, 3)}-${p.slice(3)}`;
}
