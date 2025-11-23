# Job Portal & Recruitment System

A full-stack, production-ready job portal with AI-powered features, applicant tracking system (ATS), resume parsing, and advanced candidate screening.

## Features

### For Job Seekers
- 🔍 **Smart Job Search** - Advanced filtering by location, type, experience level, and skills
- 📄 **Resume Upload & Parsing** - AI-powered resume parsing to auto-fill profiles
- 🎯 **AI Matching** - Get matched with jobs that fit your skills
- 📊 **Application Tracking** - Track your applications across different stages
- ⭐ **Save Jobs** - Bookmark interesting positions for later

### For Employers
- 📝 **Job Posting** - Create detailed job listings with requirements and benefits
- 🎯 **ATS Kanban Board** - Visual pipeline to manage candidates (Applied → Hired)
- 🤖 **AI Candidate Ranking** - Automatic scoring and ranking of applicants
- 📅 **Interview Scheduling** - Schedule and manage interviews
- 📈 **Analytics Dashboard** - Track job performance and application metrics
- 💬 **Candidate Notes** - Add private notes and feedback

### AI Features
- **Resume Parsing** - Extract skills, experience, education from PDFs
- **Candidate Scoring** - AI-powered matching against job requirements
- **Interview Questions** - Generate role-specific interview questions
- **Skill Analysis** - Analyze skill gaps and matches

## Tech Stack

### Frontend
- **Next.js 15** - App Router with Server Components
- **TypeScript** - Type-safe development
- **Tailwind CSS** - Utility-first styling
- **Shadcn UI** - High-quality React components
- **Radix UI** - Accessible component primitives

### Backend
- **Supabase** - PostgreSQL database, authentication, storage
- **Express.js** - Serverless API routes (Vercel compatible)
- **FastAPI** (Python) - AI microservice for resume parsing and ranking

### Database
- **PostgreSQL** - Relational database with full-text search
- **Row Level Security** - Fine-grained access control
- **Real-time subscriptions** - Live updates

### Deployment
- **Vercel** - Next.js frontend and API routes
- **Render/Railway** - Python AI service
- **Supabase Cloud** - Managed database and auth

## Getting Started

### Prerequisites
- Node.js 18+ and npm/yarn
- Python 3.11+
- Supabase account
- Vercel account (for deployment)

### Installation

1. **Clone the repository**
```bash
git clone https://github.com/yourusername/job-portal.git
cd job-portal
```

2. **Install dependencies**
```bash
npm install
```

3. **Set up environment variables**
```bash
cp .env.example .env
```

Edit `.env` with your credentials:
```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

# AI Service
AI_API_URL=http://localhost:8000
AI_API_KEY=your_secret_api_key

# Email (Resend)
RESEND_API_KEY=your_resend_api_key
EMAIL_FROM=noreply@yourdomain.com

# App
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

4. **Set up Supabase**

Create a new Supabase project, then run the SQL migrations:

```bash
# Copy the contents of supabase/schema.sql to Supabase SQL Editor
# Then run supabase/rls-policies.sql
```

5. **Start the development server**
```bash
npm run dev
```

The app will be available at `http://localhost:3000`

6. **Start the AI service** (in a separate terminal)
```bash
cd ai-service
pip install -r requirements.txt
python main.py
```

The AI service will be available at `http://localhost:8000`

## Database Schema

### Core Tables
- `users` - User authentication and roles
- `candidates` - Job seeker profiles
- `employers` - Company profiles
- `jobs` - Job postings
- `applications` - Job applications
- `resumes` - Resume files and parsed data
- `interviews` - Interview schedules
- `notes` - Application notes
- `notifications` - User notifications

### Security
- Row Level Security (RLS) enabled on all tables
- Users can only access their own data
- Employers can only see applicants for their jobs
- Secure file upload with validation

## Project Structure

```
.
├── app/                    # Next.js app directory
│   ├── auth/              # Authentication pages
│   ├── jobs/              # Job listing and details
│   ├── employer/          # Employer dashboard
│   ├── candidate/         # Candidate profile
│   └── ats/               # Applicant Tracking System
├── components/            # React components
│   ├── ui/               # Shadcn UI components
│   ├── jobs/             # Job-related components
│   ├── ats/              # ATS components
│   └── forms/            # Form components
├── lib/                   # Utility functions
│   ├── supabase/         # Supabase clients
│   ├── utils.ts          # Helper functions
│   └── validations/      # Zod schemas
├── types/                 # TypeScript type definitions
├── ai-service/           # Python FastAPI service
│   ├── main.py          # AI endpoints
│   ├── requirements.txt
│   └── Dockerfile
├── supabase/             # Database
│   ├── schema.sql       # Database schema
│   └── rls-policies.sql # Security policies
└── public/              # Static assets
```

## API Endpoints

### Next.js API Routes
- `POST /api/jobs` - Create job posting
- `GET /api/jobs/:id` - Get job details
- `POST /api/applications` - Submit application
- `PATCH /api/applications/:id` - Update application status

### AI Service (FastAPI)
- `POST /parse-resume` - Parse resume file
- `POST /rank-candidates` - Rank candidate against job
- `POST /generate-questions` - Generate interview questions

## Deployment

### Deploy Next.js to Vercel

1. Push your code to GitHub
2. Import project in Vercel
3. Add environment variables
4. Deploy

### Deploy AI Service to Render

1. Create new Web Service
2. Connect repository
3. Set root directory to `ai-service`
4. Add environment variables
5. Deploy

### Set up Supabase

1. Create project at supabase.com
2. Run SQL migrations in SQL Editor
3. Enable RLS policies
4. Create storage bucket for resumes
5. Add environment variables to Vercel

## Environment Setup Checklist

- [ ] Create Supabase project
- [ ] Run database migrations
- [ ] Enable Row Level Security
- [ ] Create storage bucket for resumes
- [ ] Set up authentication providers
- [ ] Create Resend account for emails
- [ ] Deploy AI service
- [ ] Deploy Next.js app to Vercel
- [ ] Configure environment variables
- [ ] Test end-to-end flow

## Features Checklist

- [x] User authentication (sign up, login, logout)
- [x] Role-based access control (candidate, employer, admin)
- [x] Job listing with search and filters
- [x] Job detail pages
- [x] Job application system
- [x] Employer dashboard with analytics
- [x] ATS Kanban board
- [x] AI resume parsing
- [x] AI candidate ranking
- [x] AI interview question generation
- [x] Database schema with RLS
- [x] File upload for resumes
- [ ] Email notifications
- [ ] Real-time notifications
- [ ] Interview scheduling
- [ ] Candidate profile page
- [ ] Analytics dashboard
- [ ] Admin panel
- [ ] GDPR compliance features

## Security Features

- **Row Level Security** - Database-level access control
- **Input Validation** - Zod schemas for all inputs
- **File Upload Validation** - Type and size restrictions
- **API Authentication** - Secure API endpoints
- **HTTPS Only** - Secure connections
- **CSRF Protection** - Cross-site request forgery prevention
- **SQL Injection Prevention** - Parameterized queries

## Performance Optimizations

- Server-side rendering with Next.js
- Image optimization with Next.js Image
- Database indexing for fast queries
- Caching strategies
- Lazy loading components
- Code splitting

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License.

## Support

For support, email support@jobportal.com or open an issue on GitHub.

## Acknowledgments

- Next.js team for the amazing framework
- Supabase for the backend infrastructure
- Shadcn for the beautiful UI components
- FastAPI for the Python backend framework
