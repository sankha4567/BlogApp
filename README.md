# BlogHub

A full-stack blogging platform built with **Next.js 16 (App Router)**, **React 19**, **Supabase**, and **Tailwind CSS 4**. Users can sign up, publish markdown posts with cover images and tags, like and comment on others' posts, and admins get a dashboard for moderation.

## Features

- Email/password and Google OAuth authentication (Supabase Auth)
- Create, edit, and soft-delete posts with markdown content, cover image upload, and tag support
- Likes and nested comments
- Search and tag-filtered feed with pagination
- User profile pages with post history
- Admin dashboard: stats, post moderation (role-based access)
- Light/dark theme toggle
- Row-Level Security enforced at the database layer

## Tech Stack

| Layer          | Tech                                                           |
| -------------- | -------------------------------------------------------------- |
| Framework      | Next.js 16 (App Router), React 19, TypeScript                  |
| Styling        | Tailwind CSS 4, `next-themes`                                  |
| Backend/DB     | Supabase (Postgres, Auth, Storage)                             |
| Validation     | Zod                                                            |
| Content        | `react-markdown`, `isomorphic-dompurify` (sanitization)        |
| Testing        | Vitest + Testing Library (unit), Playwright (e2e)              |

## Project Structure

```
bloghub/
├── src/
│   ├── app/                   # Next.js App Router
│   │   ├── admin/dashboard/   # Admin-only moderation UI
│   │   ├── api/               # Route handlers (auth, posts, comments, admin, search, users)
│   │   ├── feed/              # Main post feed
│   │   ├── posts/             # Post detail + new post pages
│   │   ├── profile/           # User profile
│   │   ├── search/            # Search results
│   │   ├── login/, signup/    # Auth pages
│   │   ├── layout.tsx         # Root layout
│   │   └── page.tsx           # Redirects to /feed
│   ├── components/            # Reusable React components (Navbar, PostCard, etc.)
│   ├── lib/                   # Supabase clients, helpers, SQL schema
│   ├── middleware.ts          # Auth session middleware
│   ├── test/                  # Unit and e2e tests
│   └── types/                 # Shared TypeScript types
├── public/                    # Static assets
├── playwright.config.ts
├── vitest.config.ts
├── next.config.ts
└── package.json
```

## Getting Started

### Prerequisites

- Node.js 20+
- A Supabase project (free tier works)

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Copy `.env.example` to `.env.local` and fill in your Supabase credentials:

```bash
cp .env.example .env.local
```

Required variables:

| Variable                                       | Description                                           |
| ---------------------------------------------- | ----------------------------------------------------- |
| `NEXT_PUBLIC_SUPABASE_URL`                     | Your Supabase project URL                             |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY` | Supabase publishable key                              |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY`                | Supabase anon key                                     |
| `SUPABASE_SERVICE_ROLE_KEY`                    | Supabase service role key (server-side only)         |
| `SUPABASE_AUTH_EXTERNAL_GOOGLE_CLIENT_ID`      | Google OAuth client ID                                |
| `SUPABASE_AUTH_EXTERNAL_GOOGLE_CLIENT_SECRET`  | Google OAuth client secret                            |
| `NEXT_PUBLIC_ADMIN_EMAIL`                      | Email granted admin role on first sign-in             |

### 3. Set up the database

Run the SQL schema in your Supabase SQL editor:

```
src/lib/supabase-schema.sql
```

This creates the `profiles`, `posts`, `likes`, and `comments` tables with indexes and Row-Level Security policies.

### 4. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Scripts

| Command                   | Description                      |
| ------------------------- | -------------------------------- |
| `npm run dev`             | Start the dev server             |
| `npm run build`           | Production build                 |
| `npm start`               | Run the production build         |
| `npm run lint`            | ESLint                           |
| `npm test`                | Vitest watch mode                |
| `npm run test:run`        | Vitest single run                |
| `npm run test:coverage`   | Vitest with coverage             |
| `npm run test:e2e`        | Playwright e2e tests             |
| `npm run test:e2e:ui`     | Playwright interactive UI        |
| `npm run test:e2e:report` | Open the last Playwright report  |

## Deployment

The project is ready to deploy on Vercel. Add the same environment variables in the Vercel project settings and connect the repository.

## License

MIT
