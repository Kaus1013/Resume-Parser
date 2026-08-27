from fastapi import FastAPI, UploadFile, File, HTTPException
import pdfplumber
import docx
import re
from pathlib import Path
import json

UPLOAD_DIR = Path("resumes")
SECTION_DIR = Path("sections")

UPLOAD_DIR.mkdir(exist_ok=True)
SECTION_DIR.mkdir(exist_ok=True)


# -----------------------------
# Supported Section Headings
# -----------------------------

SECTION_MAP = {
    "contact_information": [
        "contact information"
    ],
    "summary": [
        "summary",
        "professional summary",
        "objective",
        "career objective",
        "profile"
    ],
    "education": [
        "education",
        "academic background",
        "academic qualifications"
    ],
    "experience": [
        "experience",
        "professional experience",
        "work experience",
        "employment history",
        "career history"
    ],
    "projects": [
        "projects",
        "academic projects",
        "personal projects"
    ],
    "skills": [
        "skills",
        "technical skills",
        "skill set",
        "core competencies"
    ],
    "certifications": [
        "certifications",
        "certificates",
        "licenses"
    ],
    "achievements": [
        "achievements",
        "awards",
        "honors"
    ],
    "publications": [
        "publications",
        "research publications",
        "papers"
    ],
    "languages": [
        "languages",
        "language proficiency"
    ]
}

# Reverse lookup
HEADING_LOOKUP = {}

for section, headings in SECTION_MAP.items():
    for heading in headings:
        HEADING_LOOKUP[heading.lower()] = section


# --------------------------------
# PDF Extraction
# --------------------------------

def extract_pdf(file_path):
    text = ""

    with pdfplumber.open(file_path) as pdf:
        for page in pdf.pages:
            page_text = page.extract_text()
            if page_text:
                text += page_text + "\n"

    return text

# --------------------------------
# DOCX Extraction
# --------------------------------

def extract_docx(file_path):
    document = docx.Document(file_path)
    return "\n".join([p.text for p in document.paragraphs])


# --------------------------------
# Section Segregation
# --------------------------------

def segregate_sections(text: str):

    sections = {key: "" for key in SECTION_MAP.keys()}

    current_section = "contact_information"

    lines = text.splitlines()

    for line in lines:

        cleaned = line.strip()

        if not cleaned:
            continue
        
        normalized = re.sub(r'[:\-\s]+$', '', cleaned.lower())

        if normalized in HEADING_LOOKUP:
            current_section = HEADING_LOOKUP[normalized]
            continue

        sections[current_section] += cleaned + "\n"

    return sections

