import type { Metadata } from "next";

export const metadata: Metadata = { title: "Dashboard" };

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
        <p className="text-sm text-muted-foreground">
          Visão geral do faturamento, serviços e agenda do dia.
        </p>
      </header>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <KpiCard label="Faturamento (mês)" value="R$ 0,00" />
        <KpiCard label="Serviços realizados" value="0" />
        <KpiCard label="Agendamentos hoje" value="0" />
        <KpiCard label="Ticket médio" value="R$ 0,00" />
      </div>

      <div className="rounded-lg border bg-card p-6 text-sm text-muted-foreground">
        Gráficos e agenda serão renderizados aqui após conectar ao Supabase.
      </div>
    </div>
  );
}

function KpiCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border bg-card p-4 shadow-sm">
      <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">{label}</p>
      <p className="mt-2 text-2xl font-semibold">{value}</p>
    </div>
  );
}
