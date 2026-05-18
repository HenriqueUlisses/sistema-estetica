/**
 * Geração de slots disponíveis para agendamento dado:
 *  - Horário de funcionamento (abre/fecha) do dia
 *  - Duração do serviço (minutos)
 *  - Granularidade (padrão: 15min)
 *  - Lista de agendamentos já existentes para o box/funcionário
 *
 * Retorna lista de slots [inicio, fim) que cabem dentro do expediente
 * SEM sobrepor compromissos existentes.
 */

import { findConflict, type AgendamentoLike } from "./overlap";

export interface SlotInput {
  /** Data de referência no fuso local (YYYY-MM-DD). */
  dia: Date;
  /** Hora de abertura, formato "HH:mm". */
  abre: string;
  /** Hora de fechamento, formato "HH:mm". */
  fecha: string;
  duracaoMinutos: number;
  granularidadeMinutos?: number;
  boxId: string | null;
  funcionarioId: string | null;
  existentes: AgendamentoLike[];
}

export interface Slot {
  inicio: Date;
  fim: Date;
}

function setTime(base: Date, hhmm: string): Date {
  const [hStr, mStr] = hhmm.split(":");
  const h = Number(hStr);
  const m = Number(mStr);
  const d = new Date(base);
  d.setHours(h, m, 0, 0);
  return d;
}

export function gerarSlotsDisponiveis(input: SlotInput): Slot[] {
  const {
    dia,
    abre,
    fecha,
    duracaoMinutos,
    granularidadeMinutos = 15,
    boxId,
    funcionarioId,
    existentes,
  } = input;

  if (duracaoMinutos <= 0 || granularidadeMinutos <= 0) return [];

  const expedienteInicio = setTime(dia, abre);
  const expedienteFim = setTime(dia, fecha);

  const slots: Slot[] = [];
  const stepMs = granularidadeMinutos * 60_000;
  const durMs = duracaoMinutos * 60_000;

  for (let t = expedienteInicio.getTime(); t + durMs <= expedienteFim.getTime(); t += stepMs) {
    const candidato = {
      inicio: new Date(t),
      fim: new Date(t + durMs),
      box_id: boxId,
      funcionario_id: funcionarioId,
    };
    const res = findConflict({ candidato, existentes });
    if (!res.conflict) slots.push({ inicio: candidato.inicio, fim: candidato.fim });
  }

  return slots;
}
