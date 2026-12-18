# Skills Swap

A platform where people exchange knowledge: publish what you can teach, find what you want to learn, and request a swap.

Built with Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS 4 and Lucide icons. It is frontend-only: there is no server or database to set up. Data is kept in the browser (localStorage), so it survives page reloads.

## Run it

```bash
npm install
npm run dev
```

Open http://localhost:3000.

**Demo account:** `demo@skillsswap.dev` / `demo1234`. The other sample members use the password `password`. You can also register a new account.

Use **Reset demo data** in the dashboard to restore the original sample data, for example before a presentation.

## Deploy to Vercel

Push the project to GitHub, then on vercel.com choose **Add New → Project**, pick the repository and click **Deploy**. No environment variables or settings are needed.

Each visitor's data is stored in their own browser, so people don't see each other's new skills or requests. That's expected for a frontend-only demo.

## Structure

```
app/                     Pages: home, explore, skills/[id], login, register,
                         add-skill, dashboard (overview, skills, requests, profile)
components/              UI components (components/ui = generic primitives)
data/                    Sample data: users, skills, requests, categories
lib/store.tsx            App state and actions, saved to localStorage
lib/validation.ts        Form validation rules
lib/errors.ts            Error type used by the store actions
lib/utils.ts             Helpers, including skill search and filtering
types/index.ts           Shared types
```

## Adding a backend later

Every change to the data goes through an action in `lib/store.tsx` (`login`, `register`, `addSkill`, `updateSkill`, `deleteSkill`, `createRequest`, `setRequestStatus`, `cancelRequest`, `updateProfile`). The actions are already async and throw errors like an API would, so to add a backend you replace each action's body with a call to your API. The pages don't need to change.

A complete Next.js + Prisma + MySQL backend for this app is in the first git commit, if you want to bring it back.

> Demo passwords are stored in plain text in the browser. This is fine for a demo but must never be done in a real application.

## Notes

- Tailwind is pinned to 4.1.18 because later 4.x releases need Node 20.19 or newer.
- `NEXT_DIST_DIR` lets a second dev server run next to your own one (used for automated tests).
