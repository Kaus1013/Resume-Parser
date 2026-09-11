from fastapi import FastAPI, Depends, HTTPException
from sqlalchemy.orm import Session

from .DBINIT import get_db
from .DBINIT import engine


# ==========================================
# JWT AUTHENTICATION
# ==========================================

from .auth_utils import get_current_user


# ==========================================
# SCHEMAS
# ==========================================

from .schemas import (
    UserRequest,
    SkillRequest,
    EducationListRequest,
    ExperienceListRequest,
    ProjectListRequest,
    UserCreateRequest,
    CandidateStatusRequest
)


# ==========================================
# MODELS
# ==========================================

from .models import Base
from .models import Skill


# ==========================================
# CRUD FUNCTIONS
# ==========================================

from .crud import (
    create_user,
    update_candidate_status,
    create_candidate_profile,
    get_candidate_by_id,
    update_candidate,
    delete_candidate,
    add_skills,
    add_education,
    get_education,
    add_experience,
    get_experience,
    add_projects,
    get_projects,
    get_candidate_profile,
    get_all_candidates
)


# ==========================================
# AUTH ROUTER
# ==========================================

from .routers import router as auth_router


# ==========================================
# DASHBOARD ROUTER
# ==========================================

from .dashboard import router as dashboard_router


# ==========================================
# DATABASE
# ==========================================

Base.metadata.create_all(bind=engine)


# ==========================================
# FASTAPI APP
# ==========================================

app = FastAPI(
    title="Resume Section Segregator & Parser",
    description="Backend API for Resume Parser Project"
)


# ==========================================
# AUTHENTICATION ROUTER
# ==========================================
#
# This provides:
#
# POST /auth/register
# POST /auth/login
#
# Login generates the JWT token.
#
# ==========================================

app.include_router(
    auth_router
)


# ==========================================
# DASHBOARD ROUTER
# ==========================================
#
# ALL dashboard endpoints are protected.
#
# The user must send:
#
# Authorization: Bearer <access_token>
#
# Swagger should therefore show the
# "Authorize" button.
#
# ==========================================

app.include_router(
    dashboard_router,
    dependencies=[
        Depends(get_current_user)
    ]
)


# ==========================================
# BASIC ROUTES
# ==========================================

@app.get("/")
def home():

    return {
        "message": "Resume Parser API Running"
    }


# ==========================================
# HEALTH CHECK
# ==========================================

@app.get("/health")
def health_check(
    db: Session = Depends(get_db)
):

    return {
        "status": "Healthy",
        "database": "connected"
    }


# ==========================================
# CANDIDATES
# ==========================================

@app.get("/candidate")
def get_candidates(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):

    return get_all_candidates(db)


# ==========================================
# GET SINGLE CANDIDATE
# ==========================================

@app.get("/candidate/{candidate_id}")
def get_candidate(
    candidate_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):

    candidate = get_candidate_by_id(
        db,
        candidate_id
    )

    if candidate is None:

        raise HTTPException(
            status_code=404,
            detail="Candidate Not Found"
        )

    return candidate


# ==========================================
# UPDATE CANDIDATE
# ==========================================

@app.put("/candidate/{candidate_id}")
def edit_candidate(
    candidate_id: int,
    user: UserRequest,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):

    candidate = update_candidate(
        db,
        candidate_id,
        user
    )

    if candidate is None:

        raise HTTPException(
            status_code=404,
            detail="Candidate Not Found"
        )

    return {
        "message": "Candidate Updated Successfully",
        "candidate": candidate
    }


# ==========================================
# DELETE CANDIDATE
# ==========================================

@app.delete("/candidate/{candidate_id}")
def remove_candidate(
    candidate_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):

    candidate = delete_candidate(
        db,
        candidate_id
    )

    if candidate is None:

        raise HTTPException(
            status_code=404,
            detail="Candidate Not Found"
        )

    return {
        "message": "Candidate Deleted Successfully"
    }


# ==========================================
# SKILLS
# ==========================================

# ------------------------------------------
# ADD SKILLS
# ------------------------------------------

