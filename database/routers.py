from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm

from sqlalchemy.orm import Session

from database.DBINIT import get_db
from database import crud, schemas
from database.auth_utils import (
    verify_password,
    create_access_token
)


# ==========================================
# AUTHENTICATION ROUTER
# ==========================================

router = APIRouter(
    prefix="/auth",
    tags=["Authentication"]
)


# ==========================================
# REGISTER
# ==========================================

@router.post(
    "/register",
    status_code=status.HTTP_201_CREATED
)
def register(
    user_data: schemas.UserCreateRequest,
    db: Session = Depends(get_db)
):

    # --------------------------------------
    # CHECK IF USER ALREADY EXISTS
    # --------------------------------------

    existing_user = crud.get_user_by_username(
        db,
        user_data.username
    )

    if existing_user:

        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Username already registered."
        )

    # --------------------------------------
    # CREATE USER
    # --------------------------------------

    new_user = crud.create_user(
        db,
        user_data
    )

    return {
        "message": "Registered successfully",
        "username": new_user.username
    }


# ==========================================
# LOGIN
# ==========================================

@router.post(
    "/login",
    response_model=schemas.TokenResponse
)
def login(
    form_data: OAuth2PasswordRequestForm = Depends(),
    db: Session = Depends(get_db)
):

    # --------------------------------------
    # FIND USER
    # --------------------------------------

    user = crud.get_user_by_username(
        db,
        form_data.username
    )

    # --------------------------------------
    # CHECK USER
    # --------------------------------------

    if user is None:

        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid username or password",
            headers={
                "WWW-Authenticate": "Bearer"
            }
        )

    # --------------------------------------
    # CHECK PASSWORD
    # --------------------------------------

    if not verify_password(
        form_data.password,
        user.password
    ):

        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid username or password",
            headers={
                "WWW-Authenticate": "Bearer"
            }
        )

    # --------------------------------------
    # CREATE JWT
    # --------------------------------------

    access_token = create_access_token(
        data={
            "sub": user.username,
            "role": user.role
        }
    )

    # --------------------------------------
    # RETURN TOKEN
    # --------------------------------------

    return {
        "access_token": access_token,
        "token_type": "bearer"
    }