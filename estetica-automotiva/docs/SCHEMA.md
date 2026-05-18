# Schema do Banco — Estética Automotiva

Documentação do banco PostgreSQL gerenciado pelo Supabase. A migration de referência está em [001_initial_schema.sql](../supabase/migrations/001_initial_schema.sql).

## Princípios

1. **Multi-tenant**: cada registro de negócio carrega `tenant_id` e é isolado por RLS via a função `current_tenant_id()`.
2. **RLS em todas as tabelas**: nenhuma tabela pública sem policy. Tabelas filhas (sem `tenant_id`) isolam via parent.
3. **Soft delete**: campos `deleted_at` em entidades sensíveis (`clientes`, `veiculos`, `orcamentos`).
4. **Auditoria**: `created_at`, `updated_at` (+ trigger `set_updated_at`) e, quando relevante, `created_by` / `updated_by`.
5. **Timezone**: armazenado em `timestamptz` (UTC). Apresentação aplica o `timezone` do tenant (default `America/Sao_Paulo`).
6. **Integridade temporal**: agendamentos usam `tstzrange` + `EXCLUDE USING GIST` para impedir sobreposição no nível do banco.

## ERD lógico (resumo)

```
tenants ─┬─ tenant_users (auth.users)
         ├─ horarios_funcionamento / feriados
         ├─ boxes
         ├─ funcionarios
         ├─ clientes ── veiculos
         ├─ categorias_servico ── servicos ── servico_produtos ── produtos
         │                                          │
         │                                          └─ estoque_movimentacoes
         ├─ agendamentos ── checkins ── checkin_avarias
         ├─ orcamentos ── orcamento_itens
         ├─ pedidos ── pedido_itens
         ├─ categorias_financeiras ── lancamentos_financeiros
         ├─ fidelidade_programas ── fidelidade_saldos / fidelidade_eventos
         └─ notificacoes
```

## Regra-chave: anti-sobreposição

Trecho da tabela `agendamentos`:

```sql
periodo tstzrange generated always as
  (tstzrange(inicio, inicio + make_interval(mins => duracao_minutos), '[)')) stored,

-- Mesmo box no mesmo tenant não pode sobrepor
constraint agendamentos_no_overlap_box exclude using gist (
  tenant_id with =, box_id with =, periodo with &&
) where (box_id is not null and status not in ('cancelado','no_show')),

-- Mesmo funcionário no mesmo tenant não pode sobrepor
constraint agendamentos_no_overlap_func exclude using gist (
  tenant_id with =, funcionario_id with =, periodo with &&
) where (funcionario_id is not null and status not in ('cancelado','no_show'))
```

> O intervalo é **meia-aberto** `[inicio, fim)` — terminar exatamente quando o próximo começa **não** é conflito.

A aplicação também valida antes via `findConflict()` ([overlap.ts](../src/features/agendamentos/overlap.ts)) para mensagens amigáveis; o banco é o guard final contra race conditions (erro Postgres `23P01`).

## Validação de horário de funcionamento

O trigger `validar_agendamento_horario` (BEFORE INSERT/UPDATE) bloqueia agendamentos em:
- feriados configurados (`feriados`);
- dias da semana sem `horarios_funcionamento` ativo;
- horários fora da janela `abre..fecha` do dia.

## RLS — modelo

```sql
create policy <tabela>_tenant_isolation on public.<tabela>
  for all to authenticated
  using (tenant_id = public.current_tenant_id())
  with check (tenant_id = public.current_tenant_id());
```

`current_tenant_id()` resolve via `tenant_users` o primeiro tenant ativo do `auth.uid()`. Para alternar tenant (multi-empresa), bastará persistir um `tenant_id` selecionado em JWT claim ou cookie e atualizar a função.

## Fidelidade

- `fidelidade_programas`: define N e o desconto (% padrão 100%).
- `fidelidade_saldos`: agregado por `(cliente_id, programa_id)`.
- `fidelidade_eventos`: histórico (`delta` positivo = acumulou; negativo = resgatou).
- Lógica pura em [src/features/fidelidade/regras.ts](../src/features/fidelidade/regras.ts), com testes em [src/tests/unit/fidelidade.test.ts](../src/tests/unit/fidelidade.test.ts).

## Views

| View | Uso |
| --- | --- |
| `vw_faturamento_mensal` | Gráfico mensal do dashboard (entradas/saídas pagas). |
| `vw_agenda_hoje` | Lista enriquecida dos agendamentos do dia (com cliente/veículo/serviço/box/func). |

## Próximos passos no schema

- [ ] Trigger para alimentar `fidelidade_saldos` a partir de pedidos concluídos.
- [ ] Função RPC `disponibilidade_slots(p_data, p_servico_id, p_box_id, p_func_id)` retornando slots livres.
- [ ] Storage policies (bucket `logos` e `assinaturas-checkin`).
- [ ] Migration 002: índices adicionais conforme uso real (observability primeiro).
