const BRL = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

export function formatCurrency(value: number | string | null | undefined): string {
  if (value === null || value === undefined || value === "") return BRL.format(0);
  const n = typeof value === "string" ? Number(value) : value;
  return BRL.format(Number.isFinite(n) ? n : 0);
}

/** Aceita string em formato "1.234,56" ou "1234.56" e retorna number. */
export function parseCurrency(input: string): number {
  const normalized = input
    .replace(/[^\d,.-]/g, "")
    .replace(/\.(?=\d{3}(\D|$))/g, "")
    .replace(",", ".");
  const n = Number(normalized);
  return Number.isFinite(n) ? n : 0;
}
