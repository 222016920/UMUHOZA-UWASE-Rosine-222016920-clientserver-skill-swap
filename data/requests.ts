import type { ExchangeRequest } from "../types";

/** Sample requests so the demo account's dashboard is not empty. */
export const seedRequests: ExchangeRequest[] = [
  {
    id: "r-1",
    skillId: "public-speaking",
    requesterId: "u-ravi",
    providerId: "u-demo",
    introduction:
      "Hi Jordan! I present to clients every month and still get nervous. I would love some coaching.",
    offer: "Excel for Data Analysis",
    status: "Pending",
    createdAt: "2026-12-10",
    updatedAt: "2026-12-10",
  },
  {
    id: "r-2",
    skillId: "public-speaking",
    requesterId: "u-hannah",
    providerId: "u-demo",
    introduction: "I'm giving a conference talk in spring and want to prepare properly.",
    offer: "Maths & Study Skills",
    status: "Accepted",
    createdAt: "2026-12-01",
    updatedAt: "2026-12-03",
  },
  {
    id: "r-3",
    skillId: "excel",
    requesterId: "u-demo",
    providerId: "u-ravi",
    introduction: "Hi Ravi, I'd like to get comfortable with pivot tables for my club's budget.",
    offer: "Public Speaking",
    status: "Completed",
    createdAt: "2026-11-18",
    updatedAt: "2026-12-05",
  },
  {
    id: "r-4",
    skillId: "ui-ux-design",
    requesterId: "u-demo",
    providerId: "u-yusuf",
    introduction: "I make a lot of slide decks and want to understand layout and design better.",
    offer: "Public Speaking",
    status: "Pending",
    createdAt: "2026-12-12",
    updatedAt: "2026-12-12",
  },
];
