# Deployment Guide

Complete guide for deploying the Job Portal & Recruitment System to production.

## Prerequisites

- GitHub account
- Vercel account
- Supabase account
- Render or Railway account (for AI service)
- Resend account (for emails)

## Step 1: Set Up Supabase

### 1.1 Create Project
1. Go to [supabase.com](https://supabase.com)
2. Click "New Project"
3. Fill in project details
4. Wait for project to be ready

### 1.2 Run Migrations
1. Go to SQL Editor in Supabase dashboard
2. Copy contents of `supabase/schema.sql`
3. Click "Run"
4. Copy contents of `supabase/rls-policies.sql`
5. Click "Run"

### 1.3 (Optional) Add Seed Data
1. Copy contents of `supabase/seed.sql`
2. Run in SQL Editor

### 1.4 Create Storage Bucket
1. Go to Storage in Supabase dashboard
2. Create new bucket named `resumes`
3. Set to Private
4. Add policy:
```sql
CREATE POLICY "Users can upload their own resumes"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'resumes' AND
  auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Users can view their own resumes"
ON storage.objects FOR SELECT
USING (
  bucket_id = 'resumes' AND
  auth.uid()::text = (storage.foldername(name))[1]
);
```

### 1.5 Get API Keys
1. Go to Project Settings → API
2. Copy:
   - Project URL (`NEXT_PUBLIC_SUPABASE_URL`)
   - Anon public key (`NEXT_PUBLIC_SUPABASE_ANON_KEY`)
   - Service role key (`SUPABASE_SERVICE_ROLE_KEY`) ⚠️ Keep secret!

## Step 2: Set Up Email Service (Resend)

1. Go to [resend.com](https://resend.com)
2. Create account and verify email
3. Add and verify your domain
4. Create API key
5. Copy API key for later

## Step 3: Deploy AI Service

### Option A: Render

1. Go to [render.com](https://render.com)
2. Click "New +" → "Web Service"
3. Connect GitHub repository
4. Configure:
   - **Name**: job-portal-ai
   - **Root Directory**: `ai-service`
   - **Environment**: Python 3
   - **Build Command**: `pip install -r requirements.txt`
   - **Start Command**: `uvicorn main:app --host 0.0.0.0 --port $PORT`
5. Add environment variables:
   - `AI_API_KEY`: Generate a strong secret key
   - `ALLOWED_ORIGINS`: Your Next.js app URL
6. Click "Create Web Service"
7. Wait for deployment
8. Copy the service URL (e.g., `https://job-portal-ai.onrender.com`)

### Option B: Railway

1. Go to [railway.app](https://railway.app)
2. Click "New Project" → "Deploy from GitHub repo"
3. Select your repository
4. Click on the service
5. Settings:
   - **Root Directory**: `ai-service`
   - **Start Command**: `uvicorn main:app --host 0.0.0.0 --port $PORT`
6. Variables tab, add:
   - `AI_API_KEY`: Generate a strong secret key
   - `ALLOWED_ORIGINS`: Your Next.js app URL
7. Deploy
8. Copy the service URL from Deployments

## Step 4: Deploy Next.js to Vercel

### 4.1 Push to GitHub
```bash
git add .
git commit -m "Initial commit"
git push origin main
```

### 4.2 Import to Vercel
1. Go to [vercel.com](https://vercel.com)
2. Click "Add New" → "Project"
3. Import your GitHub repository
4. Configure:
   - **Framework Preset**: Next.js
   - **Root Directory**: ./
   - **Build Command**: `npm run build`
   - **Install Command**: `npm install`

### 4.3 Add Environment Variables

Click "Environment Variables" and add:

```env
# Supabase (from Step 1.5)
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGci...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGci...

# AI Service (from Step 3)
AI_API_URL=https://job-portal-ai.onrender.com
AI_API_KEY=your-secret-ai-api-key

# Email (from Step 2)
RESEND_API_KEY=re_xxxxx
EMAIL_FROM=noreply@yourdomain.com

# App URL (will be provided by Vercel)
NEXT_PUBLIC_APP_URL=https://your-app.vercel.app
```

### 4.4 Deploy
1. Click "Deploy"
2. Wait for build to complete
3. Copy the deployment URL

### 4.5 Update App URL
1. Go back to environment variables
2. Update `NEXT_PUBLIC_APP_URL` with your actual Vercel URL
3. Redeploy

## Step 5: Update CORS Settings

### 5.1 Update AI Service
Go back to your AI service (Render/Railway) and update:
- `ALLOWED_ORIGINS`: Add your Vercel URL

### 5.2 Update Supabase
1. Go to Authentication → URL Configuration
2. Add your Vercel URL to Site URL
3. Add redirect URLs:
   - `https://your-app.vercel.app/auth/callback`
   - `https://your-app.vercel.app/**`

## Step 6: Test Your Deployment

### 6.1 Test Authentication
1. Go to your deployed app
2. Click "Sign Up"
3. Create an account
4. Verify you can log in

### 6.2 Test Job Posting (Employer)
1. Sign up as employer
2. Create a test job
3. Verify it appears in job listings

### 6.3 Test Job Application (Candidate)
1. Sign up as candidate
2. Browse jobs
3. Apply to a job
4. Check if application appears in employer's ATS

### 6.4 Test AI Features
1. Upload a resume
2. Check if it parses correctly
3. Verify candidate ranking works

## Production Checklist

### Security
- [ ] All environment variables are set
- [ ] Service role key is kept secret (not exposed to client)
- [ ] CORS is configured correctly
- [ ] RLS policies are enabled
- [ ] File upload size limits are set
- [ ] Rate limiting is configured

### Performance
- [ ] Images are optimized
- [ ] Database indexes are created
- [ ] Caching is configured
- [ ] CDN is enabled (automatic with Vercel)

### Monitoring
- [ ] Error tracking is set up (e.g., Sentry)
- [ ] Analytics are configured (e.g., Vercel Analytics)
- [ ] Uptime monitoring is enabled

### Email
- [ ] Domain is verified in Resend
- [ ] Email templates are tested
- [ ] Transactional emails work

### Database
- [ ] Backups are configured (automatic with Supabase)
- [ ] Connection pooling is enabled
- [ ] Migrations are documented

### Legal
- [ ] Privacy policy is added
- [ ] Terms of service are added
- [ ] GDPR compliance is implemented
- [ ] Cookie consent is added (if needed)

## Troubleshooting

### Build Fails on Vercel
- Check build logs for errors
- Verify all dependencies are in package.json
- Ensure TypeScript has no errors: `npm run type-check`

### Database Connection Issues
- Verify Supabase URL and keys
- Check RLS policies aren't blocking access
- Ensure service role key is used for admin operations

### AI Service Not Responding
- Check if service is running (Render/Railway dashboard)
- Verify AI_API_URL is correct
- Check CORS settings
- Review AI service logs

### Authentication Not Working
- Verify redirect URLs in Supabase
- Check Site URL is set correctly
- Ensure cookies are enabled

## Updating Your Deployment

### Code Changes
```bash
git add .
git commit -m "Update: description"
git push origin main
```

Vercel will automatically deploy changes from main branch.

### Database Changes
1. Test migrations locally first
2. Backup database
3. Run migrations in Supabase SQL Editor
4. Verify changes

### Environment Variables
1. Update in Vercel dashboard
2. Trigger redeploy

## Custom Domain (Optional)

### 1. Add Domain to Vercel
1. Project Settings → Domains
2. Add your domain
3. Follow DNS instructions

### 2. Update Environment Variables
- Update `NEXT_PUBLIC_APP_URL` with your domain
- Redeploy

### 3. Update Supabase
- Add custom domain to redirect URLs
- Update Site URL

## Maintenance

### Regular Tasks
- Monitor error logs
- Review database performance
- Update dependencies monthly
- Backup database regularly
- Review security patches

### Scaling
- Upgrade Supabase plan if needed
- Upgrade AI service resources
- Enable Vercel Pro for better performance
- Consider adding Redis for caching

## Support

For issues:
1. Check logs in Vercel/Render/Supabase
2. Review error messages
3. Consult documentation
4. Open GitHub issue

---

Congratulations! Your Job Portal is now live! 🎉
