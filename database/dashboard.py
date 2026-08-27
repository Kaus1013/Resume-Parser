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

@router.get("/shortlisted")
def get_shortlisted(
    db: Session = Depends(get_db)
):
    return dashboard_crud.total_shortlisted(db)


@router.get("/rejected")
def get_rejected(
    db: Session = Depends(get_db)
):
    return dashboard_crud.total_rejected(db)


@router.get("/pending-review")
def get_pending_review(
    db: Session = Depends(get_db)
):
    return dashboard_crud.total_pending_review(db)


@router.get("/freshers")
def get_freshers(
    db: Session = Depends(get_db)
):
    return dashboard_crud.total_freshers(db)


@router.get("/experienced")
def get_experienced(
    db: Session = Depends(get_db)
):
    return dashboard_crud.total_experienced(db)
@router.get("/total-freshers")
def get_total_freshers(
    db: Session = Depends(get_db)
):
    return dashboard_crud.total_freshers(db)


@router.get("/total-experienced")
def get_total_experienced(
    db: Session = Depends(get_db)
):
    return dashboard_crud.total_experienced(db)
@router.get("/total-shortlisted")
def get_total_shortlisted(
    db: Session = Depends(get_db)
):
    return dashboard_crud.total_shortlisted(db)


@router.get("/total-rejected")
def get_total_rejected(
    db: Session = Depends(get_db)
):
    return dashboard_crud.total_rejected(db)


@router.get("/total-pending-review")
def get_total_pending_review(
    db: Session = Depends(get_db)
):
    return dashboard_crud.total_pending_review(db)