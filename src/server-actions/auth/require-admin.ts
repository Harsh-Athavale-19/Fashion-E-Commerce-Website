import { prisma } from "@/database/db";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

export type AdminStatus = "ok" | "unauthenticated" | "forbidden";

/** Non-redirecting check. Use this in API routes so they can return 401/403. */
export async function getAdminStatus(): Promise<AdminStatus> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user.id) return "unauthenticated";

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { role: true },
  });
  if (!user) return "unauthenticated";

  return user.role === "ADMIN" ? "ok" : "forbidden";
}

/** For pages and server actions: redirects instead of returning. */
export async function requireAdmin() {
  const status = await getAdminStatus();

  if (status === "unauthenticated") redirect("/signin");
  if (status === "forbidden") redirect("/account");
}
