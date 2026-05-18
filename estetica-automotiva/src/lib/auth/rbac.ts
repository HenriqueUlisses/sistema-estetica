export const ROLES = ["admin", "gerente", "atendente", "tecnico"] as const;
export type Role = (typeof ROLES)[number];

export const ROLE_LABELS: Record<Role, string> = {
  admin: "Administrador",
  gerente: "Gerente",
  atendente: "Atendente",
  tecnico: "Técnico",
};

/** Hierarquia: admin > gerente > atendente > tecnico. */
const RANK: Record<Role, number> = { admin: 4, gerente: 3, atendente: 2, tecnico: 1 };

export function hasRole(actual: Role | null | undefined, required: Role): boolean {
  if (!actual) return false;
  return RANK[actual] >= RANK[required];
}
