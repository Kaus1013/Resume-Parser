# Resume Parser

This project parses uploaded resumes, splits them into sections, converts them into structured JSON, and saves the parsed profile into SQLite.

## What the project does

- Accepts PDF or DOCX resumes through an upload endpoint
- Extracts text from the file
- Segregates the text into resume sections
- Parses the sections into structured JSON
- Saves the JSON to the `sections/` folder
- Immediately stores the parsed candidate profile in the database
- Exposes candidate CRUD and profile APIs through FastAPI

## Main files

- [api.py](api.py): upload endpoint that parses a resume and writes the result to the database
- [segregator.py](segregator.py): extracts text from files and splits it into sections
- [parser.py](parser.py): converts section text into structured JSON
- [database/api.py](database/api.py): candidate/profile API
- [database/crud.py](database/crud.py): database write and read helpers
- [database/models.py](database/models.py): SQLAlchemy models
- [database/schemas.py](database/schemas.py): request models used by the APIs

## How the code works

1. A user uploads a resume to POST `/upload`.
2. The file is saved to `resumes/`.
3. The text is extracted with `segregator.py`.
4. The text is split into sections.
5. `parser.py` converts those sections into structured JSON.
6. The JSON is saved to `sections/<resume_name>_structured.json`.
7. The same parsed data is converted into the database request model.
8. The profile is saved into SQLite through `database/crud.py`.

## API overview

### Upload API

- POST `/upload`
- Accepts a PDF or DOCX file
- Returns the parsed profile and the database save result

### Database API

- POST `/candidate/profile`
- GET `/candidate`
- GET `/candidate/{candidate_id}`
- PUT `/candidate/{candidate_id}`
- DELETE `/candidate/{candidate_id}`
- POST `/candidate/{candidate_id}/skills`
- GET `/candidate/{candidate_id}/skills`
- POST `/candidate/{candidate_id}/education`
- GET `/candidate/{candidate_id}/education`
- POST `/candidate/{candidate_id}/experience`
- GET `/candidate/{candidate_id}/experience`
- POST `/candidate/{candidate_id}/projects`
- GET `/candidate/{candidate_id}/projects`
- GET `/candidate/{candidate_id}/profile`

## How to run

### 1. Install dependencies

```bash
pip install -r requirements.txt
```

### 2. Run the upload parser API

From the project root:

```bash
uvicorn api:app --reload
```

### 3. Run the database API

From the project root in a second terminal:

```bash
uvicorn database.api:app --reload
```

### 4. Open Swagger UI

- Upload API: http://127.0.0.1:8000/docs
- If the database API is running on another port, open that port’s `/docs` page too

## Example upload request

Use Swagger UI or a client like Postman to upload a PDF/DOCX file to POST `/upload`.

## Example database profile request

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

- The application uses SQLite.
- Existing `resume.db` files may need a schema refresh if the models changed.
- The upload endpoint now saves the parsed profile to the database automatically.
