import { z } from "zod";
import { isValidPlate, normalizePlate } from "@/lib/validators/placa";

export const agendamentoStatusEnum = z.enum([
  "agendado",
  "confirmado",
  "em_andamento",
  "concluido",
  "cancelado",
  "no_show",
]);
export type AgendamentoStatus = z.infer<typeof agendamentoStatusEnum>;

const agendamentoBaseSchema = z.object({
  cliente_id: z.string().uuid({ message: "Cliente obrigatório" }),
  veiculo_id: z.string().uuid({ message: "Veículo obrigatório" }),
  servico_id: z.string().uuid({ message: "Serviço obrigatório" }),
  box_id: z.string().uuid().nullable().optional(),
  funcionario_id: z.string().uuid().nullable().optional(),
  inicio: z
    .string()
    .datetime({ offset: true, message: "Data/hora inválida (use ISO 8601 com timezone)" }),
  duracao_minutos: z.number().int().positive().max(24 * 60),
  observacoes: z.string().max(2000).optional().nullable(),
});

export const agendamentoCreateSchema = agendamentoBaseSchema.refine(
  (d) => d.box_id || d.funcionario_id,
  { message: "Informe um box ou um funcionário", path: ["box_id"] },
);

export type AgendamentoCreateInput = z.infer<typeof agendamentoCreateSchema>;

export const agendamentoUpdateSchema = agendamentoBaseSchema.partial().extend({
  id: z.string().uuid(),
  status: agendamentoStatusEnum.optional(),
});
export type AgendamentoUpdateInput = z.infer<typeof agendamentoUpdateSchema>;

/** Schema de veículo — placa normalizada e validada nos dois padrões. */
export const placaSchema = z
  .string()
  .min(7)
  .max(8)
  .transform(normalizePlate)
  .refine(isValidPlate, { message: "Placa inválida" });
