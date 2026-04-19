import Link from "next/link";
import { ArrowRight, BrainCircuit, Database, Sparkles, Workflow } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const features = [
  {
    title: "Visual ETL canvas",
    description: "Compose CSV, API, and database pipelines with drag-and-drop nodes.",
    icon: Workflow
  },
  {
    title: "Preview every step",
    description: "Inspect columns, sample rows, logs, and validation from any node in the graph.",
    icon: Database
  },
  {
    title: "AI-assisted transforms",
    description: "Turn natural language into Pandas code, pipeline suggestions, and safety reviews.",
    icon: BrainCircuit
  }
];

export default function LandingPage() {
  return (
    <main className="min-h-screen bg-dashboard-glow">
      <section className="mx-auto flex max-w-7xl flex-col px-6 py-10 md:px-10">
        <header className="flex items-center justify-between rounded-full border border-white/60 bg-white/70 px-5 py-3 backdrop-blur">
          <div className="font-[family-name:var(--font-display)] text-lg font-semibold">
            AI Data Pipeline Builder
          </div>
          <div className="flex items-center gap-3">
            <Button variant="ghost" asChild>
              <Link href="/sign-in">Sign in</Link>
            </Button>
            <Button asChild>
              <Link href="/dashboard">
                Open app
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </header>

        <div className="grid items-center gap-12 py-20 lg:grid-cols-[1.15fr_0.85fr]">
          <div className="space-y-8">
            <div className="inline-flex items-center gap-2 rounded-full border border-sky-200 bg-sky-50 px-4 py-2 text-sm text-sky-700">
              <Sparkles className="h-4 w-4" />
              Build ETL flows with preview, safety rails, and scheduling
            </div>
            <div className="space-y-5">
              <h1 className="max-w-3xl font-[family-name:var(--font-display)] text-5xl font-bold tracking-tight text-slate-950 md:text-7xl">
                Portfolio-grade visual pipelines, powered by AI and real execution.
              </h1>
              <p className="max-w-2xl text-lg leading-8 text-slate-600">
                Upload data, wire transformations together, generate Pandas code from plain
                English, preview every node, and run or schedule pipelines from one control
                surface.
              </p>
            </div>
            <div className="flex flex-wrap gap-4">
              <Button size="lg" asChild>
                <Link href="/dashboard">
                  Launch dashboard
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link href="/sign-in">Use demo credentials</Link>
              </Button>
            </div>
          </div>

          <Card className="overflow-hidden border-white/70 bg-slate-950 text-white">
            <CardHeader>
              <CardTitle className="text-white">What ships in this MVP</CardTitle>
              <CardDescription className="text-slate-300">
                Everything you need to move from raw input to scheduled execution locally.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4">
              {features.map((feature) => {
                const Icon = feature.icon;
                return (
                  <div
                    key={feature.title}
                    className="rounded-2xl border border-white/10 bg-white/5 p-4"
                  >
                    <div className="flex items-center gap-3">
                      <div className="rounded-2xl bg-white/10 p-2">
                        <Icon className="h-5 w-5" />
                      </div>
                      <div className="font-medium">{feature.title}</div>
                    </div>
                    <p className="mt-3 text-sm leading-6 text-slate-300">{feature.description}</p>
                  </div>
                );
              })}
            </CardContent>
          </Card>
        </div>
      </section>
    </main>
  );
}
