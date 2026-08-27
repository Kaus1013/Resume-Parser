import re
from typing import List, Optional
from pydantic import BaseModel, Field

# -----------------------------------------------------------------
# Pydantic Schemas for Structured Output
# -----------------------------------------------------------------

class ContactInformation(BaseModel):
    name: Optional[str] = None
    email: Optional[str] = None
    phone: Optional[str] = None
    linkedin: Optional[str] = None
    github: Optional[str] = None
    location: Optional[str] = None

class Education(BaseModel):
    degree: Optional[str] = None
    institution: Optional[str] = None
    year: Optional[str] = None
    gpa: Optional[str] = None

class Experience(BaseModel):
    job_title: Optional[str] = None
    company: Optional[str] = None
    duration: Optional[str] = None
    description: List[str] = Field(default_factory=list)

class Project(BaseModel):
    title: Optional[str] = None
    description: List[str] = Field(default_factory=list)

class StructuredResume(BaseModel):
    contact: ContactInformation
    summary: Optional[str] = None
    education: List[Education] = Field(default_factory=list)
    experience: List[Experience] = Field(default_factory=list)
    projects: List[Project] = Field(default_factory=list)
    skills: List[str] = Field(default_factory=list)
    certifications: List[str] = Field(default_factory=list)
    achievements: List[str] = Field(default_factory=list)


# -----------------------------------------------------------------
# Parsing Functions for Individual Sections
# -----------------------------------------------------------------

def parse_contact_info(text: str) -> ContactInformation:
    """Extracts name, email, phone, LinkedIn, GitHub, and location from text."""
    contact = ContactInformation()
    
    # Name extraction
    lines = [line.strip() for line in text.splitlines() if line.strip()]
    if lines:
        first_line = lines[0]
        if "contact" in first_line.lower() or "@" in first_line:
            match = re.search(r'Name:\s*([^\n|]+)', text, re.IGNORECASE)
            if match:
                contact.name = match.group(1).strip()
        else:
            contact.name = first_line.split('|')[0].strip()

    # Email Regex
    email_match = re.search(r'\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b', text)
    if email_match:
        contact.email = email_match.group(0)
        
    # Phone Regex (supports international codes and formats)
    phone_match = re.search(r'(\+\d{1,3}[\s-]?)?\(?\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4}', text)
    if phone_match:
        contact.phone = phone_match.group(0)
        
    # LinkedIn URL
    linkedin_match = re.search(r'(https?://)?(www\.)?linkedin\.com/in/[A-Za-z0-9_-]+/?', text)
    if linkedin_match:
        contact.linkedin = linkedin_match.group(0)
        
    # GitHub URL
    github_match = re.search(r'(https?://)?(www\.)?github\.com/[A-Za-z0-9_-]+/?', text)
    if github_match:
        contact.github = github_match.group(0)
        
    return contact


def parse_education(text: str) -> List[Education]:
    """Extracts education milestones (Degrees, Universities, Years, GPAs)."""
    educations = []
    lines = [line.strip() for line in text.splitlines() if line.strip()]
    
    degree_keywords = ["b.tech", "m.tech", "b.e", "m.e", "bsc", "msc", "bba", "mba", "ph.d", "bachelor", "master", "degree"]
    
    current_edu = Education()
    for line in lines:
        lower_line = line.lower()
        
        # Check for degree keywords
        if any(kw in lower_line for kw in degree_keywords):
            if current_edu.degree or current_edu.institution:
                educations.append(current_edu)
                current_edu = Education()
            current_edu.degree = line
            continue
            
        # Check for Year ranges (e.g., 2019 - 2023)
        year_match = re.search(r'\b(20\d{2}|19\d{2})\s*[-–to]+\s*(20\d{2}|19\d{2}|present|current)\b', lower_line)
        if year_match:
            current_edu.year = year_match.group(0)
            continue
            
        # Check for GPA/CGPA/Percentage
        gpa_match = re.search(r'\b(gpa|cgpa|percentage|marks)[\s:-]*([0-9.]+%?)', lower_line)
        if gpa_match:
            current_edu.gpa = gpa_match.group(0)
            continue
            
        # Otherwise, treat as institution name if not set
        if not current_edu.institution and not any(char.isdigit() for char in line):
            current_edu.institution = line

    if current_edu.degree or current_edu.institution:
        educations.append(current_edu)
        
    return educations


def parse_skills(text: str) -> List[str]:
    """Cleans and extracts skills into a distinct list."""
    skills = []
    # Split by commas, bullets, or newlines
    tokens = re.split(r'[,•|\n]+', text)
    for token in tokens:
        cleaned = token.strip()
        if cleaned and len(cleaned) < 30:  # Avoid capturing long sentences as skills
            skills.append(cleaned)
    return list(set(skills)) # Deduplicate


def parse_experience(text: str) -> List[Experience]:
    """Extracts job titles, companies, dates, and bullet points."""
    experiences = []
    lines = [line.strip() for line in text.splitlines() if line.strip()]
    
    current_exp = Experience()
    for line in lines:
        # Look for date patterns in experience headers
        date_match = re.search(r'\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec|[0-9]{1,2}/[0-9]{2,4})\b', line.lower())
        
        if date_match and not current_exp.duration:
            current_exp.duration = line
        elif line.startswith(('•', '-', '*')):
            current_exp.description.append(line.lstrip('•-* '))
        else:
            if current_exp.job_title:
                experiences.append(current_exp)
                current_exp = Experience()
            current_exp.job_title = line
            
    if current_exp.job_title:
        experiences.append(current_exp)
        
    return experiences


def parse_projects(text: str) -> List[Project]:
    """Extracts project titles and descriptions."""
    projects = []
    lines = [line.strip() for line in text.splitlines() if line.strip()]
    
    current_proj = Project()
    for line in lines:
        # Check for bullet points (descriptions)
        if line.startswith(('•', '-', '*')):
            current_proj.description.append(line.lstrip('•-* '))
        else:
            # Treat as a new project title if a title already exists
            if current_proj.title:
                projects.append(current_proj)
                current_proj = Project()
            current_proj.title = line
            
    if current_proj.title:
        projects.append(current_proj)
        
    return projects


# -----------------------------------------------------------------
# Master Parser Entry Point
# -----------------------------------------------------------------

def parse_resume_sections(sections: dict) -> dict:
    """
    Takes the segregated sections dictionary and returns 
    a fully structured JSON-compatible dictionary.
    """
    structured_data = StructuredResume(
        contact=parse_contact_info(sections.get("contact_information", "")),
        summary=sections.get("summary", "").strip(),
        education=parse_education(sections.get("education", "")),
        experience=parse_experience(sections.get("experience", "")),
        projects=parse_projects(sections.get("projects", "")),
        skills=parse_skills(sections.get("skills", "")),
        certifications=[c.strip() for c in sections.get("certifications", "").splitlines() if c.strip()],
        achievements=[a.strip() for a in sections.get("achievements", "").splitlines() if a.strip()]
    )
    
    return structured_data.model_dump()