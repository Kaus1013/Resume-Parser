# Database API

## Overview

This folder contains the FastAPI service that stores and returns parsed candidate resume data in SQLite.

The API is used in two ways:

- Directly through POST `/candidate/profile`
- Indirectly through the main upload API, which now parses a resume and saves the result to the database automatically

## Technologies used

- Python
- FastAPI
- SQLAlchemy
- SQLite
- Pydantic
- Uvicorn

## Files

- [api.py](api.py): FastAPI routes
- [crud.py](crud.py): database operations
- [models.py](models.py): SQLAlchemy models
- [schemas.py](schemas.py): request bodies
- [DBINIT.py](DBINIT.py): database engine and session setup
- [dashboard.py](dashboard.py): dashboard routes
- [dashboard_crud.py](dashboard_crud.py): dashboard queries

## Database design

### Candidate

- id
- name
- email
- phone
- linkedin
- github
- location

### Skills

- id
- candidate_id
- skill

### Education

- id
- candidate_id
- degree
- institution
- year
- gpa

### Experience

- id
- candidate_id
- company
- job_title
- duration
- description

### Projects

- id
- candidate_id
- name
- technology
- description

### Extra info

- id
- candidate_id
- summary
- certifications
- achievements

## How the database flow works

1. The upload API parses the resume into structured JSON.
2. That JSON is converted into the `UserRequest` model.
3. `create_candidate_profile(...)` creates the candidate row.
4. Related rows are inserted into skills, education, experience, projects, and extra info tables.
5. The profile can then be read back using `/candidate/{id}/profile`.

## APIs

### Candidate profile

- POST `/candidate/profile`
- GET `/candidate/{candidate_id}/profile`

### Candidate CRUD

- GET `/candidate`
- GET `/candidate/{candidate_id}`
- PUT `/candidate/{candidate_id}`
- DELETE `/candidate/{candidate_id}`

### Skills

- POST `/candidate/{candidate_id}/skills`
- GET `/candidate/{candidate_id}/skills`

### Education

- POST `/candidate/{candidate_id}/education`
- GET `/candidate/{candidate_id}/education`

### Experience

- POST `/candidate/{candidate_id}/experience`
- GET `/candidate/{candidate_id}/experience`

### Projects

- POST `/candidate/{candidate_id}/projects`
- GET `/candidate/{candidate_id}/projects`

### Dashboard

- Total candidates
- Total skills
- Total education
- Total experience
- Total projects

## How to run

### 1. Install dependencies

```bash
pip install -r requirements.txt
```

### 2. Run the database API

From the project root:

```bash
uvicorn database.api:app --reload
```

### 3. Open Swagger UI

```text
http://127.0.0.1:8000/docs
```

## Example request body for POST /candidate/profile

```json
{
        "contact": {
                "name": "Riya Sharma",
                "email": "riya.sharma@example.com",
                "phone": "+91 9876543210",
                "linkedin": "https://linkedin.com/in/riya-sharma",
                "github": "https://github.com/riyasharma",
                "location": "Bengaluru, India"
        },
        "summary": "Backend-focused developer with Python and FastAPI experience.",
        "education": [
                {
                        "degree": "B.Tech Computer Science",
                        "institution": "ABC Institute of Technology",
                        "year": 2024,
                        "gpa": "8.7"
                }
        ],
        "experience": [
                {
                        "job_title": "Software Engineer Intern",
                        "company": "Acme Tech",
                        "duration": "Jan 2024 - Jun 2024",
                        "description": [
                                "Built internal REST APIs with FastAPI",
                                "Improved DB query performance"
                        ]
                }
        ],
        "projects": [],
        "skills": ["Python", "FastAPI", "SQLAlchemy", "SQLite"],
        "certifications": ["AWS Cloud Practitioner"],
        "achievements": ["Top 5 in college hackathon"]
}
```

## Notes

- Existing SQLite files may not match the latest models.
- If you see a missing-column error, recreate or migrate the database.
- The upload API now saves the parsed JSON into the database automatically, so Swagger testing can start from `/upload`.