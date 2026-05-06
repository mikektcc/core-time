"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart3, Home, Plus, Settings, TimerReset } from "lucide-react";

const navItems = [
  { href: "/", label: "ホーム", icon: Home },
  { href: "/record", label: "記録", icon: TimerReset },
  { href: "/cores/new", label: "作成", icon: Plus },
  { href: "/stats", label: "統計", icon: BarChart3 },
  { href: "/settings", label: "設定", icon: Settings }
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isLogin = pathname === "/login";

  if (isLogin) return children;

  return (
    <div className="min-h-screen bg-cream text-bark">
      <div className="mx-auto min-h-screen max-w-md bg-cream pb-24">
        {children}
      </div>
      <nav className="fixed inset-x-0 bottom-0 z-20 border-t border-moss/10 bg-paper/95 backdrop-blur">
        <div className="mx-auto grid max-w-md grid-cols-5 px-2 py-2">
          {navItems.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex min-h-14 flex-col items-center justify-center gap-1 rounded-md text-[11px] ${
                  active ? "bg-moss text-paper" : "text-soil"
                }`}
              >
                <Icon size={19} aria-hidden />
                {item.label}
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
