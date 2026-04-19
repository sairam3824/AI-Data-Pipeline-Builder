"use client";

import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function SignInForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") || "/dashboard";
  const [pending, setPending] = useState(false);
  const [email, setEmail] = useState("demo@pipeline.local");
  const [password, setPassword] = useState("demo12345");

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);

    try {
      const result = await signIn("credentials", {
        email,
        password,
        redirect: false,
        callbackUrl
      });

      if (result?.error) {
        toast.error("Unable to sign in with those credentials.");
        return;
      }

      router.push(callbackUrl);
      router.refresh();
    } catch {
      toast.error("An unexpected error occurred during sign in.");
    } finally {
      setPending(false);
    }
  }

  return (
    <Card className="w-full max-w-md border-white/60 bg-white/90">
      <CardHeader>
        <CardTitle>Sign in</CardTitle>
        <CardDescription>
          Use the seeded demo account or create your own user directly in Prisma.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={onSubmit} className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input id="email" value={email} onChange={(event) => setEmail(event.target.value)} />
          </div>

          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </div>

          <Button className="w-full" type="submit" disabled={pending}>
            {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            Continue to dashboard
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
