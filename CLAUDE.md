# Project: IELTS Mentor

AI-powered IELTS preparation web app (Academic and General Training), covering
Writing, Speaking, Reading and Listening. Grows out of an earlier idea, SpeakWise AI.
The owner is new to PostgreSQL and deployment: explain each setup step simply and
say exactly what they must click or copy themselves.

## Stack
- Frontend: Next.js, React, TypeScript (Vercel project: ielts-mentor-web) in `frontend/`
- Backend: Python 3.12, FastAPI, SQLAlchemy, psycopg 3, Alembic (Vercel project: ielts-mentor-api) in `backend/`
- Database, login, file storage: Supabase (PostgreSQL)
- One GitHub repo (MinhajulBhuiyan/IELTS-Mentor) with separate frontend and backend folders
- AI: hosted LLM behind one interface so the provider can be swapped. Gemini API in
  development; model name comes from an env var.
- Later, for speaking: Azure Speech pronunciation assessment

Do NOT add Qdrant, PyTorch, Transformers, spaCy, local Whisper or Ollama.

## Technical rules
- Connect through the Supabase transaction pooler, with SQLAlchemy NullPool and `prepare_threshold=None`.
- All schema changes go through Alembic migrations.
- Secrets live in `.env` (gitignored) with a `.env.example`. Never put secret keys in frontend code.
- Audio goes from the browser straight to Supabase Storage (Vercel body-size limits).
  The backend receives only the file path.

## Product rules
- Writing and Speaking bands are always labelled as estimates, never official IELTS results.
- Show a visible note that the app is not affiliated with or endorsed by the official IELTS test or its owners.
- Use only original or openly licensed practice questions.

## Milestones
1. Submit an essay, save it, list saved essays. Run locally, then deploy. Test data only (no login).
2. Login with Supabase Auth. Each user sees only their own data, enforced in the backend and with row level security.
3. Writing feedback: estimated band for each of the four official criteria, sentence-level
   corrections with reasons, returned as validated JSON.
4. Evaluation script comparing estimated bands with human-rated essays provided by the owner
   (mean absolute error, quadratic weighted kappa).

Speaking, Reading, Listening and the study plan come later. Don't build them yet.

## How to work
- Do one milestone at a time. Test it, tell the owner how to check it themselves, and stop.
- Check current official docs before using Supabase, Vercel or Gemini setup steps.
- Never ask the owner to paste passwords or API keys into the chat. Tell them where to put them.
- Ask when something is unclear.
- Git: only the first commit was pushed by Claude. After that, the owner commits and pushes manually. Never push again.

## Decisions
- Essay form: prompt field + Academic/General selector + Task 1/Task 2 selector + essay text.
- Backend pinned to Python 3.12 (3.14 is installed but package support is uncertain).
