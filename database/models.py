from sqlalchemy import Column, Integer, String, Text
from .DBINIT import Base
from sqlalchemy import ForeignKey


class Candidate(Base):
    __tablename__ = "candidates"

    id = Column(Integer, primary_key=True, index=True)

    name = Column(String)
    email = Column(String)
    phone = Column(String)
    role = Column(String)
    linkedin = Column(String)
    github = Column(String)
    location = Column(String)

    status = Column(String, default="Pending Review")
    remarks = Column(Text, nullable=True)
    
class Skill(Base):

    __tablename__ = "skills"

    id = Column(Integer, primary_key=True, index=True)

    candidate_id = Column(
        Integer,
        ForeignKey("candidates.id")
    )

    skill = Column(String)

class Education(Base):
    __tablename__ = "education"

    id = Column(Integer, primary_key=True, index=True)

    candidate_id = Column(
        Integer,
        ForeignKey("candidates.id")
    )

    degree = Column(String)

    institution = Column(String)

    year = Column(Integer)

    gpa = Column(String)      
    
class Experience(Base):
    __tablename__ = "experience"

    id = Column(Integer, primary_key=True, index=True)

    candidate_id = Column(
        Integer,
        ForeignKey("candidates.id")
    )

    company = Column(String)

    job_title = Column(String)

    duration = Column(String)
    
    description = Column(Text)  
    
class Project(Base):
    __tablename__ = "projects"

    id = Column(Integer, primary_key=True, index=True)

    candidate_id = Column(
        Integer,
        ForeignKey("candidates.id")
    )

    name = Column(String)

    technology = Column(String)

    description = Column(Text)   
    
class ExtraInfo(Base):
    __tablename__ = "extra_info"

    id = Column(Integer, primary_key=True, index=True)

    candidate_id = Column(
        Integer,
        ForeignKey("candidates.id")
    )

    summary = Column(Text, nullable=True)

    certifications = Column(Text, nullable=True)

    achievements = Column(Text, nullable=True)

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)

    username = Column(String, unique=True, nullable=False)

    password = Column(String, nullable=False)

    role = Column(String, nullable=False)
       