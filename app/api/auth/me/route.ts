import { NextResponse } from "next/server";
import { db } from "@/lib/server/db";
import { handler } from "@/lib/server/http";
import { toCurrentUser } from "@/lib/server/serialize";
import { getSessionUserId } from "@/lib/server/session";

export const dynamic = "force-dynamic";

export const GET = handler(async () => {
  const userId = await getSessionUserId();
  const user = userId ? await db.user.findUnique({ where: { id: userId } }) : null;
  return NextResponse.json({ user: user ? toCurrentUser(user) : null });
});
