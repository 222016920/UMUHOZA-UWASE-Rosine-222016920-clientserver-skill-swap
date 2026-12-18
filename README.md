# Skills Swap

A platform where people exchange knowledge: publish what you can teach, find what you want to learn, and request a swap.

Built with Next.js 15 (App Router), React 19, TypeScript and Tailwind CSS 4 on the front end, and Next.js API routes, Prisma and MySQL on the back end.

## Run it

1. Start MySQL (for example from the XAMPP Control Panel).
2. Check `DATABASE_URL` in `.env` (XAMPP default: user `root`, no password). Copy `.env.example` to `.env` on a new machine and set a long random `AUTH_SECRET`.
3. Install, create the tables and load the demo data:

   ```bash
   npm install
   npm run db:deploy      # creates the skills_swap database and tables
   npm run db:seed        # loads demo members, skills and requests (replaces existing data)
   npm run dev
   ```

Open http://localhost:3000.

**Demo account:** `demo@skillsswap.dev` / `demo1234`. The other sample members use the password `password`.

Other database commands: `npm run db:studio` (browse the data in a web UI) and `npm run db:reset` (drop everything, re-create the tables and re-seed).

## Structure

```
app/                     Pages
  api/                   Backend (REST API, see below)
components/              UI components (components/ui = generic primitives)
data/                    Seed data used by prisma/seed.ts; constants.ts is browser-safe
lib/store.tsx            Client state: loads from and saves to the API
lib/api.ts               Fetch wrapper used by the store
lib/validation.ts        Validation rules shared by the forms and the API (zod)
lib/server/              Server-only code: database client, sessions, helpers
prisma/schema.prisma     Database schema
prisma/seed.ts           Demo data loader
types/index.ts           Shared types
```

## API

| Method | Path | Who | What |
| --- | --- | --- | --- |
| POST | /api/auth/register | anyone | Create an account and log in |
| POST | /api/auth/login | anyone | Log in |
| POST | /api/auth/logout | anyone | Log out |
| GET | /api/auth/me | anyone | The logged-in member, or null |
| GET | /api/skills | anyone | All skills with their providers |
| POST | /api/skills | member | Publish a skill |
| PATCH / DELETE | /api/skills/:id | owner | Edit or delete a skill |
| GET | /api/requests | member | Requests you sent or received |
| POST | /api/requests | member | Request an exchange |
| PATCH | /api/requests/:id | involved member | Accept or reject (receiver), or complete |
| DELETE | /api/requests/:id | sender | Withdraw a pending request |
| PATCH | /api/profile | member | Update your profile |

## Security

- Passwords are hashed with bcrypt. Login takes the same time whether or not the email exists.
- Sessions are signed tokens in an HttpOnly, SameSite cookie, so page scripts can't read them. The cookie is marked Secure in production.
- Every API route validates its input and checks permissions on the server: you can only change your own skills and profile, and only the receiver can accept or reject a request.
- Other members never see your email address.
- Not included yet: email verification, password reset and rate limiting on login.

## Notes

- Tailwind is pinned to 4.1.18 because later 4.x releases need Node 20.19 or newer.
- `NEXT_DIST_DIR` lets a second dev server run next to your own one (used for automated tests).
