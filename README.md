# NyayaSetu — AI-Powered Law Education & Student Development Platform

**Positioning:** *"Your Entire Law Degree. One Intelligent Learning Platform."*

NyayaSetu is a full-stack Indian LawTech web application uniting three connected experiences under one authentication and relational database system:
1. **Public Marketing Website (`/`, `/about`, `/features`, `/programmes`, `/ai-professor`, `/exam-prep`, `/legal-research`, `/career-development`, `/pricing`, `/contact`, `/login`, `/signup`)**
2. **Student Web Application (`/app/*`)** — Law School Foundation, Degree Syllabus Explorer, Subjects & Lessons, AI Law Professor (RAG), Practice & Mock Exams, AI Answer Evaluator, Case Law Learning Lab, Legal Knowledge Hub, AI Moot Court & Drafting, Study Planner, Career Hub, and Moderated Community.
3. **Admin & Faculty Portal (`/admin`)** — Role-based access control (`ADMIN`, `FACULTY`) for managing universities, subjects, community moderation, and audit logs.

## Tech Stack
- **Frontend:** Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS v4, Lucide Icons
- **Backend & Auth:** Next.js Route Handlers, Zod validation, `bcryptjs`, `jose` HTTP-only JWT sessions, RBAC
- **Database:** Prisma ORM (`prisma/schema.prisma`) configured for local SQLite (`dev.db`) out of the box; switch `provider = "postgresql"` and `DATABASE_URL` for managed PostgreSQL in production.

## Quick Start
```bash
npm install
npx prisma db push
npx tsx prisma/seed.ts
npm run dev
```

## Demo Accounts (Seeded)
- **Student:** `student@nyayasetu.in` / `Student@123`
- **Faculty:** `faculty@nyayasetu.in` / `Faculty@123`
- **Admin:** `admin@nyayasetu.in` / `Admin@123`

## Environment Variables
See `.env.example`. When `OPENAI_API_KEY` is not set, the AI Law Professor and AI Answer Evaluator run in clearly labelled **Verified Legal Demo Mode**, retrieving real statutory and judgment records from the database without fabricating citations.
