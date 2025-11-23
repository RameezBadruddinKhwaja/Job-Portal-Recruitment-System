# AI Service for Job Portal

FastAPI-based microservice for AI-powered features including resume parsing, candidate ranking, and interview question generation.

## Features

- **Resume Parsing**: Extract skills, experience, education, and contact information from PDF/TXT resumes
- **Candidate Ranking**: Score and rank candidates against job requirements
- **Interview Questions**: Generate role-specific interview questions

## Setup

### Local Development

1. Install dependencies:
```bash
pip install -r requirements.txt
```

2. Create `.env` file:
```bash
cp .env.example .env
```

3. Run the service:
```bash
python main.py
```

The service will be available at `http://localhost:8000`

### Docker

```bash
docker build -t job-portal-ai .
docker run -p 8000:8000 --env-file .env job-portal-ai
```

## API Documentation

Once running, visit `http://localhost:8000/docs` for interactive API documentation.

## Endpoints

### Parse Resume
`POST /parse-resume`

Upload a PDF or TXT resume to extract structured data.

### Rank Candidates
`POST /rank-candidates`

Score a candidate against job requirements.

### Generate Interview Questions
`POST /generate-questions`

Generate customized interview questions for a role.

## Deployment

### Render

1. Create new Web Service
2. Connect your repository
3. Set build command: `pip install -r ai-service/requirements.txt`
4. Set start command: `uvicorn ai-service.main:app --host 0.0.0.0 --port $PORT`
5. Add environment variables

### Railway

1. Create new project
2. Connect repository
3. Set root directory to `ai-service`
4. Add environment variables
5. Deploy

## Environment Variables

- `AI_API_KEY`: Secret key for API authentication
- `ALLOWED_ORIGINS`: Comma-separated list of allowed CORS origins
