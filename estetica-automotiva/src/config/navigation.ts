import {
  LayoutDashboard,
  Users,
  Car,
  Wrench,
  Package,
  CalendarDays,
  FileText,
  ListChecks,
  Wallet,
  Sparkles,
  BarChart3,
  Settings,
  type LucideIcon,
} from "lucide-react";
import type { Role } from "@/lib/auth/rbac";

export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  minRole?: Role;
}

export interface NavSection {
  title: string;
  items: NavItem[];
}

export const NAVIGATION: NavSection[] = [
  {
    title: "Operação",
    items: [
      { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
      { label: "Agendamentos", href: "/agendamentos", icon: CalendarDays },
      { label: "Pedidos", href: "/pedidos", icon: ListChecks },
      { label: "Orçamentos", href: "/orcamentos", icon: FileText },
    ],
  },
  {
    title: "Cadastros",
    items: [
      { label: "Clientes", href: "/clientes", icon: Users },
      { label: "Veículos", href: "/veiculos", icon: Car },
      { label: "Serviços", href: "/servicos", icon: Wrench },
      { label: "Produtos", href: "/produtos", icon: Package },
    ],
  },
  {
    title: "Gestão",
    items: [
      { label: "Financeiro", href: "/financeiro", icon: Wallet, minRole: "gerente" },
      { label: "Fidelidade", href: "/fidelidade", icon: Sparkles },
      { label: "Relatórios", href: "/relatorios", icon: BarChart3, minRole: "gerente" },
      { label: "Configurações", href: "/configuracoes", icon: Settings, minRole: "gerente" },
    ],
  },
];
