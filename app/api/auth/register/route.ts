import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { avatarColors } from "@/data/constants";
import { db } from "@/lib/server/db";
import { handler, HttpError, parseBody } from "@/lib/server/http";
import { toCurrentUser } from "@/lib/server/serialize";
import { createSession } from "@/lib/server/session";
import { registerSchema } from "@/lib/validation";

export const POST = handler(async (request: Request) => {
  const input = await parseBody(request, registerSchema);

  if (await db.user.findUnique({ where: { email: input.email } })) {
    throw new HttpError(409, "An account with this email already exists.", {
      email: "An account with this email already exists.",
    });
  }

  const count = await db.user.count();
  const user = await db.user.create({
    data: {
      name: input.name,
      email: input.email,
      passwordHash: await bcrypt.hash(input.password, 10),
      avatarColor: avatarColors[count % avatarColors.length]!,
      bio: "",
      location: "",
      offers: "[]",
      wantsToLearn: "[]",
    },
  });

  await createSession(user.id);
  return NextResponse.json({ user: toCurrentUser(user) }, { status: 201 });
});
