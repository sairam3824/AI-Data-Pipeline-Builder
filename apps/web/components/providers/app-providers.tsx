"use client";

import { Toaster } from "sonner";
import type { PropsWithChildren } from "react";

import { AppQueryProvider } from "@/components/providers/query-provider";
import { AuthSessionProvider } from "@/components/providers/session-provider";
import { ThemeProvider } from "@/components/providers/theme-provider";

export function AppProviders({ children }: PropsWithChildren) {
  return (
    <ThemeProvider>
      <AuthSessionProvider>
        <AppQueryProvider>
          {children}
          <Toaster richColors position="top-right" />
        </AppQueryProvider>
      </AuthSessionProvider>
    </ThemeProvider>
  );
}
