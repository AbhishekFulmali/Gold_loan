from datetime import date
from typing import List, Optional
from sqlalchemy.orm import Session
from sqlalchemy import asc

from app.models.appraiser_master import AppraiserMaster
from app.models.appraiser_attendance import AppraiserAttendance


class AppraiserAttendanceRepository:
    def __init__(self, db: Session):
        self.db = db

    def get_eligible_appraisers_by_branch(self, branch_id: int) -> List[AppraiserMaster]:
        return (
            self.db.query(AppraiserMaster)
            .filter(
                AppraiserMaster.branch_id == branch_id,
                AppraiserMaster.is_active == "Y",
            )
            .order_by(asc(AppraiserMaster.appraiser_name), asc(AppraiserMaster.appraiser_id))
            .all()
        )

    def get_appraiser_for_branch(
        self, appraiser_id: str, branch_id: int
    ) -> Optional[AppraiserMaster]:
        return (
            self.db.query(AppraiserMaster)
            .filter(
                AppraiserMaster.appraiser_id == appraiser_id,
                AppraiserMaster.branch_id == branch_id,
                AppraiserMaster.is_active == "Y",
            )
            .first()
        )

    def get_existing_attendance(
        self, branch_id: int, appraiser_id: str, attendance_date: date
    ) -> Optional[AppraiserAttendance]:
        return (
            self.db.query(AppraiserAttendance)
            .filter(
                AppraiserAttendance.branch_id == branch_id,
                AppraiserAttendance.appraiser_id == appraiser_id,
                AppraiserAttendance.attendance_date == attendance_date,
            )
            .first()
        )

    def create_attendance(self, record: AppraiserAttendance) -> AppraiserAttendance:
        self.db.add(record)
        self.db.commit()
        self.db.refresh(record)
        return record

    def list_branch_attendance(
        self, branch_id: int, limit: int = 100
    ) -> List[AppraiserAttendance]:
        return (
            self.db.query(AppraiserAttendance)
            .filter(AppraiserAttendance.branch_id == branch_id)
            .order_by(
                AppraiserAttendance.attendance_date.desc(),
                AppraiserAttendance.submitted_at.desc(),
            )
            .limit(limit)
            .all()
        )

    def get_appraiser_history(
        self, appraiser_id: str, branch_id: Optional[int] = None, limit: int = 60
    ) -> List[AppraiserAttendance]:
        query = self.db.query(AppraiserAttendance).filter(
            AppraiserAttendance.appraiser_id == appraiser_id
        )
        if branch_id is not None:
            query = query.filter(AppraiserAttendance.branch_id == branch_id)
        return (
            query.order_by(AppraiserAttendance.attendance_date.desc())
            .limit(limit)
            .all()
        )

    def get_appraiser_by_id(self, appraiser_id: str) -> Optional[AppraiserMaster]:
        return (
            self.db.query(AppraiserMaster)
            .filter(AppraiserMaster.appraiser_id == appraiser_id)
            .first()
        )

    def get_report_records(
        self, branch_id: Optional[int], start_date: date, end_date: date
    ) -> List[tuple]:
        query = (
            self.db.query(AppraiserAttendance, AppraiserMaster)
            .join(
                AppraiserMaster,
                AppraiserAttendance.appraiser_id == AppraiserMaster.appraiser_id,
            )
            .filter(
                AppraiserAttendance.attendance_date >= start_date,
                AppraiserAttendance.attendance_date <= end_date,
            )
        )
        if branch_id is not None:
            query = query.filter(AppraiserAttendance.branch_id == branch_id)

        return query.order_by(
            asc(AppraiserMaster.appraiser_name),
            asc(AppraiserAttendance.appraiser_id),
            asc(AppraiserAttendance.attendance_date),
        ).all()
