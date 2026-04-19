import Link from "next/link";
import {
  Activity,
  ArrowUpRight,
  CalendarClock,
  Layers3,
  Plus,
  ShieldCheck,
  Sparkles
} from "lucide-react";

import { PipelineList } from "@/components/dashboard/pipeline-list";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { pipelineRepository } from "@/lib/repositories/pipeline-repository";
import { requireUserId } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const userId = await requireUserId();
  const pipelines = await pipelineRepository.listByUser(userId);
  const latest = pipelines[0];
  const activePipelines = pipelines.filter((pipeline) => pipeline.isActive).length;
  const scheduledPipelines = pipelines.filter(
    (pipeline) => pipeline.schedules.some((schedule) => schedule.enabled)
  ).length;
  const recentRuns = pipelines.reduce((count, pipeline) => count + pipeline.runs.length, 0);

  return (
    <div className="space-y-10">
      <section className="grid gap-5 xl:grid-cols-[minmax(0,1.35fr)_420px]">
        <Card className="relative overflow-hidden border-slate-900/10 bg-[linear-gradient(145deg,#071121_0%,#0f172a_42%,#1d4ed8_100%)] text-white shadow-panel">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(125,211,252,0.24),transparent_30%),radial-gradient(circle_at_bottom_right,rgba(255,255,255,0.10),transparent_32%)]" />
          <CardHeader className="relative pb-0">
            <div className="inline-flex w-fit items-center gap-2 rounded-full border border-white/10 bg-white/10 px-3 py-1 text-xs font-medium uppercase tracking-[0.2em] text-sky-100">
              <Sparkles className="h-3.5 w-3.5" />
              Workspace command center
            </div>
            <CardTitle className="mt-5 max-w-4xl font-[family-name:var(--font-display)] text-4xl leading-[1.05] text-white md:text-[3.8rem]">
              Build, validate, and orchestrate AI-assisted ETL pipelines with executive-grade polish.
            </CardTitle>
            <CardDescription className="max-w-3xl text-base leading-8 text-slate-200/88">
              Move from raw ingestion to scheduled output with a visual graph editor, node-level
              previews, safe Python transforms, and AI-generated pipeline logic that your team can
              inspect before it runs.
            </CardDescription>
          </CardHeader>
          <CardContent className="relative space-y-7">
            <div className="flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link href={latest ? `/pipelines/${latest.id}` : "/pipelines/new"}>
                <Plus className="h-4 w-4" />
                {latest ? "Open latest pipeline" : "Create pipeline"}
              </Link>
            </Button>
            <Button asChild size="lg" variant="secondary">
              <Link href="/pipelines/new">
                Start a new flow
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </Button>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              <MetricTile
                icon={Layers3}
                label="Pipelines"
                value={String(pipelines.length)}
                hint="visual flows managed"
              />
              <MetricTile
                icon={CalendarClock}
                label="Scheduled"
                value={String(scheduledPipelines)}
                hint="automations enabled"
              />
              <MetricTile
                icon={Activity}
                label="Recent runs"
                value={String(recentRuns)}
                hint="tracked in history"
              />
            </div>
          </CardContent>
        </Card>

        <div className="grid gap-5">
          <Card className="overflow-hidden border-white/80 bg-[linear-gradient(180deg,rgba(255,255,255,0.92),rgba(247,249,252,0.92))]">
            <CardHeader>
              <Badge className="w-fit border-amber-200 bg-amber-50 text-amber-700">Demo workspace</Badge>
              <CardTitle className="mt-3 text-[1.75rem] font-[family-name:var(--font-display)]">
                Premium sandbox ready to explore
              </CardTitle>
              <CardDescription className="text-base leading-7">
                Use the seeded credentials and demo dataset to experience the full preview, AI, and
                scheduling flow immediately.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="rounded-[24px] border border-slate-200/70 bg-white/80 p-5">
                <div className="text-[11px] font-semibold uppercase tracking-[0.22em] text-slate-500">
                  Access
                </div>
                <div className="mt-3 text-lg font-semibold text-slate-950">demo@pipeline.local</div>
                <div className="mt-1 text-sm text-slate-500">Password: demo12345</div>
              </div>
              <div className="space-y-3 text-sm text-slate-600">
                <div className="flex items-center gap-3 rounded-2xl bg-slate-50/90 px-4 py-3">
                  <ShieldCheck className="h-4 w-4 text-emerald-500" />
                  Safe Python validation and execution constraints enabled
                </div>
                <div className="flex items-center gap-3 rounded-2xl bg-slate-50/90 px-4 py-3">
                  <Sparkles className="h-4 w-4 text-sky-500" />
                  AI pipeline suggestion and transform generation routed through the backend
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-white/70 bg-white/60">
            <CardHeader>
              <CardTitle>Operational snapshot</CardTitle>
              <CardDescription>Current workspace health at a glance.</CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-4">
              <MetricValue label="Active flows" value={String(activePipelines)} />
              <MetricValue label="Scheduled flows" value={String(scheduledPipelines)} />
            </CardContent>
          </Card>
        </div>
      </section>

      <section className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-[0.22em] text-slate-500">
              Pipelines
            </div>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">
              Production-ready flows
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Recently updated pipelines across ingestion, transformation, output, and scheduling.
            </p>
          </div>
          <Button asChild variant="outline">
            <Link href="/pipelines/new">
              Create pipeline
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
        <PipelineList pipelines={pipelines} />
      </section>
    </div>
  );
}

function MetricTile({
  icon: Icon,
  label,
  value,
  hint
}: {
  icon: typeof Sparkles;
  label: string;
  value: string;
  hint: string;
}) {
  return (
    <div className="rounded-[24px] border border-white/10 bg-white/[0.08] p-5 backdrop-blur">
      <div className="flex items-center gap-3">
        <div className="rounded-2xl bg-white/10 p-2">
          <Icon className="h-4 w-4 text-sky-100" />
        </div>
        <div className="text-[11px] font-semibold uppercase tracking-[0.22em] text-slate-200">
          {label}
        </div>
      </div>
      <div className="mt-4 text-3xl font-semibold text-white">{value}</div>
      <div className="mt-1 text-sm text-slate-300">{hint}</div>
    </div>
  );
}

function MetricValue({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-[22px] border border-slate-200/70 bg-white/80 p-5">
      <div className="text-[11px] font-semibold uppercase tracking-[0.22em] text-slate-500">
        {label}
      </div>
      <div className="mt-3 text-3xl font-semibold text-slate-950">{value}</div>
    </div>
  );
}
