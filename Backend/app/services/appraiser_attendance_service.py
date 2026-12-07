import calendar
import logging
import re
from datetime import date, datetime, timedelta
from typing import Any, Dict, List, Optional

from fastapi import HTTPException, status
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.core.exceptions import BadRequestException, ForbiddenException
from app.models.appraiser_attendance import AppraiserAttendance
from app.repositories.appraiser_attendance_repo import AppraiserAttendanceRepository
from app.schemas.appraiser_attendance import (
    AppraiserAttendanceCreate,
    AppraiserAttendanceReportResponse,
    AppraiserAttendanceReportRow,
    AppraiserAttendanceResponse,
    AppraiserOptionResponse,
    AppraiserProfileHistoryResponse,
    AppraiserProfileSummary,
    FinancialYearOption,
)

logger = logging.getLogger(__name__)

# Configurable business rules (Section 11 — kept explicit and non-hardcoded)
ALLOW_FUTURE_ATTENDANCE: bool = False
ALLOW_BACKDATED_ATTENDANCE: bool = True
MAX_BACKDATE_DAYS: Optional[int] = None  # Set integer (e.g. 7) to restrict backdating

FY_PATTERN = re.compile(r"^(\d{4})-(\d{2})$")


class AppraiserAttendanceService:
    def __init__(self, db: Session):
        self.db = db
        self.repo = AppraiserAttendanceRepository(db)

    @staticmethod
    def _extract_branch_context(user_info: Dict[str, Any]) -> tuple[int, str]:
        branch_id = user_info.get("branchId")
        if branch_id is None:
            raise ForbiddenException("Authenticated user does not have a valid branch context.")
        branch_name = str(user_info.get("branchName") or f"Branch {branch_id}")
        return int(branch_id), branch_name

    @staticmethod
    def _extract_employee_id(user_info: Dict[str, Any]) -> int:
        pf_id = user_info.get("pfId")
        if pf_id is None:
            raise ForbiddenException("Authenticated user does not have a valid employee ID.")
        return int(pf_id)

    def get_eligible_appraisers(
        self, user_info: Dict[str, Any]
    ) -> List[AppraiserOptionResponse]:
        branch_id, _ = self._extract_branch_context(user_info)
        appraisers = self.repo.get_eligible_appraisers_by_branch(branch_id)
        return [AppraiserOptionResponse.model_validate(item) for item in appraisers]

    def submit_attendance(
        self,
        payload: AppraiserAttendanceCreate,
        user_info: Dict[str, Any],
    ) -> AppraiserAttendanceResponse:
        branch_id, _ = self._extract_branch_context(user_info)
        submitted_by = self._extract_employee_id(user_info)

        # 1. Validate attendance date rules
        today = date.today()
        if not ALLOW_FUTURE_ATTENDANCE and payload.attendance_date > today:
            raise BadRequestException("Attendance date cannot be in the future.")
        if not ALLOW_BACKDATED_ATTENDANCE and payload.attendance_date < today:
            raise BadRequestException("Backdated attendance is not permitted.")
        if (
            ALLOW_BACKDATED_ATTENDANCE
            and MAX_BACKDATE_DAYS is not None
            and payload.attendance_date < (today - timedelta(days=MAX_BACKDATE_DAYS))
        ):
            raise BadRequestException(
                f"Attendance date cannot be older than {MAX_BACKDATE_DAYS} days."
            )

        # 2. Verify appraiser eligibility for the authenticated user's branch
        appraiser = self.repo.get_appraiser_for_branch(payload.appraiser_id, branch_id)
        if not appraiser:
            raise BadRequestException(
                "Selected appraiser is not active or not mapped to your branch."
            )

        # 3. Application-level duplicate check
        existing = self.repo.get_existing_attendance(
            branch_id=branch_id,
            appraiser_id=payload.appraiser_id,
            attendance_date=payload.attendance_date,
        )
        if existing:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Attendance is already marked for this appraiser on the selected date.",
            )

        # 4. Transactional save with DB-level unique constraint fallback
        now_utc = datetime.utcnow()
        record = AppraiserAttendance(
            branch_id=branch_id,
            appraiser_id=payload.appraiser_id,
            attendance_date=payload.attendance_date,
            entry_time=payload.entry_time,
            attendance_status=payload.attendance_status.value,
            absence_reason=payload.absence_reason.value if payload.absence_reason else None,
            submitted_by=submitted_by,
            submitted_at=now_utc,
            created_at=now_utc,
        )

        try:
            saved = self.repo.create_attendance(record)
        except IntegrityError:
            self.db.rollback()
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Attendance is already marked for this appraiser on the selected date.",
            )

        logger.info(
            "Appraiser attendance recorded: record_id=%s branch_id=%s date=%s status=%s",
            saved.id,
            saved.branch_id,
            saved.attendance_date,
            saved.attendance_status,
        )

        return AppraiserAttendanceResponse(
            id=saved.id,
            branch_id=saved.branch_id,
            appraiser_id=saved.appraiser_id,
            appraiser_name=appraiser.appraiser_name,
            attendance_date=saved.attendance_date,
            entry_time=saved.entry_time,
            attendance_status=saved.attendance_status,
            absence_reason=saved.absence_reason,
            submitted_by=saved.submitted_by,
            submitted_at=saved.submitted_at,
            created_at=saved.created_at,
        )

    def list_attendance(
        self, user_info: Dict[str, Any], limit: int = 100
    ) -> List[AppraiserAttendanceResponse]:
        branch_id, _ = self._extract_branch_context(user_info)
        records = self.repo.list_branch_attendance(branch_id=branch_id, limit=limit)
        return [
            AppraiserAttendanceResponse(
                id=rec.id,
                branch_id=rec.branch_id,
                appraiser_id=rec.appraiser_id,
                appraiser_name=rec.appraiser.appraiser_name if rec.appraiser else None,
                attendance_date=rec.attendance_date,
                entry_time=rec.entry_time,
                attendance_status=rec.attendance_status,
                absence_reason=rec.absence_reason,
                submitted_by=rec.submitted_by,
                submitted_at=rec.submitted_at,
                created_at=rec.created_at,
            )
            for rec in records
        ]

    @staticmethod
    def get_financial_years() -> List[FinancialYearOption]:
        today = date.today()
        current_fy_start = today.year if today.month >= 4 else today.year - 1
        # Provide 3 past FYs, current FY, and next FY (ordered latest first)
        options: List[FinancialYearOption] = []
        for start_yr in range(current_fy_start + 1, current_fy_start - 4, -1):
            end_yr = start_yr + 1
            short_end = str(end_yr)[-2:]
            options.append(
                FinancialYearOption(
                    value=f"{start_yr}-{short_end}",
                    label=f"FY {start_yr}–{short_end}",
                    start_year=start_yr,
                    end_year=end_yr,
                )
            )
        return options

    @staticmethod
    def _resolve_fy_month_range(financial_year: str, month: int) -> tuple[date, date]:
        match = FY_PATTERN.match(financial_year.strip())
        if not match:
            raise BadRequestException("Invalid financial year format. Expected YYYY-YY (e.g., 2026-27).")

        start_year = int(match.group(1))
        expected_short_end = str(start_year + 1)[-2:]
        if match.group(2) != expected_short_end:
            raise BadRequestException(
                f"Invalid financial year range '{financial_year}'. Expected '{start_year}-{expected_short_end}'."
            )

        if month < 1 or month > 12:
            raise BadRequestException("Month must be between 1 and 12.")

        calendar_year = start_year if month >= 4 else start_year + 1
        last_day = calendar.monthrange(calendar_year, month)[1]
        return date(calendar_year, month, 1), date(calendar_year, month, last_day)

    def get_attendance_report(
        self, financial_year: str, month: int, user_info: Dict[str, Any]
    ) -> AppraiserAttendanceReportResponse:
        user_role = str(user_info.get("role") or "").strip().upper()
        if user_role == "ADMIN":
            branch_id = None
            branch_name = "All Branches"
        else:
            branch_id, branch_name = self._extract_branch_context(user_info)

        start_date, end_date = self._resolve_fy_month_range(financial_year, month)

        rows = self.repo.get_report_records(
            branch_id=branch_id,
            start_date=start_date,
            end_date=end_date,
        )

        report_rows = [
            AppraiserAttendanceReportRow(
                id=attendance.id,
                branch_id=attendance.branch_id,
                branch_name=appraiser.branch_name or f"Branch {attendance.branch_id}",
                appraiser_id=attendance.appraiser_id,
                appraiser_name=appraiser.appraiser_name,
                attendance_date=attendance.attendance_date,
                entry_time=attendance.entry_time,
                attendance_status=attendance.attendance_status,
                absence_reason=attendance.absence_reason,
            )
            for attendance, appraiser in rows
        ]

        return AppraiserAttendanceReportResponse(
            branch_id=branch_id,
            branch_name=branch_name,
            financial_year=financial_year,
            month=month,
            month_name=calendar.month_name[month],
            total_records=len(report_rows),
            records=report_rows,
        )

    def get_appraiser_profile_history(
        self, appraiser_id: str, user_info: Dict[str, Any], limit: int = 60
    ) -> AppraiserProfileHistoryResponse:
        user_role = str(user_info.get("role") or "").strip().upper()
        if user_role == "ADMIN":
            appraiser = self.repo.get_appraiser_by_id(appraiser_id)
            branch_filter = None
        else:
            branch_id, _ = self._extract_branch_context(user_info)
            appraiser = self.repo.get_appraiser_for_branch(appraiser_id, branch_id)
            branch_filter = branch_id

        if not appraiser:
            raise BadRequestException("Appraiser not found or not accessible for your branch.")

        records = self.repo.get_appraiser_history(
            appraiser_id=appraiser_id,
            branch_id=branch_filter,
            limit=limit,
        )

        present_days = sum(1 for r in records if r.attendance_status == "Present")
        absent_days = sum(1 for r in records if r.attendance_status == "Absent")
        week_off_days = sum(1 for r in records if r.absence_reason == "Week off")
        holiday_days = sum(1 for r in records if r.absence_reason == "Holiday")
        other_absent_days = sum(1 for r in records if r.absence_reason == "Others")

        return AppraiserProfileHistoryResponse(
            appraiser_id=appraiser.appraiser_id,
            appraiser_name=appraiser.appraiser_name,
            branch_id=appraiser.branch_id,
            branch_name=appraiser.branch_name,
            is_active=appraiser.is_active,
            summary=AppraiserProfileSummary(
                total_marked=len(records),
                present_days=present_days,
                absent_days=absent_days,
                week_off_days=week_off_days,
                holiday_days=holiday_days,
                other_absent_days=other_absent_days,
            ),
            records=[
                AppraiserAttendanceResponse(
                    id=rec.id,
                    branch_id=rec.branch_id,
                    appraiser_id=rec.appraiser_id,
                    appraiser_name=appraiser.appraiser_name,
                    attendance_date=rec.attendance_date,
                    entry_time=rec.entry_time,
                    attendance_status=rec.attendance_status,
                    absence_reason=rec.absence_reason,
                    submitted_by=rec.submitted_by,
                    submitted_at=rec.submitted_at,
                    created_at=rec.created_at,
                )
                for rec in records
            ],
        )
