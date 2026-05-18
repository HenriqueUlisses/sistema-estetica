import { createClient } from "@/lib/supabase/server";

/**
 * Resolve o `tenant_id` ativo do usuário autenticado.
 * Lança erro se usuário não autenticado ou sem vínculo ativo.
 */
export async function getCurrentTenantId(): Promise<string> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Usuário não autenticado");

  const { data, error } = await supabase
    .from("tenant_users")
    .select("tenant_id")
    .eq("user_id", user.id)
    .eq("ativo", true)
    .limit(1)
    .maybeSingle();

  if (error) throw new Error(error.message);
  if (!data) throw new Error("Usuário sem vínculo ativo a um tenant");
  return data.tenant_id;
}
