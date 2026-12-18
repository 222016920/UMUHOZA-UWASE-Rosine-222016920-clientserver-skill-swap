import "server-only";
import { Prisma } from "@prisma/client";
import { NextResponse } from "next/server";
import type { z } from "zod";
import { fieldErrors, type FieldErrors } from "@/lib/validation";
import { db } from "./db";
import { getSessionUserId } from "./session";

/** Thrown inside handlers to return a clean JSON error response. */
export class HttpError extends Error {
  constructor(
    public status: number,
    message: string,
    public fields?: FieldErrors,
  ) {
    super(message);
  }
}

export async function parseBody<T extends z.ZodType>(request: Request, schema: T): Promise<z.output<T>> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    throw new HttpError(400, "Request body must be valid JSON.");
  }
  const result = schema.safeParse(body);
  if (!result.success) {
    throw new HttpError(422, "Please check the highlighted fields.", fieldErrors(result.error));
  }
  return result.data;
}

/** Returns the logged-in user, or throws 401. */
export async function requireUser() {
  const userId = await getSessionUserId();
  const user = userId ? await db.user.findUnique({ where: { id: userId } }) : null;
  if (!user) throw new HttpError(401, "Please log in to continue.");
  return user;
}

/** Wraps a route handler so thrown errors become JSON responses. */
export function handler<A extends unknown[]>(fn: (...args: A) => Promise<Response>) {
  return async (...args: A): Promise<Response> => {
    try {
      return await fn(...args);
    } catch (error) {
      if (error instanceof HttpError) {
        return NextResponse.json({ error: error.message, fields: error.fields }, { status: error.status });
      }
      if (error instanceof Prisma.PrismaClientInitializationError) {
        console.error(error);
        return NextResponse.json(
          { error: "Can't reach the database. Make sure MySQL is running." },
          { status: 503 },
        );
      }
      console.error(error);
      return NextResponse.json({ error: "Something went wrong on our side. Please try again." }, { status: 500 });
    }
  };
}
