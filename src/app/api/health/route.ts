import { connection } from "next/server";
import { env } from "@/lib/env";

/**
 * Lebenszeichen für Smoke-Tests nach jedem Deployment.
 * Gibt nie Secrets zurück, nur Umgebung und Commit.
 */
export async function GET() {
  await connection();
  return Response.json({
    status: "ok",
    env: env.NEXT_PUBLIC_APP_ENV,
    commit: process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7) ?? "local",
    time: new Date().toISOString(),
  });
}
