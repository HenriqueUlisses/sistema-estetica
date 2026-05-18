import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Sidebar } from "@/components/layout/sidebar";
import { Topbar } from "@/components/layout/topbar";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: vinculo } = await supabase
    .from("tenant_users")
    .select("nome, role, tenant_id, tenants(nome, logo_url)")
    .eq("user_id", user.id)
    .eq("ativo", true)
    .limit(1)
    .maybeSingle();

  return (
    <div className="flex min-h-svh bg-muted/20">
      <Sidebar role={vinculo?.role ?? null} empresa={vinculo?.tenants?.nome ?? "Estética"} />
      <div className="flex flex-1 flex-col">
        <Topbar nome={vinculo?.nome ?? user.email ?? "Usuário"} role={vinculo?.role ?? null} />
        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
  );
}
