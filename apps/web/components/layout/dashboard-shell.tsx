import Link from "next/link";
import {
  Activity,
  ChevronRight,
  Database,
  LayoutDashboard,
  Settings2,
  ShieldCheck,
  Sparkles,
  Workflow
} from "lucide-react";
import type { PropsWithChildren } from "react";

import { Badge } from "@/components/ui/badge";
import { auth } from "@/lib/auth";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/runs", label: "Runs", icon: Activity },
  { href: "/connections", label: "Connections", icon: Database },
  { href: "/settings", label: "Settings", icon: Settings2 }
];

export async function DashboardShell({ children }: PropsWithChildren) {
  const session = await auth();

  return (
    <div className="min-h-screen bg-dashboard-glow">
      <div className="mx-auto grid min-h-screen max-w-[1720px] grid-cols-1 lg:grid-cols-[320px_minmax(0,1fr)]">
        <aside className="relative overflow-hidden border-r border-white/10 bg-[linear-gradient(180deg,#020617_0%,#050816_55%,#0b1120_100%)] px-7 py-8 text-white">
          <div className="absolute inset-x-0 top-0 h-56 bg-[radial-gradient(circle_at_top_left,rgba(56,189,248,0.20),transparent_48%),radial-gradient(circle_at_top_right,rgba(245,158,11,0.14),transparent_34%)]" />
          <div className="relative">
          <Link href="/dashboard" className="flex items-start gap-4">
            <div className="rounded-[22px] border border-white/10 bg-white/10 p-3 shadow-panel backdrop-blur">
              <Workflow className="h-6 w-6" />
            </div>
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.24em] text-sky-200">
                <Sparkles className="h-3 w-3" />
                Control Room
              </div>
              <div className="mt-4 font-[family-name:var(--font-display)] text-[2rem] font-semibold leading-none">
                AI Data Pipeline Builder
              </div>
              <div className="mt-2 max-w-[180px] text-sm leading-6 text-slate-400">
                Visual ETL, execution, and AI transformations in one premium workspace.
              </div>
            </div>
          </Link>

          <div className="mt-10 rounded-[28px] border border-white/10 bg-white/[0.06] p-5 shadow-panel backdrop-blur">
            <div className="text-[11px] font-semibold uppercase tracking-[0.22em] text-slate-500">
              Workspace access
            </div>
            <div className="mt-4 text-sm text-slate-400">Signed in as</div>
            <div className="mt-1 text-xl font-semibold text-white">{session?.user?.email}</div>
            <Badge className="mt-4 border-emerald-400/20 bg-emerald-400/15 text-emerald-100">
              Demo Workspace
            </Badge>
          </div>

          <nav className="mt-8 space-y-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="group flex items-center justify-between rounded-[22px] border border-transparent px-4 py-3.5 text-sm text-slate-200 transition hover:border-white/10 hover:bg-white/[0.06]"
                >
                  <span className="flex items-center gap-3">
                    <span className="rounded-xl border border-white/10 bg-white/[0.04] p-2 text-slate-300 transition group-hover:text-white">
                      <Icon className="h-4 w-4" />
                    </span>
                    <span className="font-medium">{item.label}</span>
                  </span>
                  <ChevronRight className="h-4 w-4 text-slate-600 transition group-hover:text-slate-300" />
                </Link>
              );
            })}
          </nav>

          <div className="mt-10 rounded-[28px] border border-white/10 bg-[linear-gradient(160deg,rgba(255,255,255,0.08),rgba(255,255,255,0.03))] p-5">
            <div className="flex items-start gap-3">
              <div className="rounded-2xl bg-emerald-400/15 p-2 text-emerald-200">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <div>
                <div className="font-semibold text-white">Safe execution enabled</div>
                <div className="mt-2 text-sm leading-6 text-slate-400">
                  Python transforms are validated before execution, with timeouts and restricted calls.
                </div>
              </div>
            </div>
          </div>
          </div>
        </aside>

        <main className="px-4 py-4 md:px-8 md:py-8 xl:px-10">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-[28px] border border-white/70 bg-white/55 px-5 py-4 backdrop-blur-xl">
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-[0.24em] text-slate-500">
                Premium workspace
              </div>
              <div className="mt-1 text-lg font-semibold text-slate-950">
                Execution-ready visual pipelines
              </div>
            </div>
            <Badge className="border-sky-200 bg-sky-50 text-sky-700">Worker + scheduler live</Badge>
          </div>
          {children}
        </main>
      </div>
    </div>
  );
}
