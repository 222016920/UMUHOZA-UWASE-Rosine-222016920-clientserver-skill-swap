import type { Category, LearningMethod, SkillLevel } from "../types";

export const categories: Category[] = [
  { id: "technology", name: "Technology", description: "Code, data and digital tools" },
  { id: "design", name: "Design & Creativity", description: "Visual design, UX and craft" },
  { id: "business", name: "Business", description: "Marketing, finance and strategy" },
  { id: "languages", name: "Languages", description: "Conversation and writing" },
  { id: "media", name: "Photography & Media", description: "Photo, video and audio" },
  { id: "education", name: "Education", description: "Tutoring and study skills" },
  { id: "practical", name: "Practical Skills", description: "Hands-on everyday know-how" },
];

export const skillLevels: SkillLevel[] = ["Beginner", "Intermediate", "Advanced"];

export const learningMethods: LearningMethod[] = ["Online", "In-person"];
