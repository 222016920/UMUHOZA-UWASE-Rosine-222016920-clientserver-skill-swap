import "server-only";
import type {
  ExchangeRequest as DbRequest,
  LearningMethod as DbMethod,
  Skill as DbSkill,
  User as DbUser,
} from "@prisma/client";
import type { CurrentUser, ExchangeRequest, LearningMethod, PublicUser, Skill } from "@/types";

/** Columns that are safe to load for showing a member to others. */
export const publicUserSelect = {
  id: true,
  name: true,
  avatarColor: true,
  photo: true,
  bio: true,
  location: true,
  offers: true,
  wantsToLearn: true,
  createdAt: true,
} as const;

type PublicUserRow = Pick<DbUser, keyof typeof publicUserSelect>;

function parseList(value: string): string[] {
  try {
    const parsed: unknown = JSON.parse(value);
    return Array.isArray(parsed) ? parsed.filter((v): v is string => typeof v === "string") : [];
  } catch {
    return [];
  }
}

export const encodeList = (list: string[]) => JSON.stringify(list);

export const toDbMethod = (method: LearningMethod): DbMethod => (method === "Online" ? "Online" : "InPerson");
const fromDbMethod = (method: DbMethod): LearningMethod => (method === "Online" ? "Online" : "In-person");

export function toPublicUser(u: PublicUserRow): PublicUser {
  return {
    id: u.id,
    name: u.name,
    avatarColor: u.avatarColor,
    photo: u.photo ?? undefined,
    bio: u.bio,
    location: u.location,
    offers: parseList(u.offers),
    wantsToLearn: parseList(u.wantsToLearn),
    joinedAt: u.createdAt.toISOString(),
  };
}

export function toCurrentUser(u: DbUser): CurrentUser {
  return { ...toPublicUser(u), email: u.email };
}

export function toSkill(s: DbSkill): Skill {
  return {
    id: s.id,
    title: s.title,
    category: s.category,
    summary: s.summary,
    description: s.description,
    level: s.level,
    teaches: parseList(s.teaches),
    wantsInExchange: s.wantsInExchange,
    method: fromDbMethod(s.method),
    location: s.location,
    providerId: s.providerId,
    createdAt: s.createdAt.toISOString(),
  };
}

export function toRequest(r: DbRequest): ExchangeRequest {
  return {
    id: r.id,
    skillId: r.skillId,
    requesterId: r.requesterId,
    providerId: r.providerId,
    introduction: r.introduction,
    offer: r.offer,
    status: r.status,
    createdAt: r.createdAt.toISOString(),
    updatedAt: r.updatedAt.toISOString(),
  };
}
