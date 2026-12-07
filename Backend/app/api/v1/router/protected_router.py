from fastapi import APIRouter, Depends
from app.api.v1 import get_zone_region, user, appraiser_attendance_routes
from app.core.dependencies import validate_token

protected_router = APIRouter(dependencies=[Depends(validate_token)])

protected_router.include_router(get_zone_region.router, tags=["Location Management"])
protected_router.include_router(user.router, tags=["User"])
protected_router.include_router(appraiser_attendance_routes.router, tags=["Appraiser Attendance"])
