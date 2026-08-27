from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from .DBINIT import get_db

from . import dashboard_crud

router = APIRouter(
    prefix="/dashboard",
    tags=["Dashboard"]
)
@router.get("/total-candidates")
def get_total_candidates(
    db: Session = Depends(get_db)
):

    return dashboard_crud.total_candidates(db)
@router.get("/total-skills")
def get_total_skills(
    db: Session = Depends(get_db)
):

    return dashboard_crud.total_skills(db)
@router.get("/total-education")
def get_total_education(
    db: Session = Depends(get_db)
):

    return dashboard_crud.total_education(db)
@router.get("/total-experience")
def get_total_experience(
    db: Session = Depends(get_db)
):

    return dashboard_crud.total_experience(db)
@router.get("/total-projects")
def get_total_projects(
    db: Session = Depends(get_db)
):

    return dashboard_crud.total_projects(db)

@router.get("/search-skill/{skill_name}")
def search_skill(
    skill_name: str,
    db: Session = Depends(get_db)
):

    return dashboard_crud.search_by_skill(
        db,
        skill_name
    )
    
@router.get("/search-degree/{degree}")
def search_degree(
    degree: str,
    db: Session = Depends(get_db)
):
    return dashboard_crud.search_by_degree(db, degree)
    
@router.get("/skill-count")
def get_skill_count(
    db: Session = Depends(get_db)
):

    return dashboard_crud.skill_count(db)