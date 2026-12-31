<img src="static/icon-192.png" alt="" width="72">

# normieshack

Strava, but for coding practice. Solve one problem every morning with a timer, write down the solution, and keep your streak.

![normieshack home: this week's streak, the problem in progress, and the activity feed](docs/home.png)

## How it works

1. **Pick a problem.** The app recommends one every day. You can choose another or add your own.
2. **Record.** There are two timers with adjustable durations: attempt it yourself, then study the solution and rewrite the code.
3. **Save.** Log the result and the key idea. The day counts toward your streak even if you did not finish.
4. **Recall.** Solved problems come back days later, so you can test whether you still remember them.

| Problem and solution editor | Progress and streak calendar |
| --- | --- |
| ![Problem page with timer and code editor](docs/problem.png) | ![12-week chart, streak calendar, and personal records](docs/profile.png) |

## Problems

The app ships with 221 problems for AI Engineer interview prep.

| Track | Count | Source |
| --- | --- | --- |
| Algorithms | 150 | The NeetCode 150 list, with links to each problem |
| SQL | 23 | Picked from LeetCode SQL 50, with links to each problem |
| ML coding | 16 | Written for this app |
| RAG and agents | 16 | Written for this app |
| Interview theory | 16 | Written for this app |

## Running it

You need Node 24, pnpm 11, a [Supabase](https://supabase.com/dashboard) project, and a [Google Cloud](https://console.cloud.google.com) project. Login is Google only.

1. Run the files in `supabase/migrations`, in order, in the Supabase SQL Editor.
2. In [Google Auth Platform](https://console.cloud.google.com/auth/clients), create an OAuth client of type Web application. Set Authorized redirect URIs to `https://<project-ref>.supabase.co/auth/v1/callback`.
3. In Supabase, open Authentication, Sign In / Providers, and enable Google with that Client ID and Client Secret. Turn off the Email provider.
4. In Authentication, URL Configuration, set the Site URL to `http://localhost:5180` and add `http://localhost:5180/auth/confirm` to the Redirect URLs.
5. Install the app:

```bash
git clone https://github.com/Fth87/normieshack.git
cd normieshack
pnpm install
cp .env.example .env
```

Fill in `.env` with the project URL and publishable key, then run:

```bash
pnpm dev
```

Open http://localhost:5180. The Client Secret belongs in Supabase only, never in `.env` or in the code.

### Local Supabase

To run the database on your own machine with Docker, add `http://127.0.0.1:55321/auth/v1/callback` to the Authorized redirect URIs. Then create `supabase/.env`, which git ignores:

```
SUPABASE_AUTH_EXTERNAL_GOOGLE_CLIENT_ID=
SUPABASE_AUTH_EXTERNAL_GOOGLE_SECRET=
```

Run `pnpm db:start` and copy `API_URL` and `PUBLISHABLE_KEY` into `.env`. Note that `supabase db reset` deletes all data.

Every table uses Row Level Security, so an account can only read and change its own data.

## Tech

SvelteKit 3 and Svelte 5, Supabase (Postgres and Google login), Tailwind CSS 4, shadcn-svelte, and Tiptap.

| Location | Contents |
| --- | --- |
| `src/lib/catalog` | Built-in problems per track |
| `src/lib/plan.ts` | Daily plan, streaks, and review schedule |
| `src/lib/timer.ts` | The two timer phases |
| `src/routes/(app)` | Home, Problems, Record, Notes, Profile, and Activities |
| `supabase/migrations` | Tables and access rules |

```bash
pnpm test
pnpm check
```

After changing a table, run `pnpm db:types`.

## Assets

- Icons: [Phosphor Icons](https://phosphoricons.com), MIT license
- Illustrations: [Open Doodles](https://www.opendoodles.com) by Pablo Stanley, CC0, recolored
- Typeface: [Schibsted Grotesk](https://github.com/schibsted/schibsted-grotesk), OFL license
- Google logo on the login button: from the [Google brand guidelines](https://developers.google.com/identity/branding-guidelines)
- The normieshack logo was made for this project

normieshack is not affiliated with Strava, NeetCode, LeetCode, or Google.
