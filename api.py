import json
import re
from pathlib import Path

from fastapi import FastAPI, UploadFile, File, Form, HTTPException, Depends, Request
from fastapi.templating import Jinja2Templates
from fastapi.staticfiles import StaticFiles

from sqlalchemy.orm import Session

import segregator as seg
import parser as pr
from database.DBINIT import get_db, engine
from database.models import Base
from database.models import Candidate
from database.crud import (
    create_candidate_profile,
    get_all_candidates,
    get_candidate_profile,
    update_candidate_status
)
from database.schemas import UserRequest
from database.routers import router as auth_router
from database.dashboard import router as dashboard_router

app = FastAPI(title="Resume Section Segregator & Parser")
templates = Jinja2Templates(directory="templates")

app.mount("/css", StaticFiles(directory="css"), name="css")
app.mount("/js", StaticFiles(directory="js"), name="js")

app.include_router(auth_router)
app.include_router(dashboard_router)

Base.metadata.create_all(bind=engine)

RESUME_DIR = Path("resumes")
SECTION_DIR = Path("sections")

RESUME_DIR.mkdir(exist_ok=True)
SECTION_DIR.mkdir(exist_ok=True)

@app.get("/")
async def home(request: Request):
    return templates.TemplateResponse(
    request=request,
    name="index.html",
    context={}
)

@app.get("/dashboard")
async def dashboard(request: Request):
    return templates.TemplateResponse(
    request=request,
    name="dashboard.html",
    context={}
)


@app.get("/applications")
async def applications(request: Request):
    return templates.TemplateResponse(
    request=request,
    name="applications.html",
    context={}
)


@app.get("/candidate-profile")
async def candidate_profile_page(request: Request):
    return templates.TemplateResponse(
    request=request,
    name="candidate-profile.html",
    context={}
)


@app.get("/reports")
async def reports(request: Request):
    return templates.TemplateResponse(
    request=request,
    name="reports.html",
    context={}
)


@app.get("/settings")
async def settings(request: Request):
    return templates.TemplateResponse(
    request=request,
    name="settings.html",
    context={}
)

@app.get("/login")
async def login_page(request: Request):
    return templates.TemplateResponse(
    request=request,
    name="login.html",
    context={}
)

@app.get("/applicant-login")
async def applicant_login_page(request: Request):
    return templates.TemplateResponse(
        request=request,
        name="applicant-login.html",
        context={}
    )

@app.get("/upload-resume")
async def upload_resume_page(request: Request):
    return templates.TemplateResponse(
    request=request,
    name="upload-resume.html",
    context={}
)

@app.get("/track-application")
def track_application(
    email: str,
    db: Session = Depends(get_db)
):
    candidate = db.query(Candidate).filter(
        Candidate.email == email
    ).first()

    if candidate is None:
        raise HTTPException(
            status_code=404,
            detail="No application found for this email address."
        )

    return {
        "name": candidate.name,
        "email": candidate.email,
        "role": candidate.role,
        "status": candidate.status,
        "remarks": candidate.remarks
    }

@app.get("/track-resume")
async def track_resume_page(request: Request):
    return templates.TemplateResponse(
        request=request,
        name="track-resume.html",
        context={}
    )

@app.post("/upload")
async def upload_resume(
    file: UploadFile = File(...),
    full_name: str = Form(...),
    email: str = Form(...),
    phone: str = Form(...),
    role: str = Form(...),
    db: Session = Depends(get_db)
):

    extension = Path(file.filename).suffix.lower()

    if extension not in [".pdf", ".docx"]:
        raise HTTPException(
            status_code=400,
            detail="Unsupported file type."
        )

    # Save uploaded resume
    resume_path = RESUME_DIR / file.filename
    content = await file.read()
    with open(resume_path, "wb") as f:
        f.write(content)

    # Extract text using segregator module
    if extension == ".pdf":
        text = seg.extract_pdf(str(resume_path))
    elif extension == ".docx":
        text = seg.extract_docx(str(resume_path))

    # Segregate sections
    sections = seg.segregate_sections(text)

    # Parse into structured JSON using parser module
    structured_profile = pr.parse_resume_sections(sections)

    # Add applicant-provided details
    structured_profile["contact"] = {
    "name": full_name,
    "email": email,
    "phone": phone,
    "role": role
}

    # Save structured output as JSON
    json_path = SECTION_DIR / f"{resume_path.stem}_structured.json"
    with open(json_path, "w", encoding="utf-8") as f:
        json.dump(
            structured_profile,
            f,
            indent=4,
            ensure_ascii=False
        )

        # Normalize education years before Pydantic validation
    for education in structured_profile.get("education", []):

        year = education.get("year")

        if isinstance(year, str):

            match = re.search(r"\b(19|20)\d{2}\b", year)

            if match:
                education["year"] = int(match.group())
            else:
                education["year"] = None

    user_payload = UserRequest.model_validate(structured_profile)

    db_result = create_candidate_profile(db, user_payload)

    return {
        "message": "Resume processed and saved to database",
        "structured_profile": structured_profile,
        "database_result": db_result,
        "json_path": str(json_path)
    }

@app.get("/candidates")
def get_candidates(db: Session = Depends(get_db)):

    candidates = get_all_candidates(db)

    return candidates

@app.get("/candidate/{candidate_id}/skills")
def get_candidate_skills(
    candidate_id: int,
    db: Session = Depends(get_db)
):
    from database.models import Skill

    return db.query(Skill).filter(
        Skill.candidate_id == candidate_id
    ).all()

@app.get("/candidate/{candidate_id}/profile")
def candidate_profile(
    candidate_id: int,
    db: Session = Depends(get_db)
):

    profile = get_candidate_profile(db, candidate_id)

    if profile is None:
        raise HTTPException(
            status_code=404,
            detail="Candidate Not Found"
        )

    return profile

@app.put("/candidate/{candidate_id}/status")
def update_status(
    candidate_id: int,
    status_data: dict,
    db: Session = Depends(get_db)
):

    status = status_data.get("status")
    remarks = status_data.get("remarks", "")

    candidate = update_candidate_status(
        db,
        candidate_id,
        status,
        remarks
    )

    if candidate is None:
        raise HTTPException(
            status_code=404,
            detail="Candidate Not Found"
        )

    return {
        "id": candidate.id,
        "status": candidate.status,
        "remarks": candidate.remarks
    }