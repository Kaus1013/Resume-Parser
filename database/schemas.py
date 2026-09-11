from pydantic import BaseModel

class SkillRequest(BaseModel):
    skills: list[str]
    

class EducationRequest(BaseModel):
    degree: str | None = None
    institution: str | None = None
    year: int | None = None
    gpa: str | None = None
    
class EducationListRequest(BaseModel):
    education: list[EducationRequest]
        
class ExperienceRequest(BaseModel):
    job_title: str | None = None
    company: str | None = None
    duration: str | None = None
    description: list[str] = []
    
class ExperienceListRequest(BaseModel):

    experience: list[ExperienceRequest]
        
class ProjectRequest(BaseModel):
    title: str | None = None
    technologies: list[str] = []
    description: list[str] = []
             
class ProjectListRequest(BaseModel):

    projects: list[ProjectRequest]
    
class ContactRequest(BaseModel):
    name: str | None = None
    email: str | None = None
    phone: str | None = None
    role: str | None = None
    linkedin: str | None = None
    github: str | None = None
    location: str | None = None 
    
class ExtraInfoRequest(BaseModel):
    summary: str | None = None

    certifications: list[str] = []

    achievements: list[str] = []

    hobbies: list[str] = []

    languages: list[str] = []

    awards: list[str] = []

    other_info: str | None = None     

class UserRequest(BaseModel):
    contact: ContactRequest

    summary: str = ""

    education: list[EducationRequest] = []

    experience: list[ExperienceRequest] = []

    projects: list[ProjectRequest] = []

    skills: list[str] = []

    certifications: list[str] = []

    achievements: list[str] = []

    
class UserCreateRequest(BaseModel):
    username: str
    password: str
    role: str = "user"


class UserLoginRequest(BaseModel):
    username: str
    password: str

class CandidateStatusRequest(BaseModel):
    status: str
    remarks: str = ""
class TokenResponse(BaseModel):
    access_token: str
    token_type: str

