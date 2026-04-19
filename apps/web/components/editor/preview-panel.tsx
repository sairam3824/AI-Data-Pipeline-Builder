"use client";

import { AlertTriangle, Eye, FileText } from "lucide-react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow
} from "@/components/ui/table";
import { useEditorStore } from "@/lib/editor-store";

export function PreviewPanel() {
  const { preview, logs } = useEditorStore();

  return (
    <div className="grid gap-4 xl:grid-cols-[1.15fr_0.85fr]">
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Eye className="h-4 w-4" />
            <CardTitle>Preview</CardTitle>
          </div>
          <CardDescription>Sample rows from the selected node execution.</CardDescription>
        </CardHeader>
        <CardContent>
          {preview ? (
            <div className="overflow-auto">
              <Table>
                <TableHead>
                  <TableRow>
                    {preview.columns.map((column) => (
                      <TableHeaderCell key={column}>{column}</TableHeaderCell>
                    ))}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {preview.rows.map((row, index) => (
                    <TableRow key={index}>
                      {preview.columns.map((column) => (
                        <TableCell key={column}>{String(row[column] ?? "")}</TableCell>
                      ))}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-border p-8 text-sm text-muted-foreground">
              Preview a node to inspect sample rows and inferred columns.
            </div>
          )}
        </CardContent>
      </Card>

      <div className="grid gap-4">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4" />
              <CardTitle>Warnings</CardTitle>
            </div>
            <CardDescription>Validation or preview-time issues surfaced by the worker.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-muted-foreground">
            {preview?.warnings.length ? (
              preview.warnings.map((warning) => (
                <div key={warning} className="rounded-2xl bg-amber-50 p-3 text-amber-800">
                  {warning}
                </div>
              ))
            ) : (
              <div>No warnings.</div>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <FileText className="h-4 w-4" />
              <CardTitle>Run logs</CardTitle>
            </div>
            <CardDescription>Editor-level actions and run feedback.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-muted-foreground">
            {logs.length ? (
              logs.map((log, index) => (
                <div key={`${log}-${index}`} className="rounded-2xl bg-slate-50 p-3">
                  {log}
                </div>
              ))
            ) : (
              <div>No logs yet.</div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
