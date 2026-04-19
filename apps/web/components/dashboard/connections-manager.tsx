"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { CheckCircle2, PlugZap, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

type ConnectionRecord = {
  id: string;
  name: string;
  type: string;
  createdAt: string;
};

const presets = {
  postgres: { url: "postgresql+psycopg://pipeline:pipeline@localhost:5432/pipeline_builder" },
  mysql: { url: "mysql+pymysql://user:password@localhost:3306/app" },
  duckdb: { path: "/app/storage/demo.duckdb" },
  api: { url: "https://jsonplaceholder.typicode.com/users" }
};

export function ConnectionsManager({ initialConnections }: { initialConnections: ConnectionRecord[] }) {
  const router = useRouter();
  const [type, setType] = useState<keyof typeof presets>("postgres");
  const [name, setName] = useState("Local Postgres");
  const [configText, setConfigText] = useState(JSON.stringify(presets.postgres, null, 2));
  const [testResult, setTestResult] = useState<string | null>(null);

  async function saveConnection() {
    try {
      const response = await fetch("/api/connections", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          name,
          type,
          config: JSON.parse(configText)
        })
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to save connection.");
      }
      toast.success("Connection saved.");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to save connection.");
    }
  }

  async function testConnection() {
    try {
      const response = await fetch("/api/connections/test", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          name,
          type,
          config: JSON.parse(configText)
        })
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Connection test failed.");
      }
      setTestResult(data.message || "Connection test succeeded.");
      toast.success("Connection test succeeded.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Connection test failed.");
    }
  }

  async function deleteConnection(id: string) {
    try {
      const response = await fetch(`/api/connections/${id}`, {
        method: "DELETE"
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to delete connection.");
      }
      toast.success("Connection deleted.");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to delete connection.");
    }
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
      <Card>
        <CardHeader>
          <CardTitle>Create connection</CardTitle>
          <CardDescription>Save database or API credentials for source and output nodes.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Name</Label>
            <Input value={name} onChange={(event) => setName(event.target.value)} />
          </div>
          <div className="space-y-2">
            <Label>Type</Label>
            <Select
              value={type}
              onChange={(event) => {
                const next = event.target.value as keyof typeof presets;
                setType(next);
                setConfigText(JSON.stringify(presets[next], null, 2));
              }}
            >
              <option value="postgres">PostgreSQL</option>
              <option value="mysql">MySQL</option>
              <option value="duckdb">DuckDB</option>
              <option value="api">API</option>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Config JSON</Label>
            <Textarea className="min-h-[220px] font-mono text-xs" value={configText} onChange={(event) => setConfigText(event.target.value)} />
          </div>
          <div className="flex flex-wrap gap-2">
            <Button onClick={saveConnection}>Save connection</Button>
            <Button variant="outline" onClick={testConnection}>
              <PlugZap className="h-4 w-4" />
              Test
            </Button>
          </div>
          {testResult ? (
            <div className="rounded-2xl bg-emerald-50 p-3 text-sm text-emerald-700">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4" />
                {testResult}
              </div>
            </div>
          ) : null}
        </CardContent>
      </Card>

      <div className="space-y-4">
        {initialConnections.map((connection) => (
          <Card key={connection.id}>
            <CardHeader>
              <CardTitle>{connection.name}</CardTitle>
              <CardDescription>{connection.type}</CardDescription>
            </CardHeader>
            <CardContent className="flex items-center justify-between">
              <div className="text-sm text-muted-foreground">Created {new Date(connection.createdAt).toLocaleString()}</div>
              <Button variant="ghost" size="sm" onClick={() => deleteConnection(connection.id)}>
                <Trash2 className="h-4 w-4" />
                Delete
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
