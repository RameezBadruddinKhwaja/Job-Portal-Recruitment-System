from fastapi import FastAPI, HTTPException, UploadFile, File, Depends
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Dict, Optional
import os
from dotenv import load_dotenv
import PyPDF2
import io
import re
import json

load_dotenv()

app = FastAPI(title="Job Portal AI Service", version="1.0.0")

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=os.getenv("ALLOWED_ORIGINS", "*").split(","),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# API Key authentication
API_KEY = os.getenv("AI_API_KEY", "your-secret-api-key")

async def verify_api_key(api_key: str):
    if api_key != API_KEY:
        raise HTTPException(status_code=403, detail="Invalid API key")
    return api_key

# Pydantic models
class ResumeParseRequest(BaseModel):
    text: str

class ResumeParseResponse(BaseModel):
    skills: List[str]
    experience: List[Dict]
    education: List[Dict]
    summary: Optional[str]
    contact: Dict

class CandidateRankRequest(BaseModel):
    job_description: str
    job_requirements: List[str]
    job_skills: List[str]
    candidate_skills: List[str]
    candidate_experience_years: int
    job_experience_level: str

class CandidateRankResponse(BaseModel):
    score: float
    analysis: str
    skill_match: float
    experience_match: float
    recommendations: List[str]

class InterviewQuestionsRequest(BaseModel):
    job_title: str
    job_description: str
    skills_required: List[str]
    experience_level: str

class InterviewQuestionsResponse(BaseModel):
    questions: List[Dict[str, str]]
    categories: List[str]

# Helper functions
def extract_text_from_pdf(pdf_file: bytes) -> str:
    """Extract text from PDF file"""
    try:
        pdf_reader = PyPDF2.PdfReader(io.BytesIO(pdf_file))
        text = ""
        for page in pdf_reader.pages:
            text += page.extract_text()
        return text
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Failed to parse PDF: {str(e)}")

def extract_skills(text: str) -> List[str]:
    """Extract skills from resume text using pattern matching"""
    # Common technical skills
    skills_database = [
        # Programming Languages
        "python", "javascript", "java", "c++", "c#", "ruby", "php", "swift", "kotlin",
        "go", "rust", "typescript", "scala", "r", "matlab",
        # Web Technologies
        "html", "css", "react", "angular", "vue", "node.js", "express", "django",
        "flask", "fastapi", "next.js", "nuxt", "svelte", "jquery",
        # Databases
        "sql", "postgresql", "mysql", "mongodb", "redis", "elasticsearch",
        "oracle", "cassandra", "dynamodb",
        # Cloud & DevOps
        "aws", "azure", "gcp", "docker", "kubernetes", "jenkins", "git", "ci/cd",
        "terraform", "ansible",
        # Data Science & ML
        "machine learning", "deep learning", "tensorflow", "pytorch", "scikit-learn",
        "pandas", "numpy", "data analysis", "statistics",
        # Others
        "agile", "scrum", "rest api", "graphql", "microservices", "testing",
        "leadership", "communication", "problem solving",
    ]

    text_lower = text.lower()
    found_skills = []

    for skill in skills_database:
        if skill in text_lower:
            found_skills.append(skill.title())

    return list(set(found_skills))

def extract_experience(text: str) -> List[Dict]:
    """Extract work experience from resume"""
    # Simple pattern matching for experience
    experience = []

    # Look for common experience patterns
    patterns = [
        r'(\d{4})\s*-\s*(\d{4}|present)',
        r'(\w+\s+\d{4})\s*-\s*(\w+\s+\d{4}|present)',
    ]

    for pattern in patterns:
        matches = re.finditer(pattern, text, re.IGNORECASE)
        for match in matches:
            experience.append({
                "period": match.group(0),
                "start": match.group(1),
                "end": match.group(2),
            })

    return experience[:5]  # Return top 5 experiences

def extract_education(text: str) -> List[Dict]:
    """Extract education from resume"""
    education = []

    # Look for degree keywords
    degree_keywords = [
        "bachelor", "master", "phd", "doctorate", "mba", "b.s.", "m.s.",
        "b.a.", "m.a.", "b.tech", "m.tech", "diploma", "certificate"
    ]

    text_lower = text.lower()
    for keyword in degree_keywords:
        if keyword in text_lower:
            # Find context around the keyword
            index = text_lower.find(keyword)
            context = text[max(0, index-50):min(len(text), index+100)]
            education.append({
                "degree": keyword.title(),
                "context": context.strip()
            })

    return education[:3]

def calculate_skill_match(candidate_skills: List[str], job_skills: List[str]) -> float:
    """Calculate skill match percentage"""
    if not job_skills:
        return 0.0

    candidate_skills_lower = [s.lower() for s in candidate_skills]
    job_skills_lower = [s.lower() for s in job_skills]

    matching_skills = sum(1 for skill in job_skills_lower if skill in candidate_skills_lower)
    return (matching_skills / len(job_skills_lower)) * 100

def calculate_experience_match(candidate_years: int, job_level: str) -> float:
    """Calculate experience match percentage"""
    level_requirements = {
        "entry": (0, 2),
        "mid": (2, 5),
        "senior": (5, 10),
        "lead": (8, 15),
        "executive": (10, 100),
    }

    min_years, max_years = level_requirements.get(job_level.lower(), (0, 100))

    if candidate_years < min_years:
        return max(0, (candidate_years / min_years) * 100)
    elif candidate_years > max_years:
        return 100
    else:
        return 100

