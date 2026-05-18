"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAVIGATION } from "@/config/navigation";
import { type Role, hasRole } from "@/lib/auth/rbac";
import { cn } from "@/lib/utils";

interface SidebarProps {
  role: Role | null;
  empresa: string;
}

export function Sidebar({ role, empresa }: SidebarProps) {
  const pathname = usePathname();

  return (
    <aside className="hidden w-64 shrink-0 border-r bg-card md:flex md:flex-col">
      <div className="flex h-16 items-center border-b px-6">
        <span className="truncate text-base font-semibold">{empresa}</span>
      </div>
      <nav className="flex-1 space-y-6 overflow-y-auto p-4">
        {NAVIGATION.map((section) => {
          const items = section.items.filter((it) => !it.minRole || hasRole(role, it.minRole));
          if (items.length === 0) return null;
          return (
            <div key={section.title} className="space-y-1">
              <p className="px-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                {section.title}
              </p>
              {items.map((item) => {
                const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors",
                      active
                        ? "bg-primary text-primary-foreground"
                        : "text-muted-foreground hover:bg-accent hover:text-accent-foreground",
                    )}
                  >
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </Link>
                );
              })}
            </div>
          );
        })}
      </nav>
    </aside>
  );
}
