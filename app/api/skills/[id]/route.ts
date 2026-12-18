import { NextResponse } from "next/server";
import { db } from "@/lib/server/db";
import { handler, HttpError, parseBody, requireUser } from "@/lib/server/http";
import { encodeList, toDbMethod, toSkill } from "@/lib/server/serialize";
import { skillSchema } from "@/lib/validation";

type Ctx = { params: Promise<{ id: string }> };

/** Loads a skill and checks that the logged-in user owns it. */
async function ownedSkill(ctx: Ctx) {
  const user = await requireUser();
  const { id } = await ctx.params;
  const skill = await db.skill.findUnique({ where: { id } });
  if (!skill) throw new HttpError(404, "Skill not found.");
  if (skill.providerId !== user.id) throw new HttpError(403, "You can only change your own skills.");
  return skill;
}

export const PATCH = handler(async (request: Request, ctx: Ctx) => {
  const existing = await ownedSkill(ctx);
  const input = await parseBody(request, skillSchema);
  const skill = await db.skill.update({
    where: { id: existing.id },
    data: {
      ...input,
      summary: input.summary || existing.summary,
      teaches: encodeList(input.teaches),
      method: toDbMethod(input.method),
      location: input.location || "Online",
    },
  });
  return NextResponse.json({ skill: toSkill(skill) });
});

export const DELETE = handler(async (_request: Request, ctx: Ctx) => {
  const skill = await ownedSkill(ctx);
  // Exchange requests for this skill are removed by the ON DELETE CASCADE rule.
  await db.skill.delete({ where: { id: skill.id } });
  return NextResponse.json({ ok: true });
});
