import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { db } from "@/lib/server/db";
import { handler, HttpError, parseBody } from "@/lib/server/http";
import { toCurrentUser } from "@/lib/server/serialize";
import { createSession } from "@/lib/server/session";
import { loginSchema } from "@/lib/validation";

// Compared against when the email is unknown, so both cases take the same time.
const DUMMY_HASH = bcrypt.hashSync("not-a-real-password", 10);

export const POST = handler(async (request: Request) => {
  const { email, password } = await parseBody(request, loginSchema);
  const user = await db.user.findUnique({ where: { email } });
  const valid = await bcrypt.compare(password, user?.passwordHash ?? DUMMY_HASH);

  if (!user || !valid) {
    throw new HttpError(401, "That email and password combination doesn't match an account.");
  }

  await createSession(user.id);
  return NextResponse.json({ user: toCurrentUser(user) });
});
