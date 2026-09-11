from fastapi import FastAPI, Depends,  HTTPException
from sqlalchemy.orm import Session

from .DBINIT import get_db
from .DBINIT import engine

from .schemas import UserRequest
from .schemas import SkillRequest
from .schemas import EducationListRequest, ExperienceListRequest
from .schemas import ProjectListRequest
from .schemas import UserCreateRequest
from .schemas import CandidateStatusRequest

from .models import Base
from .models import Candidate
from .models import Skill

from .crud import create_user
from .crud import update_candidate_status
from .crud import (create_candidate,
                   create_candidate_profile,
                   get_candidate_by_id,
                   update_candidate,
                   delete_candidate, add_skills,
                   add_education,get_education,
                   add_experience,get_experience ,
                   add_projects, get_projects,
                   get_candidate_profile, get_all_candidates,
                   )

from .dashboard import router as dashboard_router
 
Base.metadata.create_all(bind=engine)

app = FastAPI(title="Resume Parser API",
    description="Backend API for Resume Parser Project",)
app.include_router(dashboard_router)


@app.get("/")
def home():
    return {
        "message" : "Resume Parser API Running"
    }
@app.get("/health")
def health_check(db: Session = Depends(get_db)):
    return{
        "status": "Healthy",
        "database" : "connected"
    }

      
@app.get("/candidate")
def get_candidates(db: Session = Depends(get_db)):
    return get_all_candidates(db) 


@app.get("/candidate/{candidate_id}")
def get_candidate(
    candidate_id: int,
    db: Session = Depends(get_db)
):

    candidate = get_candidate_by_id(db, candidate_id)

    if candidate is None:

        return {
            "message":"Candidate Not Found"
        }

    return candidate

@app.put("/candidate/{candidate_id}")
def edit_candidate(
    candidate_id: int,
    user: UserRequest,
    db: Session = Depends(get_db)
):

    candidate = update_candidate(
        db,
        candidate_id,
        user
    )

    if candidate is None:

        return {
            "message":"Candidate Not Found"
        }

    return {
        "message":"Candidate Updated Successfully",
        "candidate":candidate
    }
    
@app.delete("/candidate/{candidate_id}")
def remove_candidate(
    candidate_id: int,
    db: Session = Depends(get_db)
):

    candidate = delete_candidate(
        db,
        candidate_id
    )

    if candidate is None:

        return {
            "message":"Candidate Not Found"
        }

    return {
        "message":"Candidate Deleted Successfully"
    }    

@app.post("/candidate/{candidate_id}/skills")
def add_candidate_skills(
    candidate_id: int,
    request: SkillRequest,
    db: Session = Depends(get_db)
):

    return add_skills(
        db,
        candidate_id,
        request.skills
    )
    
@app.get("/candidate/{candidate_id}/skills")
def get_candidate_skills(
    candidate_id: int,
    db: Session = Depends(get_db)
):

    return db.query(Skill).filter(
        Skill.candidate_id == candidate_id
    ).all()
    
@app.post("/candidate/{candidate_id}/education")
def add_candidate_education(
    candidate_id:int,
    request:EducationListRequest,
    db:Session = Depends(get_db)
):

    return add_education(
        db,
        candidate_id,
        request.education
    )


@app.get("/candidate/{candidate_id}/education")
def get_candidate_education(
    candidate_id: int,
    db: Session = Depends(get_db)
):
    return get_education(
        db,
        candidate_id
    )
    
@app.post("/candidate/{candidate_id}/experience")
def add_candidate_experience(
    candidate_id: int,
    request: ExperienceListRequest,
    db: Session = Depends(get_db)
):

    return add_experience(
        db,
        candidate_id,
        request.experience
    )
    
@app.get("/candidate/{candidate_id}/experience")
def get_candidate_experience(
    candidate_id: int,
    db: Session = Depends(get_db)
):

    return get_experience(
        db,
        candidate_id
    )    

@app.post("/candidate/{candidate_id}/projects")
def add_candidate_projects(

    candidate_id: int,

    request: ProjectListRequest,

    db: Session = Depends(get_db)

):

    return add_projects(
        db,
        candidate_id,
        request.projects
    )
    
@app.get("/candidate/{candidate_id}/projects")
def get_candidate_projects(

    candidate_id: int,

    db: Session = Depends(get_db)

):

    return get_projects(
        db,
        candidate_id
    )                        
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
@app.post("/candidate/profile")
def save_candidate_profile(
    user: UserRequest,
    db: Session = Depends(get_db)
):
    return create_candidate_profile(db, user)

@app.post("/users")
def add_user(user: UserCreateRequest, db: Session = Depends(get_db)):

    new_user = create_user(db, user)

    if new_user is None:
        raise HTTPException(
            status_code=400,
            detail="Username already exists"
        )

    return {
        "message": "User created successfully",
        "user": new_user.username
    }

@app.put("/candidate/{candidate_id}/status")
def change_candidate_status(
    candidate_id: int,
    request: CandidateStatusRequest,
    db: Session = Depends(get_db)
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