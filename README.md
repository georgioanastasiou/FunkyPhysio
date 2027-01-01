This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
# FunkyPhysio

## Exercise library

A private library where the physio ticks exercises into a basket and sends a client a
link. The client opens it with no login and sees only those exercises.

| Route | Who | What |
|---|---|---|
| `/admin/login` | public | Sign in |
| `/admin`, `/admin/basket`, `/admin/programs`, `/admin/exercises/…` | admin | Library, basket, sent links, editing |
| `/p/<token>`, `/p/<token>/<n>` | anyone with the link | Client program and player |

### Set up on your machine

1. Variables go in `.env.local` (names are listed in `.env.example`).
2. `DATABASE_URL`: `neon env pull -e DATABASE_URL --file .env.local` (the project is linked to the `dev` branch).
3. `npm run db:migrate` then `npm run db:seed` (sample exercises; review them before real use).
4. `npm run admin:password` in your own terminal. It sets your email, password hash and session secret.
5. `npm run dev`, then open <http://localhost:3000/admin>.

### Video (Bunny Stream)

Paid service with a monthly minimum; the app works without it and shows a placeholder.

1. Create a video library and upload videos in the Bunny dashboard.
2. In the library's **Security** settings, turn on embed view token authentication, and add
   your domains (and `localhost` for testing) to the allowed domains.
3. Set `BUNNY_LIBRARY_ID` and `BUNNY_TOKEN_KEY` (the "Token authentication key" on that page).
4. Run `npm run bunny:key` in your own terminal and paste the library **API Key**. Videos are
   then uploaded with the **Upload video** button on the exercise form; the file goes straight
   from your device to Bunny. **Remove video** detaches it from the exercise (it stays in Bunny).
   Playback links expire after one hour.

### Going live

1. Create the tables in the Neon `production` branch: run `npm run db:migrate` with
   `DATABASE_URL` set to the production connection string. Seed only if you want the samples.
2. In Vercel, set `DATABASE_URL` (production branch), `ADMIN_EMAIL`, `ADMIN_PASSWORD_HASH`,
   `SESSION_SECRET` (a new one) and the Bunny variables (including `BUNNY_API_KEY` for upload).
3. Review the exercises and add cues.
4. Merge the branch and deploy.

### Changing the database

Edit `src/server/exercises/schema.ts`, then `npm run db:generate` and `npm run db:migrate`.

### Backups

`npm run db:backup` writes every table to `backups/` (ignored by Git). The files contain
client first names, so keep them private.

### Privacy notes

- Only the client's first name is stored. Ticks on the client page stay in the client's browser.
- `/p/*` sends no referrer, is not indexed and loads no analytics. It does load the site's Google Fonts.
- The app does not log link tokens, but **the hosting request logs will include `/p/<token>`**.
  Revoke a link if it may have leaked.
- A first name plus a named set of exercises may count as health data under GDPR. Check this
  before using it with real clients.

### Tests

`npm test` covers link access, expiry, revocation and admin sign-in, using an in-memory database.
