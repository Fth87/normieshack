<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/banner-dark.png">
  <img src="docs/banner-light.png" alt="normieshack: one coding problem every morning, for 365 days">
</picture>

normieshack is a coding practice tracker that works like Strava. Solve one problem every morning with a timer, write down the solution, and keep your streak.

**[Open the app](https://normieshack.pages.dev)** · [Connect an AI app](#connect-an-ai-app) · [Problems](#problems) · [Run your own](#run-your-own) · [Development](#development)

![Home page with this week's streak, the problem in progress, and the activity feed](docs/home.png)

## How it works

1. **Pick a problem.** The app recommends one every day and favors topics that need work. You can filter by topic, choose another problem, or add your own.
2. **Record.** Two timers with adjustable durations: attempt it yourself, then study the solution and rewrite the code.
3. **Save.** Log the result and the key idea. The day counts toward your daily and weekly streaks even if you did not finish. Finished problems get an image sized for Instagram or WhatsApp Stories.
4. **Recall.** Solved problems come back days later, so you can test whether you still remember them.

| Problem and solution editor | Progress and streak calendar |
| --- | --- |
| ![Problem page with a timer and a code editor](docs/problem.png) | ![12-week chart, streak calendar, and personal records](docs/profile.png) |

## Connect an AI app

normieshack has an [MCP](https://modelcontextprotocol.io) server at `https://normieshack.pages.dev/mcp`. Claude and other AI apps can use it to look up today's problem and your progress, search problems, log practice, and read or add notes.

In the app, open the profile menu and choose **Connect an AI app** for the steps. You log in and approve each app, and you can disconnect it on the same page. Connected apps can never delete your data.

## Problems

612 problems for AI Engineer interview prep. 444 of them are Easy, enough for a new one every day of the year. The track changes with the day of the week, and every problem has a topic, such as Dynamic programming, Stack, or Joins.

| Track | Easy | Medium | Hard | Source |
| --- | --: | --: | --: | --- |
| Algorithms | 228 | 101 | 21 | NeetCode 150 and free Easy problems on LeetCode |
| SQL | 55 | 12 | 1 | Free database problems on LeetCode |
| ML coding | 57 | 8 | 3 | 52 on Deep-ML, 16 written for this app |
| RAG and agents | 52 | 8 | 4 | Written for this app |
| Interview theory | 52 | 8 | 2 | Written for this app |

Problems from other sites are stored as a title and a link. You solve them on the original site, which may ask you to sign in.

## Run your own

You need Node 24, pnpm 11, and free accounts on [Supabase](https://supabase.com/dashboard) and [Google Cloud](https://console.cloud.google.com). Google is the only way to log in.

```bash
git clone https://github.com/Fth87/normieshack.git
cd normieshack
pnpm install
cp .env.example .env
```

Set up the two services once, fill in `.env` with your Supabase project URL and publishable key, then start the app on http://localhost:5180:

```bash
pnpm dev
```

<details>
<summary><b>Set up Supabase and Google login</b></summary>

1. Run the files in `supabase/migrations`, in order, in the Supabase SQL Editor.
2. In [Google Auth Platform](https://console.cloud.google.com/auth/clients), create an OAuth client of type Web application. Set Authorized redirect URIs to `https://<project-ref>.supabase.co/auth/v1/callback`.
3. In Supabase, open Authentication, Sign In / Providers, and enable Google with that Client ID and Client Secret. Turn off the Email provider.
4. In Authentication, URL Configuration, set the Site URL to `http://localhost:5180` and add `http://localhost:5180/auth/confirm` to the Redirect URLs.

5. Optional, for AI apps: in Authentication, OAuth Server, enable the server, set the Authorization Path to `/oauth/consent`, and allow dynamic client registration.

The Client Secret belongs in Supabase only, never in `.env` or in the code.

</details>

<details>
<summary><b>Use a local Supabase instead</b></summary>

With Docker running, add `http://127.0.0.1:55321/auth/v1/callback` to the Authorized redirect URIs of your Google client. Then create `supabase/.env`, which git ignores:

```
SUPABASE_AUTH_EXTERNAL_GOOGLE_CLIENT_ID=
SUPABASE_AUTH_EXTERNAL_GOOGLE_SECRET=
```

Run `pnpm db:start` and copy `API_URL` and `PUBLISHABLE_KEY` into `.env`. Note that `supabase db reset` deletes all data.

</details>

<details>
<summary><b>Deploy to Cloudflare Workers</b></summary>

```bash
pnpm exec cf auth login
pnpm run deploy
```

The build reads `.env`, so the deployed app uses the same Supabase project. Add `https://<your-address>/auth/confirm` to the Redirect URLs in Supabase, and set the Site URL to your address.

</details>

## Development

Built with SvelteKit 3 and Svelte 5, Supabase (Postgres and Google login), Tailwind CSS 4, shadcn-svelte, and Tiptap. It runs on Cloudflare Workers.

| Location | Contents |
| --- | --- |
| `src/lib/catalog` | Built-in problems per track |
| `src/lib/plan.ts` | Daily plan, weak topics, streaks, and review schedule |
| `src/lib/share-card.ts` | Draws the Story image |
| `src/lib/server/mcp.ts` | Tools for AI apps |
| `src/lib/timer.ts` | The two timer phases |
| `src/routes/(app)` | Home, Problems, Record, Notes, Profile, and Activities |
| `supabase/migrations` | Tables and access rules |
| `pages/_worker.js` | Forwards normieshack.pages.dev to the Worker |

```bash
pnpm test
pnpm check
```

After changing a table, run `pnpm db:types`. Commits follow [Conventional Commits](https://www.conventionalcommits.org).

Every table uses Row Level Security, so an account can only read and change its own data. Connected AI apps use the same rules, without delete.

## Credits

- Icons: [Phosphor Icons](https://phosphoricons.com), MIT license
- Illustrations: [Open Doodles](https://www.opendoodles.com) by Pablo Stanley, CC0, recolored
- Typeface: [Schibsted Grotesk](https://github.com/schibsted/schibsted-grotesk), OFL license
- Google logo on the login button: from the [Google brand guidelines](https://developers.google.com/identity/branding-guidelines)
- The normieshack logo was made for this project

normieshack is not affiliated with Strava, NeetCode, LeetCode, Deep-ML, or Google.
