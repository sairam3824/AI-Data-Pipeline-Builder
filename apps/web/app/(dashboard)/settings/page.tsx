import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export const dynamic = "force-dynamic";

export default function SettingsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold">Settings</h1>
        <p className="text-sm text-muted-foreground">
          Local MVP settings and environment-based configuration.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Environment</CardTitle>
          <CardDescription>
            Configure OpenRouter, storage, and worker URLs through `.env` files.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3 text-sm text-muted-foreground">
          <p>Authentication uses NextAuth credentials with a seeded demo user.</p>
          <p>Connection secrets are encrypted before they are persisted.</p>
          <p>Preview and run execution happen in the Python worker service.</p>
        </CardContent>
      </Card>
    </div>
  );
}
