import { format, parseISO } from "date-fns";
import { toZonedTime, fromZonedTime } from "date-fns-tz";
import { ptBR } from "date-fns/locale";

export const DEFAULT_TZ = process.env.NEXT_PUBLIC_DEFAULT_TIMEZONE ?? "America/Sao_Paulo";

function toDate(input: Date | string): Date {
  return typeof input === "string" ? parseISO(input) : input;
}

export function formatDateBR(input: Date | string, pattern = "dd/MM/yyyy"): string {
  const zoned = toZonedTime(toDate(input), DEFAULT_TZ);
  return format(zoned, pattern, { locale: ptBR });
}

export function formatDateTimeBR(input: Date | string): string {
  return formatDateBR(input, "dd/MM/yyyy HH:mm");
}

export function formatTimeBR(input: Date | string): string {
  return formatDateBR(input, "HH:mm");
}

/** Converte um instante "local" (do tenant) para UTC ISO antes de gravar. */
export function localToUTC(localISO: string): string {
  return fromZonedTime(localISO, DEFAULT_TZ).toISOString();
}

/** Soma minutos a uma data e retorna nova Date. */
export function addMinutes(date: Date, minutes: number): Date {
  return new Date(date.getTime() + minutes * 60_000);
}

/** Converte duração em minutos para "Xh YYmin" (ex: 90 -> "1h 30min"). */
export function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes}min`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m === 0 ? `${h}h` : `${h}h ${m.toString().padStart(2, "0")}min`;
}
