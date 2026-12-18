import { NextResponse } from "next/server";
import { db } from "@/lib/server/db";
import { handler, parseBody, requireUser } from "@/lib/server/http";
import { encodeList, publicUserSelect, toDbMethod, toPublicUser, toSkill } from "@/lib/server/serialize";
import { skillSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

/** Public: every published skill plus the public profiles of their providers. */
export const GET = handler(async () => {
  const rows = await db.skill.findMany({
    orderBy: { createdAt: "desc" },
    include: { provider: { select: publicUserSelect } },
  });
  const users = new Map(rows.map((r) => [r.provider.id, toPublicUser(r.provider)]));
  return NextResponse.json({
    skills: rows.map(({ provider: _provider, ...skill }) => toSkill(skill)),
    users: [...users.values()],
  });
});

export const POST = handler(async (request: Request) => {
  const user = await requireUser();
  const input = await parseBody(request, skillSchema);
  const skill = await db.skill.create({
    data: {
      ...input,
      summary: input.summary || deriveSummary(input.description),
      teaches: encodeList(input.teaches),
      method: toDbMethod(input.method),
      location: input.location || "Online",
      providerId: user.id,
    },
  });
  return NextResponse.json({ skill: toSkill(skill) }, { status: 201 });
});

function deriveSummary(description: string) {
  const first = description.split(/(?<=[.!?])\s/)[0] ?? description;
  return first.length <= 160 ? first : `${first.slice(0, 157).trimEnd()}…`;
}
