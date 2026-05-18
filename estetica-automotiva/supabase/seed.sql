-- =============================================================================
-- Seed de demonstração — Estética Automotiva
-- Cria 1 tenant, horários, boxes, funcionário, categorias, serviços e produtos.
-- Para ambientes locais. NÃO rode em produção.
-- =============================================================================

-- Tenant demo
insert into public.tenants (id, nome, slug, timezone)
values ('11111111-1111-1111-1111-111111111111', 'Estética Demo', 'demo', 'America/Sao_Paulo')
on conflict (id) do nothing;

-- Horário de funcionamento (segunda a sábado 08:00 - 18:00; domingo fechado)
insert into public.horarios_funcionamento (tenant_id, dia_semana, abre, fecha, ativo)
select '11111111-1111-1111-1111-111111111111', d, '08:00', '18:00', true
from generate_series(1, 6) d
on conflict do nothing;

-- Boxes
insert into public.boxes (tenant_id, nome) values
  ('11111111-1111-1111-1111-111111111111', 'Box 01'),
  ('11111111-1111-1111-1111-111111111111', 'Box 02')
on conflict do nothing;

-- Categorias de serviço
insert into public.categorias_servico (tenant_id, nome, cor_hex, ordem) values
  ('11111111-1111-1111-1111-111111111111', 'Lavagem',          '#3b82f6', 1),
  ('11111111-1111-1111-1111-111111111111', 'Estética Interna', '#10b981', 2),
  ('11111111-1111-1111-1111-111111111111', 'Polimento',        '#f59e0b', 3),
  ('11111111-1111-1111-1111-111111111111', 'Pintura',          '#ef4444', 4)
on conflict do nothing;

-- Serviços
with cats as (
  select id, nome from public.categorias_servico
   where tenant_id = '11111111-1111-1111-1111-111111111111'
)
insert into public.servicos (tenant_id, categoria_id, nome, preco, duracao_minutos, conta_fidelidade)
select
  '11111111-1111-1111-1111-111111111111',
  (select id from cats where nome = s.cat),
  s.nome, s.preco, s.dur, s.fid
from (values
  ('Lavagem Simples',          'Lavagem',          50.00,  45, true),
  ('Lavagem Completa',         'Lavagem',          90.00,  90, true),
  ('Higienização Interna',     'Estética Interna', 180.00, 180, false),
  ('Polimento Técnico',        'Polimento',        450.00, 180, false),
  ('Vitrificação',             'Polimento',        900.00, 300, false),
  ('Retoque de Pintura',       'Pintura',          250.00, 120, false)
) as s(nome, cat, preco, dur, fid)
on conflict do nothing;

-- Programa de fidelidade — 5 lavagens, a 6ª com 100% de desconto
insert into public.fidelidade_programas (tenant_id, nome, servicos_para_recompensa, desconto_pct, categoria_id)
select
  '11111111-1111-1111-1111-111111111111',
  'Fidelidade Lavagem',
  5,
  100,
  (select id from public.categorias_servico
    where tenant_id = '11111111-1111-1111-1111-111111111111' and nome = 'Lavagem')
on conflict do nothing;

-- Produtos
insert into public.produtos (tenant_id, nome, unidade, preco_custo, preco_venda, estoque_atual, estoque_minimo) values
  ('11111111-1111-1111-1111-111111111111', 'Shampoo Automotivo 5L', 'un',  45.00, 89.90, 10, 2),
  ('11111111-1111-1111-1111-111111111111', 'Cera de Carnaúba 500g', 'un',  35.00, 79.90,  8, 2),
  ('11111111-1111-1111-1111-111111111111', 'Microfibra Profissional', 'un', 8.00, 19.90, 30, 5)
on conflict do nothing;

-- Categorias financeiras
insert into public.categorias_financeiras (tenant_id, nome, tipo) values
  ('11111111-1111-1111-1111-111111111111', 'Vendas de Serviços',  'entrada'),
  ('11111111-1111-1111-1111-111111111111', 'Vendas de Produtos',  'entrada'),
  ('11111111-1111-1111-1111-111111111111', 'Compras de Insumos',  'saida'),
  ('11111111-1111-1111-1111-111111111111', 'Aluguel',             'saida'),
  ('11111111-1111-1111-1111-111111111111', 'Salários',            'saida')
on conflict do nothing;
