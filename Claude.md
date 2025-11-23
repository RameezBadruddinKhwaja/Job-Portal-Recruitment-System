# Job Portal & Recruitment System

## Overview

Production-ready job portal with ATS features, resume parsing, employer dashboards, interview scheduling, and AI-powered candidate screening and ranking.

## Stack

* Next.js (App Router) + TypeScript
* Shadcn UI + Tailwind CSS
* Express.js (Vercel-friendly serverless)
* Supabase (Auth, Postgres, Storage)
* Python FastAPI for AI resume parsing, ranking, and interview question generation

## Theme & UI

* Clean, corporate style with filterable job listings and candidate cards
* Kanban for ATS pipeline

## Core Features

* Job postings and search
* Candidate profiles with resume upload & parsing
* Employer dashboard & job management
* ATS pipeline (shortlist, interview, hire)
* Interview scheduler (calendar integration)
* Notifications & email templates
* AI: resume parse & ranking, interview question generator, auto-screening

## Pages / Routes

* `/jobs` — Job list
* `/job/[id]` — Job detail
* `/candidate/[id]` — Candidate profile
* `/employer/dashboard` — Employer tools
* `/ats` — Pipeline management

## Database Schema (Supabase)

* `jobs`
* `applications`
* `candidates`
* `resumes`
* `employers`
* `interviews`
* `notes`

## Backend Structure (Vercel Compatible)

```
/api
  index.ts
  jobs.ts
  applications.ts
  candidates.ts
  ats.ts
  ai.ts
```

### Express Example

```
import express from 'express'
import serverless from 'serverless-http'

const app = express()
app.use(express.json())

app.post('/apply', async (req, res) => {})

export const handler = serverless(app)
```

## AI Integration

### Python FastAPI

* `/parse-resume` → extract skills, experience, education
* `/rank-candidates` → score candidates vs job
* `/generate-questions` → role-specific interview questions

## Deployment

* Next.js & Express → Vercel
* AI microservice → Render/Railway
* Supabase → managed DB

## Environment Variables

* SUPABASE_URL
* SUPABASE_SERVICE_ROLE
* SUPABASE_ANON_KEY
* AI_API_URL
* AI_API_KEY

## Claude Tasks

* Generate resume parsing pipelines
* Scaffold ATS Kanban UI
* Create sample job & candidate seed data

## Production Checklist

* Resume file scanning for malware
* Secure storage & RLS for candidate data
* Email delivery setup (SendGrid)
* GDPR/Privacy compliance for candidate data

---

Job portal file ready. Agla SaaS CRM banao?
