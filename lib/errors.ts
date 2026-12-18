import type { FieldErrors } from "./validation";

/** Thrown by store actions when something isn't allowed or is invalid. */
export class ActionError extends Error {
  constructor(
    message: string,
    public fields: FieldErrors = {},
  ) {
    super(message);
  }
}

/** A readable message for any error thrown by a store action. */
export function errorMessage(error: unknown) {
  return error instanceof Error ? error.message : "Something went wrong. Please try again.";
}
