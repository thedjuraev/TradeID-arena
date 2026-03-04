"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navItems = [
  { href: "/admin", label: "Dashboard", icon: "📊" },
  { href: "/admin/applications", label: "Заявки", icon: "📋" },
  { href: "/admin/traders", label: "Трейдеры", icon: "👤" },
  { href: "/admin/companies", label: "Компании", icon: "🏢" },
  { href: "/admin/reports", label: "Отчёты", icon: "📈" },
];

export function AdminSidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-56 shrink-0 border-r border-slate-800 bg-slate-950 hidden md:block">
      <div className="p-4">
        <div className="text-xs font-semibold text-red-400 uppercase tracking-wider mb-4 px-3">
          Admin Panel
        </div>
        <nav className="space-y-1">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-blue-600/10 text-blue-400 border border-blue-500/20"
                    : "text-slate-400 hover:text-white hover:bg-slate-900"
                }`}
              >
                <span>{item.icon}</span>
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="mt-8 pt-4 border-t border-slate-800">
          <Link
            href="/"
            className="flex items-center gap-2 px-3 py-2 text-xs text-slate-500 hover:text-white transition-colors"
          >
            ← Вернуться на сайт
          </Link>
        </div>
      </div>
    </aside>
  );
}
