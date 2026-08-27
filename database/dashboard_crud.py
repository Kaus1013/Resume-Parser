from sqlalchemy.orm import Session
from sqlalchemy import func

from .models import Candidate
from .models import Skill
from .models import Education
from .models import Experience
from .models import Project

from .models import Candidate, Skill

def total_candidates(db: Session):

    total = db.query(func.count(Candidate.id)).scalar()

    return {
        "total_candidates": total
    }

def total_skills(db: Session):

    total = db.query(func.count(Skill.id)).scalar()

    return {
        "total_skills": total
    }
def total_education(db: Session):

    total = db.query(func.count(Education.id)).scalar()

    return {
        "total_education": total
    }
    
def total_experience(db: Session):

    total = db.query(func.count(Experience.id)).scalar()

    return {
        "total_experience": total
    }
    
def total_projects(db: Session):

    total = db.query(func.count(Project.id)).scalar()

    return {
        "total_projects": total
    }
def search_by_skill(
    db: Session,
    skill_name: str
):

    return (
        db.query(Candidate)
        .join(
            Skill,
            Candidate.id == Skill.candidate_id
        )
        .filter(
           func.lower(Skill.skill) == skill_name.lower()
        )
        .all()
    )
def search_by_degree(db: Session, degree: str):

    return (
        db.query(Candidate)
        .join(Education)
        .filter(func.lower(Education.degree) == degree.lower())
        .all()
    )

def search_by_institution(db: Session, institution: str):

    return (
        db.query(Candidate)
        .join(Education)
        .filter(func.lower(Education.institution) == institution.lower())
        .all()
    )
def search_by_company(db: Session, company: str):

    return (
        db.query(Candidate)
        .join(Experience)
        .filter(func.lower(Experience.company) == company.lower())
        .all()
    )
def search_by_technology(db: Session, technology: str):

    return (
        db.query(Candidate)
        .join(Project)
        .filter(func.lower(Project.technology).contains(technology).lower())
        .all()
    )

                    
def skill_count(db: Session):

    rows = (
    db.query(
        Skill.skill,
        func.count(Skill.id).label("count")
    )
    .group_by(Skill.skill)
    .all()
)

    return [
    {
        "skill": row.skill,
        "count": row.count
    }
    for row in rows
]                     
def get_all_candidates(db: Session):

    return db.query(Candidate).all()

def total_shortlisted(db: Session):
    total = db.query(Candidate).filter(
        Candidate.status == "Shortlisted"
    ).count()

    return {
        "shortlisted": total
    }


def total_rejected(db: Session):
    total = db.query(Candidate).filter(
        Candidate.status == "Rejected"
    ).count()

    return {
        "rejected": total
    }


def total_pending_review(db: Session):
    total = db.query(Candidate).filter(
        Candidate.status == "Pending Review"
    ).count()

    return {
        "pending_review": total
    }


def total_freshers(db: Session):
    total = (
        db.query(Candidate)
        .outerjoin(
            Experience,
            Candidate.id == Experience.candidate_id
        )
        .filter(Experience.id == None)
        .count()
    )

    return {
        "freshers": total
    }


def total_experienced(db: Session):
    total = (
        db.query(Candidate)
        .join(
            Experience,
            Candidate.id == Experience.candidate_id
        )
        .distinct()
        .count()
    )

    return {
        "experienced": total
    }

def total_freshers(db: Session):
    total = (
        db.query(Candidate)
        .outerjoin(Experience, Candidate.id == Experience.candidate_id)
        .filter(Experience.id == None)
        .count()
    )

    return {
        "total_freshers": total
    }


def total_experienced(db: Session):
    total = (
        db.query(Candidate)
        .join(Experience, Candidate.id == Experience.candidate_id)
        .distinct()
        .count()
    )

    return {
        "total_experienced": total
    }
def total_shortlisted(db: Session):

    total = (
        db.query(Candidate)
        .filter(Candidate.status == "Shortlisted")
        .count()
    )

    return {
        "total_shortlisted": total
    }


def total_rejected(db: Session):

    total = (
        db.query(Candidate)
        .filter(Candidate.status == "Rejected")
        .count()
    )

    return {
        "total_rejected": total
    }


def total_pending_review(db: Session):

    total = (
        db.query(Candidate)
        .filter(Candidate.status == "Pending Review")
        .count()
    )

    return {
        "total_pending_review": total
    }