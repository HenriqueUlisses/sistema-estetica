"use server";

import { revalidatePath } from "next/cache";
import { addMinutes } from "@/lib/format/date";
import { getCurrentTenantId } from "@/lib/auth/tenant";
import { createClient } from "@/lib/supabase/server";
import { findConflict, type AgendamentoLike } from "./overlap";
import {
  agendamentoCreateSchema,
  agendamentoUpdateSchema,
  type AgendamentoCreateInput,
  type AgendamentoUpdateInput,
} from "./schemas";

export type ActionResult<T = void> =
  | { ok: true; data: T }
  | { ok: false; error: string; field?: string };

/**
 * Cria agendamento com pré-validação de overlap.
 * O banco também valida (constraint EXCLUDE), mas validamos antes para
 * retornar erro mais amigável.
 */
export async function criarAgendamento(
  input: AgendamentoCreateInput,
): Promise<ActionResult<{ id: string }>> {
  const parsed = agendamentoCreateSchema.safeParse(input);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return { ok: false, error: issue?.message ?? "Dados inválidos", field: issue?.path.join(".") };
  }

  const supabase = await createClient();
  const inicio = new Date(parsed.data.inicio);
  const fim = addMinutes(inicio, parsed.data.duracao_minutos);

  // 1. Verifica conflito no mesmo dia/recurso (otimização: filtra por janela)
  const inicioDia = new Date(inicio);
  inicioDia.setHours(0, 0, 0, 0);
  const fimDia = new Date(inicioDia.getTime() + 24 * 60 * 60_000);

  const filtros = supabase
    .from("agendamentos")
    .select("id, inicio, fim, box_id, funcionario_id, status")
    .gte("inicio", inicioDia.toISOString())
    .lt("inicio", fimDia.toISOString());

  const { data: existentes, error: errFetch } = await filtros;
  if (errFetch) return { ok: false, error: errFetch.message };

  const candidato = {
    inicio,
    fim,
    box_id: parsed.data.box_id ?? null,
    funcionario_id: parsed.data.funcionario_id ?? null,
  };
  const lista: AgendamentoLike[] = (existentes ?? []).map((a: Record<string, unknown>) => ({
    id: a.id as string,
    inicio: new Date(a.inicio as string),
    fim: new Date(a.fim as string),
    box_id: (a.box_id as string | null) ?? null,
    funcionario_id: (a.funcionario_id as string | null) ?? null,
    status: a.status as string,
  }));

  const conflito = findConflict({ candidato, existentes: lista });
  if (conflito.conflict) {
    return {
      ok: false,
      error:
        conflito.reason === "box"
          ? "Já existe agendamento neste box no horário selecionado."
          : "O funcionário já está alocado neste horário.",
    };
  }

  // 2. INSERT — a constraint EXCLUDE no banco é o "guard" final contra race conditions
  const tenantId = await getCurrentTenantId();
  const { data, error } = await supabase
    .from("agendamentos")
    .insert({
      tenant_id: tenantId,
      cliente_id: parsed.data.cliente_id,
      veiculo_id: parsed.data.veiculo_id,
      servico_id: parsed.data.servico_id,
      box_id: parsed.data.box_id ?? null,
      funcionario_id: parsed.data.funcionario_id ?? null,
      inicio: parsed.data.inicio,
      duracao_minutos: parsed.data.duracao_minutos,
      observacoes: parsed.data.observacoes ?? null,
    })
    .select("id")
    .single();

  if (error) {
    // 23P01 = exclusion_violation (constraint EXCLUDE disparou)
    if (error.code === "23P01") {
      return { ok: false, error: "Horário indisponível (conflito detectado pelo banco)." };
    }
    return { ok: false, error: error.message };
  }

  revalidatePath("/agendamentos");
  revalidatePath("/dashboard");
  return { ok: true, data: { id: data!.id as string } };
}

export async function atualizarAgendamento(
  input: AgendamentoUpdateInput,
): Promise<ActionResult<void>> {
  const parsed = agendamentoUpdateSchema.safeParse(input);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return { ok: false, error: issue?.message ?? "Dados inválidos" };
  }
  const supabase = await createClient();
  const { id, ...rest } = parsed.data;
  const { error } = await supabase.from("agendamentos").update(rest).eq("id", id);
  if (error) {
    if (error.code === "23P01") {
      return { ok: false, error: "Horário indisponível (conflito detectado pelo banco)." };
    }
    return { ok: false, error: error.message };
  }
  revalidatePath("/agendamentos");
  return { ok: true, data: undefined };
}

export async function cancelarAgendamento(id: string): Promise<ActionResult<void>> {
  const supabase = await createClient();
  const { error } = await supabase
    .from("agendamentos")
    .update({ status: "cancelado" })
    .eq("id", id);
  if (error) return { ok: false, error: error.message };
  revalidatePath("/agendamentos");
  return { ok: true, data: undefined };
}
