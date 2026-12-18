import { NextResponse } from "next/server";
import { db } from "@/lib/server/db";
import { handler, HttpError, parseBody, requireUser } from "@/lib/server/http";
import { toRequest } from "@/lib/server/serialize";
import { statusSchema } from "@/lib/validation";

type Ctx = { params: Promise<{ id: string }> };

async function involvedRequest(ctx: Ctx) {
  const user = await requireUser();
  const { id } = await ctx.params;
  const request = await db.exchangeRequest.findUnique({ where: { id } });
  if (!request || (request.providerId !== user.id && request.requesterId !== user.id)) {
    throw new HttpError(404, "Request not found.");
  }
  return { user, request };
}

/**
 * Allowed status changes:
 * - Pending  -> Accepted / Rejected   (only the person offering the skill)
 * - Accepted -> Completed             (either person)
 */
export const PATCH = handler(async (req: Request, ctx: Ctx) => {
  const { user, request } = await involvedRequest(ctx);
  const { status } = await parseBody(req, statusSchema);
  const isProvider = request.providerId === user.id;

  const allowed =
    (request.status === "Pending" && (status === "Accepted" || status === "Rejected") && isProvider) ||
    (request.status === "Accepted" && status === "Completed");

  if (!allowed) {
    throw new HttpError(400, `A ${request.status.toLowerCase()} request can't be changed to ${status.toLowerCase()} by you.`);
  }

  const updated = await db.exchangeRequest.update({ where: { id: request.id }, data: { status } });
  return NextResponse.json({ request: toRequest(updated) });
});

/** The requester can withdraw a request while it is still pending. */
export const DELETE = handler(async (_req: Request, ctx: Ctx) => {
  const { user, request } = await involvedRequest(ctx);
  if (request.requesterId !== user.id) throw new HttpError(403, "Only the person who sent a request can withdraw it.");
  if (request.status !== "Pending") throw new HttpError(400, "Only pending requests can be withdrawn.");
  await db.exchangeRequest.delete({ where: { id: request.id } });
  return NextResponse.json({ ok: true });
});
