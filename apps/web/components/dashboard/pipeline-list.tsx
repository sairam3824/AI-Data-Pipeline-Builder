import Link from "next/link";
import { ArrowRight, CalendarClock, Clock3, Layers3, PlayCircle } from "lucide-react";
import type { Pipeline, PipelineRun, Schedule } from "@prisma/client";

import { PipelineActions } from "@/components/dashboard/pipeline-actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { compactNumber, formatDate } from "@/lib/utils";

type PipelineWithRelations = Pipeline & {
  runs: PipelineRun[];
  schedules: Schedule[];
};

export function PipelineList({ pipelines }: { pipelines: PipelineWithRelations[] }) {
  if (!pipelines.length) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>No pipelines yet</CardTitle>
          <CardDescription>
            Create your first visual ETL flow and start previewing data node by node.
          </CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <div className="grid gap-5 xl:grid-cols-2">
      {pipelines.map((pipeline) => {
        const latestRun = pipeline.runs[0];
        const schedule = pipeline.schedules[0];
        const nodeCount = compactNumber((pipeline.graph as { nodes?: unknown[] }).nodes?.length ?? 0);

        return (
          <Card
            key={pipeline.id}
            className="group overflow-hidden border-white/80 bg-[linear-gradient(180deg,rgba(255,255,255,0.90),rgba(247,249,252,0.88))] transition duration-300 hover:-translate-y-1 hover:shadow-[0_32px_80px_rgba(15,23,42,0.12)]"
          >
            <div className="h-1.5 bg-[linear-gradient(90deg,#0f172a_0%,#2563eb_45%,#7dd3fc_100%)]" />
            <CardHeader className="border-b border-slate-200/70">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-[0.22em] text-slate-500">
                    Pipeline
                  </div>
                  <CardTitle className="mt-3 text-[1.9rem] font-[family-name:var(--font-display)] leading-tight">
                    {pipeline.name}
                  </CardTitle>
                  <CardDescription className="mt-3 text-base leading-7">
                    {pipeline.description || "No description provided."}
                  </CardDescription>
                </div>
                <Badge
                  className={
                    pipeline.isActive
                      ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                      : "border-slate-200 bg-slate-100 text-slate-600"
                  }
                >
                  {pipeline.isActive ? "Active" : "Paused"}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-6 pt-7">
              <div className="grid gap-3 sm:grid-cols-3">
                <InsightTile icon={Layers3} label="Nodes" value={nodeCount} />
                <InsightTile
                  icon={PlayCircle}
                  label="Latest run"
                  value={latestRun ? latestRun.status : "Not run"}
                />
                <InsightTile
                  icon={CalendarClock}
                  label="Schedule"
                  value={schedule?.enabled ? schedule.cron : "Manual"}
                />
              </div>

              <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
                <span className="inline-flex items-center gap-2 rounded-full bg-white/70 px-3 py-2">
                  <Clock3 className="h-4 w-4 text-slate-500" />
                  Updated {formatDate(pipeline.updatedAt)}
                </span>
                {latestRun ? (
                  <span className="inline-flex items-center gap-2 rounded-full bg-white/70 px-3 py-2">
                    <PlayCircle className="h-4 w-4 text-slate-500" />
                    Last run {formatDate(latestRun.createdAt)}
                  </span>
                ) : null}
              </div>

              <div className="flex flex-wrap gap-3">
                <Button asChild className="flex-1 justify-between">
                  <Link href={`/pipelines/${pipeline.id}`}>
                    Open pipeline
                    <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
                  </Link>
                </Button>
                <PipelineActions
                  pipelineId={pipeline.id}
                  name={pipeline.name}
                  description={pipeline.description}
                  graph={pipeline.graph}
                />
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}

function InsightTile({
  icon: Icon,
  label,
  value
}: {
  icon: typeof Layers3;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-[24px] border border-slate-200/70 bg-white/70 p-4 backdrop-blur">
      <div className="flex items-center gap-3">
        <div className="rounded-2xl bg-slate-950 p-2 text-white shadow-[0_12px_24px_rgba(15,23,42,0.18)]">
          <Icon className="h-4 w-4" />
        </div>
        <div className="text-[11px] font-semibold uppercase tracking-[0.22em] text-slate-500">
          {label}
        </div>
      </div>
      <div className="mt-4 text-xl font-semibold text-slate-950">
        {value}
      </div>
    </div>
  );
}
