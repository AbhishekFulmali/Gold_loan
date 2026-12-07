from fastapi import APIRouter, Depends
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session

from app.services.auth_service import AuthService
from app.core.dependencies import get_user_service
from app.schemas.auth import TokenResponse, RefreshTokenRequest, RefreshTokenResponse
from app.db.session import get_oracle_db

router = APIRouter(prefix="/auth", tags=["Authentication"])


@router.post("/login", response_model = TokenResponse)
async def login(
    form_data: OAuth2PasswordRequestForm = Depends(),
    user_service = Depends(get_user_service),
    oracle_db: Session = Depends(get_oracle_db)
):
    """
        accepts form-data, not json
        content-type should be application/x-www-form-urlencoded
    """
    username = form_data.username
    password = form_data.password
    print(username, password)
    auth_service = AuthService(oracle_db=oracle_db)
    return auth_service.login_for_access_token(username, password, user_service, decode_credentials = True)

@router.post("/refresh", response_model = RefreshTokenResponse)
async def refresh_token(refresh_request: RefreshTokenRequest):
    auth_service = AuthService()
    return auth_service.refresh_access_token(refresh_request.refresh_token)


@router.post("/logout")
async def logout():
    return {"message": "Logout successful"}