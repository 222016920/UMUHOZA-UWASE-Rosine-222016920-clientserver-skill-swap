import { NextResponse } from "next/server";
import { db } from "@/lib/server/db";
import { handler, HttpError, parseBody, requireUser } from "@/lib/server/http";
import { publicUserSelect, toPublicUser, toRequest } from "@/lib/server/serialize";
import { requestSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

/** Requests the logged-in user sent or received, plus the other members involved. */
export const GET = handler(async () => {
  const user = await requireUser();
  const rows = await db.exchangeRequest.findMany({
    where: { OR: [{ requesterId: user.id }, { providerId: user.id }] },
    orderBy: { updatedAt: "desc" },
    include: { requester: { select: publicUserSelect }, provider: { select: publicUserSelect } },
  });
  const users = new Map<string, ReturnType<typeof toPublicUser>>();
  for (const r of rows) {
    users.set(r.requester.id, toPublicUser(r.requester));
    users.set(r.provider.id, toPublicUser(r.provider));
  }
  return NextResponse.json({
    requests: rows.map(({ requester: _r, provider: _p, ...request }) => toRequest(request)),
    users: [...users.values()],
  });
});

export const POST = handler(async (request: Request) => {
  const user = await requireUser();
  const input = await parseBody(request, requestSchema);

  const skill = await db.skill.findUnique({ where: { id: input.skillId } });
  if (!skill) throw new HttpError(404, "This skill no longer exists.");
  if (skill.providerId === user.id) throw new HttpError(400, "You can't request an exchange for your own skill.");

  const open = await db.exchangeRequest.findFirst({
    where: { skillId: skill.id, requesterId: user.id, status: { in: ["Pending", "Accepted"] } },
  });
  if (open) throw new HttpError(409, `You already have a ${open.status.toLowerCase()} request for this skill.`);

  const created = await db.exchangeRequest.create({
    data: {
      skillId: skill.id,
      requesterId: user.id,
      providerId: skill.providerId,
      introduction: input.introduction,
      offer: input.offer,
    },
  });
  return NextResponse.json({ request: toRequest(created) }, { status: 201 });
});
