import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow
} from "@/components/ui/table";
import { prisma } from "@/lib/prisma";
import { requireUserId } from "@/lib/session";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function RunsPage() {
  const userId = await requireUserId();
  const runs = await prisma.pipelineRun.findMany({
    where: {
      pipeline: {
        userId
      }
    },
    include: {
      pipeline: {
        select: {
          name: true
        }
      }
    },
    orderBy: {
      createdAt: "desc"
    },
    take: 50
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold">Run history</h1>
        <p className="text-sm text-muted-foreground">
          Monitor queued, running, and finished pipeline jobs.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent runs</CardTitle>
          <CardDescription>
            Logs are persisted in PostgreSQL and updated by the worker service.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHead>
              <TableRow>
                <TableHeaderCell>Pipeline</TableHeaderCell>
                <TableHeaderCell>Status</TableHeaderCell>
                <TableHeaderCell>Trigger</TableHeaderCell>
                <TableHeaderCell>Started</TableHeaderCell>
                <TableHeaderCell>Finished</TableHeaderCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {runs.map((run) => (
                <TableRow key={run.id}>
                  <TableCell>{run.pipeline.name}</TableCell>
                  <TableCell>
                    <Badge>{run.status}</Badge>
                  </TableCell>
                  <TableCell>{run.triggerType}</TableCell>
                  <TableCell>{formatDate(run.startedAt || run.createdAt)}</TableCell>
                  <TableCell>{formatDate(run.finishedAt)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
