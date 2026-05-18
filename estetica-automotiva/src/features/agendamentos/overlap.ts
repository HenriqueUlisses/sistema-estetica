/**
 * Lógica pura de detecção de sobreposição (overlap) de agendamentos.
 *
 * Embora o banco já garanta isso via `EXCLUDE USING GIST`, validamos aqui
 * ANTES do INSERT para retornar mensagens amigáveis ao usuário, evitar
 * roundtrip extra e permitir testes unitários determinísticos.
 *
 * Convenção de intervalo: [inicio, fim)  — meia-aberto à direita.
 * Assim, um agendamento que termina exatamente quando o próximo começa
 * NÃO é considerado conflito (regra solicitada: "horário de término do
 * serviço anterior <= horário de início do próximo").
 */

export interface Periodo {
  inicio: Date;
  fim: Date;
}

export interface AgendamentoLike extends Periodo {
  id: string;
  box_id: string | null;
  funcionario_id: string | null;
  status: string;
}

/** Status que NÃO bloqueiam o slot. */
const STATUS_IGNORADOS = new Set(["cancelado", "no_show"]);

/** Retorna true se os dois intervalos meia-abertos [a) e [b) se sobrepõem. */
export function intervalsOverlap(a: Periodo, b: Periodo): boolean {
  return a.inicio < b.fim && b.inicio < a.fim;
}

export interface ConflictCheckInput {
  candidato: Periodo & { box_id: string | null; funcionario_id: string | null };
  existentes: AgendamentoLike[];
  /** Se informado, ignora o próprio agendamento no caso de edição. */
  ignoreId?: string;
}

export interface ConflictResult {
  conflict: false;
}

export interface ConflictFound {
  conflict: true;
  with: AgendamentoLike;
  reason: "box" | "funcionario";
}

export function findConflict(input: ConflictCheckInput): ConflictResult | ConflictFound {
  const { candidato, existentes, ignoreId } = input;

  for (const ag of existentes) {
    if (ag.id === ignoreId) continue;
    if (STATUS_IGNORADOS.has(ag.status)) continue;
    if (!intervalsOverlap(candidato, ag)) continue;

    if (candidato.box_id && ag.box_id && candidato.box_id === ag.box_id) {
      return { conflict: true, with: ag, reason: "box" };
    }
    if (
      candidato.funcionario_id &&
      ag.funcionario_id &&
      candidato.funcionario_id === ag.funcionario_id
    ) {
      return { conflict: true, with: ag, reason: "funcionario" };
    }
  }

  return { conflict: false };
}
