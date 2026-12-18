/**
 * Fills the database with the demo members, skills and requests.
 * Run with: npm run db:seed   (this REPLACES all existing Skills Swap data)
 */
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { seedRequests } from "../data/requests";
import { seedSkills } from "../data/skills";
import { seedUsers } from "../data/users";

const db = new PrismaClient();

async function main() {
  await db.exchangeRequest.deleteMany();
  await db.skill.deleteMany();
  await db.user.deleteMany();

  for (const u of seedUsers) {
    await db.user.create({
      data: {
        id: u.id,
        name: u.name,
        email: u.email,
        passwordHash: await bcrypt.hash(u.password, 10),
        avatarColor: u.avatarColor,
        bio: u.bio,
        location: u.location,
        offers: JSON.stringify(u.offers),
        wantsToLearn: JSON.stringify(u.wantsToLearn),
        createdAt: new Date(u.joinedAt),
      },
    });
  }

  for (const s of seedSkills) {
    await db.skill.create({
      data: {
        id: s.id,
        title: s.title,
        category: s.category,
        summary: s.summary,
        description: s.description,
        level: s.level,
        teaches: JSON.stringify(s.teaches),
        wantsInExchange: s.wantsInExchange,
        method: s.method === "Online" ? "Online" : "InPerson",
        location: s.location,
        providerId: s.providerId,
        createdAt: new Date(s.createdAt),
      },
    });
  }

  for (const r of seedRequests) {
    await db.exchangeRequest.create({
      data: {
        id: r.id,
        skillId: r.skillId,
        requesterId: r.requesterId,
        providerId: r.providerId,
        introduction: r.introduction,
        offer: r.offer,
        status: r.status,
        createdAt: new Date(r.createdAt),
        updatedAt: new Date(r.updatedAt),
      },
    });
  }

  console.log(`Seeded ${seedUsers.length} users, ${seedSkills.length} skills and ${seedRequests.length} requests.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
