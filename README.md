# Goal Tracker

A production-quality personal goal and plan tracking application built with React, TypeScript, and Supabase.

## Tech Stack

- **Frontend**: React 18 + Vite + TypeScript (strict mode)
- **Styling**: Tailwind CSS (dark mode default)
- **State**: Zustand
- **Backend/Database**: Supabase (Postgres + Auth + RLS)
- **Forms**: React Hook Form + Zod validation
- **Routing**: React Router v6
- **Charts**: Recharts
- **Drag & Drop**: @dnd-kit/core

## Getting Started

### 1. Supabase Setup

1. Go to [supabase.com](https://supabase.com) and create a new account (or sign in)
2. Click "New Project"
3. Fill in:
   - **Project name**: `goal-tracker` (or your preference)
   - **Database Password**: Generate a strong password (save it securely)
   - **Region**: Choose closest to you
4. Click "Create new project" (takes ~2 minutes)
5. Once ready, go to **Project Settings** → **API**
6. Copy:
   - **Project URL** (looks like `https://xxxxx.supabase.co`)
   - **anon/public key** (starts with `eyJ...`)

### 2. Environment Setup

1. Copy `.env.example` to `.env.local`:
   ```bash
   cp .env.example .env.local
   ```

2. Fill in your Supabase credentials in `.env.local`:
   ```
   VITE_SUPABASE_URL=https://xxxxx.supabase.co
   VITE_SUPABASE_ANON_KEY=eyJ...
   ```

### 3. Database Migration

1. In Supabase dashboard, go to **SQL Editor**
2. Click "New query"
3. Copy the entire contents of `supabase/migrations/001_initial_schema.sql`
4. Paste into the SQL editor
5. Click "Run" (bottom right)
6. You should see "Success. No rows returned" — the schema is now live

### 4. Install & Run

```bash
pnpm install
pnpm run dev
```

Open [http://localhost:5173](http://localhost:5173)

## Project Structure

```
src/
├── components/       # UI components organized by feature
│   ├── ui/          # Reusable primitives (Button, Input, Card, etc.)
│   ├── goals/       # Goal-specific components
│   ├── milestones/  # Milestone components
│   ├── tasks/       # Task components
│   ├── checkin/     # Daily check-in flow
│   ├── dashboard/   # Dashboard widgets
│   └── layout/      # App shell, navigation
├── hooks/           # Custom React hooks (useGoals, useTasks, etc.)
├── lib/
│   ├── api/         # Supabase data access layer
│   ├── supabase.ts  # Supabase client singleton
│   └── utils.ts     # Shared utilities
├── stores/          # Zustand stores (auth, UI state)
├── schemas/         # Zod validation schemas
├── types/           # TypeScript type definitions
├── pages/           # Route-level page components
├── router.tsx       # React Router configuration
└── main.tsx         # App entry point
```

## Features

### v1 (Current)
- ✅ Authentication (email + OAuth via Supabase)
- ✅ Goal CRUD with categories, priority, status
- ✅ Milestones (ordered, drag-to-reorder)
- ✅ Tasks (linked to milestones or goals)
- ✅ Daily check-in (mood, confidence, notes, task completion)
- ✅ Dashboard (progress charts, streak tracking, upcoming deadlines)
- ✅ Dark mode by default
- ✅ Fully responsive (mobile-optimized for daily check-ins)

### v1.5 (Planned)
- Recurring tasks
- Weekly review flow
- Email digest notifications
- Archive/history view
- Data export (CSV/JSON)

## Development

### Type Checking
```bash
npm run build  # or tsc --noEmit
```

### Code Quality
- TypeScript strict mode enabled
- All Supabase calls isolated in `lib/api/`
- Zod schemas for runtime validation
- RLS policies enforce data isolation per user

## Database Schema

6 tables with full RLS:
- **categories** — user-defined labels (5 defaults seeded on signup)
- **goals** — core entity with priority/status
- **milestones** — ordered sub-goals
- **tasks** — actionable items (can belong to milestone or goal)
- **progress_logs** — daily check-ins (unique per user/goal/day)
- **progress_log_tasks** — links check-ins to completed tasks

See `supabase/migrations/001_initial_schema.sql` for full schema.

## License

Private project — not open source (yet).
