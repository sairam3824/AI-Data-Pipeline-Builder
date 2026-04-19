import { redirect } from "next/navigation";

import { auth } from "@/lib/auth";

export async function requireUser() {
  const session = await auth();
  if (!session?.user) {
    redirect("/sign-in");
  }

  return session.user;
}

export async function requireUserId() {
  const user = await requireUser();
  return user.id;
}

export async function requireApiUserId() {
  const session = await auth();
  if (!session?.user?.id) {
    throw new Error("Unauthorized");
  }

  return session.user.id;
}