# API Endpoints
@app.get("/")
async def root():
    return {"message": "Job Portal AI Service", "version": "1.0.0"}

@app.get("/health")
async def health():
    return {"status": "healthy"}

@app.post("/parse-resume", response_model=ResumeParseResponse)
async def parse_resume(file: UploadFile = File(...)):
    """Parse resume and extract structured data"""
    if file.content_type not in ["application/pdf", "text/plain"]:
        raise HTTPException(status_code=400, detail="Only PDF and TXT files are supported")

    try:
        content = await file.read()

        # Extract text
        if file.content_type == "application/pdf":
            text = extract_text_from_pdf(content)
        else:
            text = content.decode("utf-8")

        # Extract information
        skills = extract_skills(text)
        experience = extract_experience(text)
        education = extract_education(text)

        # Extract email and phone (simple patterns)
        email_pattern = r'\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b'
        phone_pattern = r'\+?[\d\s\-\(\)]{10,}'

        emails = re.findall(email_pattern, text)
        phones = re.findall(phone_pattern, text)

        contact = {
            "email": emails[0] if emails else None,
            "phone": phones[0] if phones else None,
        }

        # Generate summary (first few sentences)
        sentences = text.split('.')
        summary = '. '.join(sentences[:3]).strip() if sentences else None

        return ResumeParseResponse(
            skills=skills,
            experience=experience,
            education=education,
            summary=summary,
            contact=contact
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to parse resume: {str(e)}")

@app.post("/rank-candidates", response_model=CandidateRankResponse)
async def rank_candidates(request: CandidateRankRequest):
    """Rank candidate against job requirements"""
    try:
        # Calculate skill match
        skill_match = calculate_skill_match(request.candidate_skills, request.job_skills)

        # Calculate experience match
        experience_match = calculate_experience_match(
            request.candidate_experience_years,
            request.job_experience_level
        )

        # Calculate overall score (weighted average)
        overall_score = (skill_match * 0.6 + experience_match * 0.4)

        # Generate analysis
        analysis_parts = []

        if skill_match >= 80:
            analysis_parts.append("Excellent skill match with most required skills.")
        elif skill_match >= 60:
            analysis_parts.append("Good skill match with many required skills.")
        elif skill_match >= 40:
            analysis_parts.append("Moderate skill match, some skills are missing.")
        else:
            analysis_parts.append("Limited skill match, significant gaps in required skills.")

        if experience_match >= 80:
            analysis_parts.append("Experience level aligns well with job requirements.")
        else:
            analysis_parts.append("Experience level may need further evaluation.")

        analysis = " ".join(analysis_parts)

        # Generate recommendations
        recommendations = []
        if skill_match < 80:
            missing_skills = set(s.lower() for s in request.job_skills) - set(s.lower() for s in request.candidate_skills)
            recommendations.append(f"Evaluate proficiency in: {', '.join(list(missing_skills)[:3])}")

        if experience_match < 80:
            recommendations.append("Conduct detailed experience review in interview")

        if overall_score >= 70:
            recommendations.append("Strong candidate - recommend for next stage")

        return CandidateRankResponse(
            score=round(overall_score, 2),
            analysis=analysis,
            skill_match=round(skill_match, 2),
            experience_match=round(experience_match, 2),
            recommendations=recommendations
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to rank candidate: {str(e)}")

@app.post("/generate-questions", response_model=InterviewQuestionsResponse)
async def generate_interview_questions(request: InterviewQuestionsRequest):
    """Generate interview questions based on job requirements"""
    try:
        questions = []
        categories = ["Technical", "Behavioral", "Experience", "Skills"]

        # Technical questions based on skills
        for skill in request.skills_required[:3]:
            questions.append({
                "category": "Technical",
                "question": f"Can you describe your experience with {skill} and provide an example of a project where you used it?",
                "follow_up": f"What challenges did you face while working with {skill}?"
            })

        # Experience-based questions
        level_questions = {
            "entry": "Tell me about a challenging problem you solved during your studies or internship.",
            "mid": "Describe a complex project you led and how you overcame obstacles.",
            "senior": "How do you approach mentoring junior team members and ensuring code quality?",
            "lead": "Describe your experience leading cross-functional teams and managing technical debt.",
            "executive": "How do you align technology strategy with business objectives?"
        }

        questions.append({
            "category": "Experience",
            "question": level_questions.get(request.experience_level.lower(), level_questions["mid"]),
            "follow_up": "What was the outcome and what did you learn?"
        })

        # Behavioral questions
        behavioral = [
            {
                "category": "Behavioral",
                "question": "Describe a time when you had to meet a tight deadline. How did you manage it?",
                "follow_up": "What would you do differently if faced with a similar situation?"
            },
            {
                "category": "Behavioral",
                "question": "Tell me about a time you disagreed with a team member. How did you resolve it?",
                "follow_up": "What did you learn from that experience?"
            }
        ]
        questions.extend(behavioral)

        # Role-specific question
        questions.append({
            "category": "Skills",
            "question": f"What interests you most about this {request.job_title} role?",
            "follow_up": "Where do you see yourself in 3-5 years?"
        })

        return InterviewQuestionsResponse(
            questions=questions,
            categories=categories
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to generate questions: {str(e)}")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
