# Kukkaro

Track your expenses and monthly budgets in euros. *Kukkaro* is Finnish for a purse.

**Live demo:** https://esafi23.github.io/Expense-Tracker/ (press **Try the demo**, no sign-up needed)

## Features

- Sign up with email and password, or try a private demo account with sample data
- Add, edit and delete expenses with amount, description, category and date
- Monthly view with a spending bar against your total budget
- Budget per category, with a warning colour when a category goes over
- Browse earlier months, with the month kept in the URL
- Download a month as CSV that opens correctly in Excel with Finnish settings
- Every user sees only their own data, enforced by the database

## Tech stack

| Area | Choice |
| --- | --- |
| Frontend | React 19, TypeScript, CSS Modules |
| Data fetching | TanStack Query (caching, mutations, cache invalidation) |
| Backend | Supabase: PostgreSQL, Auth and the auto-generated REST API |
| Security | Row level security policies in Postgres |
| Tests | Vitest and React Testing Library |
| Build and deploy | Vite, GitHub Actions to GitHub Pages |

## How the data is protected

There is no custom server. The browser talks to Supabase's REST API with a public key, so the
database itself has to decide who can see what. The schema is in
[`supabase/migrations`](supabase/migrations):

- **Row level security** is on for both tables. Each policy checks `auth.uid() = user_id`, so a
  user can only read, add, change or delete their own rows. The update policies also have a
  `with check`, so nobody can move a row to another user.
- **`user_id` defaults to `auth.uid()`**, so the app never sends a user id that could be faked.
- **Signed-out visitors get no access at all**: the tables are granted to the `authenticated`
  role only.
- **Constraints in the database**, not just in the form: amounts must be positive and stored in
  cents, descriptions are 1 to 80 characters, and categories are an enum.
- **Demo accounts** use Supabase anonymous sign-in, so every visitor gets their own private data.

## Decisions worth explaining

- **Money in cents.** `0.1 + 0.2` isn't `0.3` in JavaScript, so amounts are integers in cents
  everywhere and only formatted at the edge with `Intl.NumberFormat('fi-FI')`.
- **Invalidate instead of patching the cache.** After a change the app refetches the affected
  queries. Editing a date can move an expense to another month, so all cached months are refreshed.
- **The data layer is one module** (`src/api/expenses.ts`). It maps database rows (snake_case) to
  app types (camelCase), and the component tests mock it, so they run without a network.
- **Native `<dialog>`** for editing, which gives focus trapping and Escape to close for free.

## Run locally

1. Create a free project at [supabase.com](https://supabase.com) and run the SQL in
   `supabase/migrations` in its SQL editor.
2. In Authentication settings, turn on anonymous sign-ins if you want the demo button to work.
3. Copy `.env.example` to `.env.local` and fill in the project URL and publishable key.

```bash
npm install
npm run dev
```

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm test` | Run the tests once |
| `npm run lint` | Lint with oxlint |
| `npm run typecheck` | Type check the project |
| `npm run build` | Build for production into `dist/` |

Every push to `main` runs lint, type check, tests and build on GitHub Actions, then deploys to
GitHub Pages. The Supabase URL and publishable key come from the repository's Actions variables.

## Author

Eshaq Safi, Full-Stack Developer (frontend focus) · [GitHub](https://github.com/esafi23) · [LinkedIn](https://www.linkedin.com/in/eshaq-safi)
