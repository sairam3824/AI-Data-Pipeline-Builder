import { ConnectionsManager } from "@/components/dashboard/connections-manager";
import { connectionService } from "@/lib/services/connection-service";
import { requireUserId } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function ConnectionsPage() {
  const userId = await requireUserId();
  const connections = await connectionService.list(userId);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold">Connections</h1>
        <p className="text-sm text-muted-foreground">
          Save reusable database and API connections. Secrets stay encrypted at rest.
        </p>
      </div>

      <ConnectionsManager initialConnections={connections as never} />
    </div>
  );
}
