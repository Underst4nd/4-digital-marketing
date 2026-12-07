# Sovannita Touch Portfolio & Private Admin CMS

A production-quality personal developer portfolio and private Admin CMS built with **Next.js App Router**, **React**, **TypeScript**, **Tailwind CSS**, **Supabase (PostgreSQL, Auth, Storage, RLS)**, **Zod**, and **React Hook Form**.

## Features

- **Public Portfolio** (`/`): Recreated from `design-reference/WEB.pdf` with seven sections — Home, About, Education & Certificates, Projects, Experience, Skills, and Contact.
- **Private Admin CMS** (`/admin`): Protected by Next.js middleware, server-side Supabase Auth session verification (`getUser()`), and `admin_users` authorization checks.
  - Manage Profile (including Avatar & Resume PDF uploads), Contact Information, Education, Certificates, Projects (with image uploads), Experiences, Skills, Languages, Social Links, and Contact Messages Inbox.
  - Supports Draft/Published visibility and Zod server-side validation.

## Local Setup

1. Install dependencies:
   ```bash
   cd Sovannita-Portfolio
   npm install
   ```

2. Create `.env.local` from `.env.example`:
   ```bash
   cp .env.example .env.local
   ```
   Fill in your Supabase project values:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `ADMIN_EMAIL`

3. Apply Supabase SQL migrations in the Supabase SQL Editor (in order):
   1. `supabase/migrations/001_initial_schema.sql`
   2. `supabase/migrations/002_rls_policies.sql`
   3. `supabase/migrations/005_experience_categories.sql`
   4. `supabase/seed.sql`
   5. `supabase/migrations/003_contact_social_links.sql`
   6. `supabase/migrations/004_social_platforms.sql`
   7. `supabase/migrations/006_admin_users_select_grant.sql`

   For an existing project, run `003_contact_social_links.sql` after the earlier
   schema and seed scripts to add the Contact social links and update legacy defaults.
   Then run `004_social_platforms.sql` to enable the additional platform types.
   Run `006_admin_users_select_grant.sql` so authenticated users can read their own
   `admin_users` row under the existing RLS policy.

4. Create each authorized Admin user in Supabase:
   - In **Authentication → Providers → Email**, disable public sign-ups (**Allow new users to sign up** = OFF).
   - In **Authentication → Users**, create each admin user and copy each `User UID`.
   - Run in SQL Editor for every account:
     ```sql
     INSERT INTO public.admin_users (user_id, email)
     VALUES ('YOUR_USER_UID', 'admin-email@example.com');
     ```

5. Configure **Authentication → URL Configuration** in Supabase:
   - Set **Site URL** to the production site URL.
   - Add the production site URL with `/**` and `http://localhost:3000/**` to **Redirect URLs** so confirmation and password reset links work in production and local development.

6. Run locally:
   ```bash
   npm run dev
   ```

## Verification Scripts

```bash
npx tsc --noEmit
npm run lint
npm run build
npm run test:db
npm run test:auth
npm run test:crud
```

## Deploying to Vercel

1. Push the repository to GitHub (`.gitignore` excludes `.env.local` and `node_modules`).
2. Import the repository in **Vercel** and set **Root Directory** to `Sovannita-Portfolio`.
3. Add Environment Variables in Vercel Project Settings:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `ADMIN_EMAIL`
4. Deploy.
