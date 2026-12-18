export type SkillLevel = "Beginner" | "Intermediate" | "Advanced";

export type LearningMethod = "Online" | "In-person";

export type CategoryId =
  | "technology"
  | "design"
  | "business"
  | "languages"
  | "media"
  | "education"
  | "practical";

export interface Category {
  id: CategoryId;
  name: string;
  description: string;
}

/** What anyone can see about a member. */
export interface PublicUser {
  id: string;
  name: string;
  avatarColor: string;
  photo?: string;
  bio: string;
  location: string;
  offers: string[];
  wantsToLearn: string[];
  joinedAt: string;
}

/** The logged-in member: also includes private account details. */
export interface CurrentUser extends PublicUser {
  email: string;
}

export type ProfileInput = Pick<
  PublicUser,
  "name" | "bio" | "location" | "offers" | "wantsToLearn" | "photo" | "avatarColor"
>;

export interface Skill {
  id: string;
  title: string;
  category: CategoryId;
  summary: string;
  description: string;
  level: SkillLevel;
  teaches: string[];
  wantsInExchange: string;
  method: LearningMethod;
  location: string;
  providerId: string;
  createdAt: string;
}

export type SkillInput = Omit<Skill, "id" | "providerId" | "createdAt">;

export type RequestStatus = "Pending" | "Accepted" | "Rejected" | "Completed";

export interface ExchangeRequest {
  id: string;
  skillId: string;
  requesterId: string;
  providerId: string;
  introduction: string;
  offer: string;
  status: RequestStatus;
  createdAt: string;
  updatedAt: string;
}

export interface SkillFilters {
  query: string;
  category: CategoryId | "all";
  level: SkillLevel | "all";
  method: LearningMethod | "all";
}
