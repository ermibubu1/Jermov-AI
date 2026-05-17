# AI Interview Coach

A full-stack web app for personalized AI mock interviews — built from the AI Interview Coach business plan.

## Features

- **Landing & pricing** — Free, Premium (49 zł), Professional (89 zł), Enterprise tiers
- **User accounts** — Register, sign in, session limits per plan
- **Interview setup** — Job title, description, skills, CV text (paste or upload `.txt`)
- **Live mock interview** — Adaptive AI questions, text + voice answers, optional coaching hints
- **Personalized report** — Score, strengths, improvements, strategies, per-question feedback
- **Dashboard** — History, scores, continue active sessions

## Quick start

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment

Copy the example env file and add your OpenAI key:

```bash
cp .env.example .env
```

Edit `.env`:

```env
OPENAI_API_KEY=sk-your-key-here
AUTH_SECRET=any-long-random-string
```

Without `OPENAI_API_KEY`, the app runs in **demo mode** with scripted questions and sample reports.

### 3. Run locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### 4. Try the flow

1. Click **Get started** and create an account  
2. Go to **New mock interview** and fill in job details + CV  
3. Answer questions by typing or **Speak answer** (Chrome/Edge recommended)  
4. View your **personalized report** when the session ends  

## Tech stack

- [Next.js](https://nextjs.org/) 16 (App Router)
- TypeScript, Tailwind CSS
- OpenAI API (GPT) for questions, follow-ups, and reports
- Web Speech API for voice input/output
- Local JSON file store (`.data/db.json`) — swap for PostgreSQL/Supabase for production

## Production next steps

| Area | Recommendation |
|------|----------------|
| Database | PostgreSQL + Prisma or Supabase |
| Payments | Stripe (PLN subscriptions for Premium/Professional) |
| CV upload | PDF parsing (e.g. pdf-parse) + secure file storage (S3) |
| Auth | OAuth (Google/LinkedIn) via NextAuth or Clerk |
| Hosting | Vercel + environment secrets |
| Security | HTTPS, rate limiting, GDPR-compliant data handling |

## Scripts

- `npm run dev` — development server  
- `npm run build` — production build  
- `npm run start` — run production build  

## License

Private — AI Interview Coach project.
