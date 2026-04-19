import type { ReactNode } from "react";

import { DashboardShell } from "@/components/layout/dashboard-shell";
import { requireUser } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function AppLayout({
  children
}: Readonly<{
  children: ReactNode;
}>) {
  await requireUser();
  return <DashboardShell>{children}</DashboardShell>;
}