@app.post("/candidate/{candidate_id}/skills")
def add_candidate_skills(
    candidate_id: int,
    request: SkillRequest,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):

    return add_skills(
        db,
        candidate_id,
        request.skills
    )


# ------------------------------------------
# GET SKILLS
# ------------------------------------------

@app.get("/candidate/{candidate_id}/skills")
def get_candidate_skills(
    candidate_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):

    return db.query(Skill).filter(
        Skill.candidate_id == candidate_id
    ).all()


# ==========================================
# EDUCATION
# ==========================================

# ------------------------------------------
# ADD EDUCATION
# ------------------------------------------

@app.post("/candidate/{candidate_id}/education")
def add_candidate_education(
    candidate_id: int,
    request: EducationListRequest,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):

    return add_education(
        db,
        candidate_id,
        request.education
    )


# ------------------------------------------
# GET EDUCATION
# ------------------------------------------

@app.get("/candidate/{candidate_id}/education")
def get_candidate_education(
    candidate_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):

    return get_education(
        db,
        candidate_id
    )


# ==========================================
# EXPERIENCE
# ==========================================

# ------------------------------------------
# ADD EXPERIENCE
# ------------------------------------------

@app.post("/candidate/{candidate_id}/experience")
def add_candidate_experience(
    candidate_id: int,
    request: ExperienceListRequest,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):

    return add_experience(
        db,
        candidate_id,
        request.experience
    )


# ------------------------------------------
# GET EXPERIENCE
# ------------------------------------------

@app.get("/candidate/{candidate_id}/experience")
def get_candidate_experience(
    candidate_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):

    return get_experience(
        db,
        candidate_id
    )


# ==========================================
# PROJECTS
# ==========================================

# ------------------------------------------
# ADD PROJECTS
# ------------------------------------------

@app.post("/candidate/{candidate_id}/projects")
def add_candidate_projects(
    candidate_id: int,
    request: ProjectListRequest,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):

    return add_projects(
        db,
        candidate_id,
        request.projects
    )


# ------------------------------------------
# GET PROJECTS
# ------------------------------------------

@app.get("/candidate/{candidate_id}/projects")
def get_candidate_projects(
    candidate_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):

    return get_projects(
        db,
        candidate_id
    )


# ==========================================
# COMPLETE CANDIDATE PROFILE
# ==========================================

# ------------------------------------------
# GET COMPLETE PROFILE
# ------------------------------------------

@app.get("/candidate/{candidate_id}/profile")
def candidate_profile(
    candidate_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):

    profile = get_candidate_profile(
        db,
        candidate_id
    )

    if profile is None:

        raise HTTPException(
            status_code=404,
            detail="Candidate Not Found"
        )

    return profile


# ------------------------------------------
# SAVE CANDIDATE PROFILE
# ------------------------------------------

@app.post("/candidate/profile")
def save_candidate_profile(
    user: UserRequest,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):

    return create_candidate_profile(
        db,
        user
    )


# ==========================================
# CREATE USER
# ==========================================
#
# This route is NOT protected.
#
# However, you already have:
#
# POST /auth/register
#
# so this route is kept only because your
# existing project may still use /users.
#
# ==========================================

@app.post("/users")
def add_user(
    user: UserCreateRequest,
    db: Session = Depends(get_db)
):

    new_user = create_user(
        db,
        user
    )

    if new_user is None:

        raise HTTPException(
            status_code=400,
            detail="Username already exists"
        )

    return {
        "message": "User created successfully",
        "user": new_user.username
    }


# ==========================================
# UPDATE CANDIDATE STATUS
# ==========================================

@app.put("/candidate/{candidate_id}/status")
def change_candidate_status(
    candidate_id: int,
    request: CandidateStatusRequest,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):

    candidate = update_candidate_status(
        db,
        candidate_id,
        request.status,
        request.remarks
    )

    if candidate is None:

        raise HTTPException(
            status_code=404,
            detail="Candidate Not Found"
        )

    return {
        "message": "Candidate status updated successfully",
        "candidate": candidate
    }