from sqlalchemy.orm import Session
from .models import Candidate
from .models import Skill
from .models import Education
from .models import Experience
from .models import Project
from .models import ExtraInfo
from .models import User
from .schemas import UserCreateRequest
from .auth_utils import hash_password

def create_candidate(db: Session, user):
    candidate = Candidate(
        name=user.contact.name,
        email=user.contact.email,
        phone=user.contact.phone,
        role=user.contact.role,
        linkedin=user.contact.linkedin,
        github=user.contact.github,
        location=user.contact.location,
        status="Pending Review",
        remarks=""
    )

    db.add(candidate)
    db.commit()
    db.refresh(candidate)

    return candidate

def get_candidate_by_id(db: Session, candidate_id: int):

    return db.query(Candidate).filter(
        Candidate.id == candidate_id
    ).first()

def update_candidate(
    db: Session,
    candidate_id: int,
    user
):

    candidate = db.query(Candidate).filter(
        Candidate.id == candidate_id
    ).first()

    if candidate is None:
        return None

    candidate.name = user.contact.name
    candidate.email = user.contact.email
    candidate.phone = user.contact.phone
    candidate.role = user.contact.role
    candidate.linkedin = user.contact.linkedin
    candidate.github = user.contact.github
    candidate.location = user.contact.location

    db.commit()
    db.refresh(candidate)

    return candidate

def delete_candidate(
    db: Session,
    candidate_id: int
):

    candidate = db.query(Candidate).filter(
        Candidate.id == candidate_id
    ).first()

    if candidate is None:
        return None

    db.delete(candidate)

    db.commit()

    return candidate    


def add_skills(
    db: Session,
    candidate_id: int,
    skills: list[str]
):

    candidate = db.query(Candidate).filter(
        Candidate.id == candidate_id
    ).first()

    if not candidate:
        return {
            "message": "Candidate Not Found"
        }

    for skill in skills:
        new_skill = Skill(
            candidate_id=candidate_id,
            skill=skill
        )
        db.add(new_skill)

    db.commit()

    return {
        "message": "Skills Added Successfully"
    }
def get_skills(
    db: Session,
    candidate_id: int
):
    return db.query(Skill).filter(
        Skill.candidate_id == candidate_id
    ).all() 
    
def add_education(
    db: Session,
    candidate_id: int,
    education_list
):

    for edu in education_list:

        new_education = Education(

          candidate_id=candidate_id,

          degree=edu.degree,

          institution=edu.institution,

          year=edu.year,

           gpa=edu.gpa
       )

        db.add(new_education)

    db.commit()

    return {
        "message":"Education Added Successfully"
    }
    
def get_education(
    db: Session,
    candidate_id: int
):
    return db.query(Education).filter(
        Education.candidate_id == candidate_id
    ).all()
    
def add_experience(
    db: Session,
    candidate_id: int,
    experience_list
):

    for exp in experience_list:
        description_text = "\n".join(exp.description) if isinstance(exp.description, list) else exp.description

        new_exp = Experience(
            candidate_id=candidate_id,
            company=exp.company,

            job_title=exp.job_title,

            duration=exp.duration,
           
            description=description_text
        )

        db.add(new_exp)

    db.commit()

    return {
        "message": "Experience Added Successfully"
    }

    
def get_experience(
    db: Session,
    candidate_id: int
):

    return db.query(Experience).filter(
        Experience.candidate_id == candidate_id
    ).all()                    
    
def add_projects(
    db: Session,
    candidate_id: int,
    projects
):

    for project in projects:
        technologies_text = "\n".join(project.technologies) if isinstance(project.technologies, list) else project.technologies
        description_text = "\n".join(project.description) if isinstance(project.description, list) else project.description

        new_project = Project(

            candidate_id = candidate_id,

            name = project.title,

            technology = technologies_text,

            description = description_text
        )

        db.add(new_project)

    db.commit()

    return {
        "message": "Projects Added Successfully"
    }    
 
def get_projects(
    db: Session,
    candidate_id: int
):

    return db.query(Project).filter(
        Project.candidate_id == candidate_id
    ).all()
    
def add_extra_info(db, candidate_id, user):

    extra = ExtraInfo(
        candidate_id=candidate_id,
        summary=user.summary,
        certifications="\n".join(user.certifications),
        achievements="\n".join(user.achievements),
        
        
    )

    db.add(extra)
    db.commit()    
   
def get_extra_info(
    db,
    candidate_id
):

    return db.query(
        ExtraInfo
    ).filter(
        ExtraInfo.candidate_id == candidate_id
    ).first()
       
    
def get_candidate_profile(
    db: Session,
    candidate_id: int
):

    candidate = get_candidate_by_id(db, candidate_id)

    if not candidate:
        return None

    skills = get_skills(db, candidate_id)

    education = get_education(db, candidate_id)

    experience = get_experience(db, candidate_id)

    projects = get_projects(db, candidate_id)
    
    extra = get_extra_info(  db, candidate_id)
     
    return {
        "candidate": candidate,
        "skills": skills,
        "education": education,
        "experience": experience,
        "projects": projects,
        "extra_info": extra
    }        
def create_candidate_profile(
    db: Session,
    user):
    candidate = create_candidate(db, user)
    add_skills(db, candidate.id, user.skills)

    add_education(db, candidate.id, user.education)

    add_experience(db, candidate.id, user.experience)

    add_projects(db, candidate.id, user.projects)
    
    add_extra_info(
    db,
    candidate.id,
    user
)

    return {
        "message": "Candidate Profile Saved Successfully",
        "candidate_id": candidate.id
    }

def create_user(db: Session, user: UserCreateRequest):

    existing_user = db.query(User).filter(
        User.username == user.username
    ).first()

    if existing_user:
        return None

    hashed_pwd = hash_password(user.password)

    new_user = User(
        username=user.username,
        password=hashed_pwd,
        role=user.role
    )

    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    return new_user

def get_user_by_username(db: Session, username: str):
    return db.query(User).filter(
        User.username == username
    ).first()

def get_all_candidates(db: Session):

    candidates = db.query(Candidate).all()

    result = []

    for candidate in candidates:

        experience_count = (
            db.query(Experience)
            .filter(
                Experience.candidate_id == candidate.id
            )
            .count()
        )

        result.append({
            "id": candidate.id,
            "name": candidate.name,
            "email": candidate.email,
            "phone": candidate.phone,
            "role": candidate.role,
            "linkedin": candidate.linkedin,
            "github": candidate.github,
            "location": candidate.location,
            "status": candidate.status,
            "remarks": candidate.remarks,
            "experience": (
                "Experienced"
                if experience_count > 0
                else "Fresher"
            )
        })

    return result

def update_candidate_status(
    db: Session,
    candidate_id: int,
    status: str,
    remarks: str = ""
):
    candidate = db.query(Candidate).filter(
        Candidate.id == candidate_id
    ).first()

    if candidate is None:
        return None

    candidate.status = status
    candidate.remarks = remarks

    db.commit()
    db.refresh(candidate)

    return candidate