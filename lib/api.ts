/** Thin fetch wrapper for the Skills Swap API (browser side). */
import type { FieldErrors } from "./validation";

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public fields: FieldErrors = {},
  ) {
    super(message);
  }
}

export async function api<T>(path: string, options: { method?: string; body?: unknown } = {}): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`/api${path}`, {
      method: options.method ?? "GET",
      headers: options.body !== undefined ? { "Content-Type": "application/json" } : undefined,
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
      credentials: "same-origin",
      cache: "no-store",
    });
  } catch {
    throw new ApiError(0, "Can't reach the server. Check your connection and try again.");
  }

  const data = (await response.json().catch(() => ({}))) as { error?: string; fields?: FieldErrors };
  if (!response.ok) {
    throw new ApiError(response.status, data.error ?? "Something went wrong. Please try again.", data.fields ?? {});
  }
  return data as T;
}

/** A readable message for any error thrown by `api`. */
export function errorMessage(error: unknown) {
  return error instanceof Error ? error.message : "Something went wrong. Please try again.";
}
