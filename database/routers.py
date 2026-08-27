from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from database.DBINIT import get_db
from database import crud, schemas
from database.auth_utils import verify_password

router = APIRouter(
    prefix="/auth",
    tags=["Authentication"]
)

@router.post("/register", status_code=status.HTTP_201_CREATED)
def register(user_data: schemas.UserCreateRequest, db: Session = Depends(get_db)):
    existing_user = crud.get_user_by_username(db, user_data.username)
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Username already registered."
        )
    
    new_user = crud.create_user(db, user_data)
    return {"message": "Registered successfully", "username": new_user.username}

@router.post("/login")
def login(login_data: schemas.UserLoginRequest, db: Session = Depends(get_db)):
    user = crud.get_user_by_username(db, login_data.username)
    
    if not user or not verify_password(login_data.password, user.password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid username or password."
        )
    
    return {
        "message": "Login successful",
        "username": user.username,
        "role": user.role,
        "redirect_url": "/dashboard"
    }


@router.put("/candidate/{candidate_id}/status")
def update_candidate_status(
    candidate_id: int,
    status_data: schemas.CandidateStatusRequest,
    db: Session = Depends(get_db)
):
    if status_data.status not in ["Shortlisted", "Rejected"]:
        raise HTTPException(
            status_code=400,
            detail="Status must be Shortlisted or Rejected."
        )

    candidate = crud.update_candidate_status(
        db,
        candidate_id,
        status_data.status,
        status_data.remarks
    )

    if candidate is None:
        raise HTTPException(
            status_code=404,
            detail="Candidate not found."
        )

    return {
        "message": "Candidate status updated successfully",
        "candidate_id": candidate.id,
        "status": candidate.status,
        "remarks": candidate.remarks
    }