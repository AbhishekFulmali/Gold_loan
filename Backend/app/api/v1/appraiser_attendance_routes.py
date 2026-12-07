from typing import Any, Dict, List, Tuple
from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.orm import Session

from app.core.dependencies import require_role
from app.db.session import get_oracle_db
from app.schemas.appraiser_attendance import (
    AppraiserAttendanceCreate,
    AppraiserAttendanceReportResponse,
    AppraiserAttendanceResponse,
    AppraiserOptionResponse,
    AppraiserProfileHistoryResponse,
    FinancialYearOption,
)
from app.services.appraiser_attendance_service import AppraiserAttendanceService

router = APIRouter(
    prefix="/appraiser-attendance",
    tags=["Appraiser Attendance"],
)


@router.get(
    "/appraisers",
    response_model=List[AppraiserOptionResponse],
    summary="List eligible appraisers for authenticated user's branch",
)
async def get_branch_appraisers(
    db: Session = Depends(get_oracle_db),
    client_details: Tuple[str, Dict[str, Any]] = Depends(
        require_role(["MAKER", "CHECKER", "ADMIN"])
    ),
):
    _, user_info = client_details
    service = AppraiserAttendanceService(db)
    return service.get_eligible_appraisers(user_info)


@router.post(
    "/",
    response_model=AppraiserAttendanceResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Submit appraiser attendance for authenticated user's branch",
)
async def submit_appraiser_attendance(
    payload: AppraiserAttendanceCreate,
    db: Session = Depends(get_oracle_db),
    client_details: Tuple[str, Dict[str, Any]] = Depends(require_role(["MAKER"])),
):
    _, user_info = client_details
    service = AppraiserAttendanceService(db)
    return service.submit_attendance(payload, user_info)


@router.get(
    "/",
    response_model=List[AppraiserAttendanceResponse],
    summary="List recent appraiser attendance records for authenticated user's branch",
)
async def list_branch_attendance(
    limit: int = Query(100, ge=1, le=500),
    db: Session = Depends(get_oracle_db),
    client_details: Tuple[str, Dict[str, Any]] = Depends(
        require_role(["MAKER", "CHECKER", "ADMIN"])
    ),
):
    _, user_info = client_details
    service = AppraiserAttendanceService(db)
    return service.list_attendance(user_info, limit=limit)


@router.get(
    "/financial-years",
    response_model=List[FinancialYearOption],
    summary="List available financial years (April to March)",
)
async def get_financial_years(
    db: Session = Depends(get_oracle_db),
    client_details: Tuple[str, Dict[str, Any]] = Depends(
        require_role(["MAKER", "CHECKER", "ADMIN"])
    ),
):
    service = AppraiserAttendanceService(db)
    return service.get_financial_years()


@router.get(
    "/report",
    response_model=AppraiserAttendanceReportResponse,
    summary="Get monthly appraiser attendance MIS report",
)
async def get_appraiser_attendance_report(
    financial_year: str = Query(..., description="Financial Year in YYYY-YY format (e.g. 2026-27)"),
    month: int = Query(..., ge=1, le=12, description="Month number (1-12)"),
    db: Session = Depends(get_oracle_db),
    client_details: Tuple[str, Dict[str, Any]] = Depends(
        require_role(["MAKER", "CHECKER", "ADMIN"])
    ),
):
    _, user_info = client_details
    service = AppraiserAttendanceService(db)
    return service.get_attendance_report(
        financial_year=financial_year,
        month=month,
        user_info=user_info,
    )


@router.get(
    "/appraiser/{appraiser_id}/history",
    response_model=AppraiserProfileHistoryResponse,
    summary="Get appraiser profile and attendance timeline",
)
async def get_appraiser_profile_history(
    appraiser_id: str,
    limit: int = Query(60, ge=1, le=365),
    db: Session = Depends(get_oracle_db),
    client_details: Tuple[str, Dict[str, Any]] = Depends(
        require_role(["MAKER", "CHECKER", "ADMIN"])
    ),
):
    _, user_info = client_details
    service = AppraiserAttendanceService(db)
    return service.get_appraiser_profile_history(
        appraiser_id=appraiser_id,
        user_info=user_info,
        limit=limit,
    )
