"use client";

import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

export function SchedulePanel({
  pipelineId,
  schedule
}: {
  pipelineId: string | null;
  schedule?: {
    cron: string;
    timezone: string;
    enabled: boolean;
  } | null;
}) {
  const [cron, setCron] = useState(schedule?.cron ?? "0 * * * *");
  const [timezone, setTimezone] = useState(schedule?.timezone ?? "Asia/Kolkata");
  const [enabled, setEnabled] = useState(schedule?.enabled ?? true);
  const [saving, setSaving] = useState(false);

  async function saveSchedule() {
    if (!pipelineId) {
      toast.error("Save the pipeline before adding a schedule.");
      return;
    }

    setSaving(true);
    try {
      const response = await fetch(`/api/pipelines/${pipelineId}/schedule`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          cron,
          timezone,
          enabled
        })
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Unable to save schedule.");
      }

      toast.success("Schedule saved.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to save schedule.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Schedule</CardTitle>
        <CardDescription>Use cron syntax for recurring pipeline runs.</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-4 md:grid-cols-[1fr_1fr_auto_auto] md:items-end">
        <div className="space-y-2">
          <Label>Cron</Label>
          <Input value={cron} onChange={(event) => setCron(event.target.value)} />
        </div>
        <div className="space-y-2">
          <Label>Timezone</Label>
          <Input value={timezone} onChange={(event) => setTimezone(event.target.value)} />
        </div>
        <div className="space-y-2">
          <Label>Enabled</Label>
          <div className="flex h-10 items-center">
            <Switch checked={enabled} onCheckedChange={setEnabled} />
          </div>
        </div>
        <Button onClick={saveSchedule} disabled={saving}>
          Save schedule
        </Button>
      </CardContent>
    </Card>
  );
}
