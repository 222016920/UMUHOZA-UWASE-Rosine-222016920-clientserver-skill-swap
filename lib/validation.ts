/**
 * Validation rules shared by the API (authoritative) and the forms (for
 * instant feedback). The server always re-validates every request.
 */
import { z } from "zod";

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const categoryIds = ["technology", "design", "business", "languages", "media", "education", "practical"] as const;
const levels = ["Beginner", "Intermediate", "Advanced"] as const;
const methods = ["Online", "In-person"] as const;
const statuses = ["Pending", "Accepted", "Rejected", "Completed"] as const;

const shortList = (max: number) =>
  z.array(z.string().trim().min(1).max(60)).max(max, `Add at most ${max} items.`);

export const registerSchema = z
  .object({
    name: z.string().trim().min(2, "Please enter your full name.").max(80, "That name is too long."),
    email: z.string().trim().toLowerCase().regex(EMAIL_PATTERN, "Please enter a valid email address.").max(191),
    password: z.string().min(6, "Password must be at least 6 characters.").max(100, "That password is too long."),
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match.",
  });

export type RegisterInput = z.input<typeof registerSchema>;

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().regex(EMAIL_PATTERN, "Please enter a valid email address."),
  password: z.string().min(1, "Please enter your password.").max(100),
});

export const skillSchema = z
  .object({
    title: z.string().trim().min(3, "Give your skill a clear title (at least 3 characters).").max(60),
    category: z.enum(categoryIds, { message: "Choose a category." }),
    summary: z.string().trim().max(160),
    description: z.string().trim().min(30, "Describe what learners can expect (at least 30 characters).").max(4000),
    level: z.enum(levels, { message: "Choose your experience level." }),
    teaches: shortList(12).min(1, "List at least one thing you can teach."),
    wantsInExchange: z.string().trim().min(2, "Tell people what you'd like to learn in return.").max(80),
    method: z.enum(methods),
    location: z.string().trim().max(120),
  })
  .refine((d) => d.method === "Online" || d.location.length >= 2, {
    path: ["location"],
    message: "Add a location for in-person sessions.",
  });

export const requestSchema = z.object({
  skillId: z.string().min(1),
  introduction: z.string().trim().min(20, "Tell them a little about yourself (at least 20 characters).").max(1000),
  offer: z.string().trim().min(2, "Let them know what you can teach in return.").max(80),
});

export const statusSchema = z.object({ status: z.enum(statuses) });

/** Photos are resized in the browser to ~200px JPEGs, so 300 KB is generous. */
const MAX_PHOTO_LENGTH = 300_000;

export const profileSchema = z.object({
  name: z.string().trim().min(2, "Please enter your full name.").max(80),
  bio: z.string().trim().max(280),
  location: z.string().trim().max(120),
  offers: shortList(15),
  wantsToLearn: shortList(15),
  avatarColor: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  photo: z
    .string()
    .startsWith("data:image/", "Unsupported image.")
    .max(MAX_PHOTO_LENGTH, "That photo is too large.")
    .optional()
    .nullable(),
});

export type FieldErrors = Record<string, string | undefined>;

/** Turns a zod error into `{ field: "first message" }`. */
export function fieldErrors(error: z.ZodError): FieldErrors {
  const out: FieldErrors = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    out[key] ??= issue.message;
  }
  return out;
}
