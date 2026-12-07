from fastapi import APIRouter, Depends
from app.api.v1 import auth

unprotected_router = APIRouter()

unprotected_router.include_router(
    auth.router,
    tags=["Authentication"]
)