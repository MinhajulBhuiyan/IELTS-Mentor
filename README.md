# IELTS Mentor

AI-powered IELTS preparation app. Not affiliated with or endorsed by the official IELTS test or its owners.

- `frontend/` – Next.js app (Vercel project `ielts-mentor-web`)
- `backend/` – FastAPI app (Vercel project `ielts-mentor-api`)

## Milestone 1: run locally

### 1. Supabase database (one-time)
1. Go to https://supabase.com, sign in, **New project**. Pick a name, a region near you, and a strong database password. Save the password in your password manager (not in chat).
2. When the project is ready, click **Connect** at the top of the project page.
3. Choose the **Transaction pooler** (port **6543**) and copy the connection string.
4. In `backend/`, copy `.env.example` to `.env` and paste into `DATABASE_URL`. Replace `[YOUR-PASSWORD]` with your password. Make the start of the line `postgresql+psycopg://` (the app also fixes `postgresql://` for you).

### 2. Backend
```
cd backend
/opt/homebrew/bin/python3.12 -m venv .venv      # already done on the dev machine
.venv/bin/pip install -r requirements-dev.txt
.venv/bin/pytest                                 # tests (no database needed)
.venv/bin/alembic upgrade head                   # creates the essays table in Supabase
.venv/bin/uvicorn app.main:app --reload          # http://localhost:8000/docs
```

### 3. Frontend
```
cd frontend
cp .env.example .env.local     # already done on the dev machine
npm install
npm run dev                    # http://localhost:3000
```

## Deploy (Vercel)
See the steps given in chat; short version:
- Two Vercel projects from this one GitHub repo. Root Directory: `frontend` for `ielts-mentor-web`, `backend` for `ielts-mentor-api`.
- API project env vars: `DATABASE_URL` (pooler string), `CORS_ORIGINS` (the web project's URL).
- Web project env var: `NEXT_PUBLIC_API_URL` (the API project's URL).

## Frontend map (Tailwind + App Router)
- `app/(app)/…` pages with the sidebar: Dashboard, Listening, Reading, Writing, Speaking, Mock Tests, AI Tutor, Vocabulary, Grammar, Progress, Settings.
- `app/(exam)/…` focused full-screen exam routes (no sidebar): `/listening/test/[id]`, `/reading/test/[id]`, `/writing/write/[promptId]`, `/speaking/session`, `/mock/run`.
- `lib/api.ts` is the only code that talks to the backend (essays). `lib/services/*` are the places to plug in future AI endpoints.
- `lib/content/*` holds the original demo tests, prompts, vocabulary and grammar.
- Practice attempts, drafts, vocabulary and speaking sessions are stored in the browser (localStorage) until accounts exist.
