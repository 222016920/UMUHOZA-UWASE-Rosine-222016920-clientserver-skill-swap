import { NextResponse } from "next/server";
import { db } from "@/lib/server/db";
import { handler, parseBody, requireUser } from "@/lib/server/http";
import { encodeList, toCurrentUser } from "@/lib/server/serialize";
import { profileSchema } from "@/lib/validation";

export const PATCH = handler(async (request: Request) => {
  const user = await requireUser();
  const input = await parseBody(request, profileSchema);
  const updated = await db.user.update({
    where: { id: user.id },
    data: {
      ...input,
      photo: input.photo ?? null,
      offers: encodeList(input.offers),
      wantsToLearn: encodeList(input.wantsToLearn),
    },
  });
  return NextResponse.json({ user: toCurrentUser(updated) });
});
