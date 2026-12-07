import asyncio
import unittest
from datetime import date, timedelta
from fastapi import HTTPException
from pydantic import ValidationError
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.main import app
from app.db.session import Base
from app.models.appraiser_master import AppraiserMaster
from app.models.appraiser_attendance import AppraiserAttendance
from app.schemas.appraiser_attendance import AppraiserAttendanceCreate
from app.api.v1.appraiser_attendance_routes import (
    get_branch_appraisers,
    submit_appraiser_attendance,
    get_financial_years,
    get_appraiser_attendance_report,
)


class TestAppraiserAttendanceModule(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.engine = create_engine(
            "sqlite:///:memory:",
            connect_args={"check_same_thread": False},
            poolclass=StaticPool,
        )
        cls.TestingSessionLocal = sessionmaker(
            autocommit=False, autoflush=False, bind=cls.engine
        )
        Base.metadata.create_all(bind=cls.engine)

    def setUp(self):
        self.db = self.TestingSessionLocal()
        self.db.query(AppraiserAttendance).delete()
        self.db.query(AppraiserMaster).delete()
        self.db.add_all(
            [
                AppraiserMaster(
                    id=1,
                    appraiser_id="APP101",
                    appraiser_name="Ramesh Verma",
                    branch_id=1001,
                    branch_name="Bhopal Main Branch",
                    is_active="Y",
                ),
                AppraiserMaster(
                    id=2,
                    appraiser_id="APP102",
                    appraiser_name="Anil Sharma",
                    branch_id=1001,
                    branch_name="Bhopal Main Branch",
                    is_active="Y",
                ),
                AppraiserMaster(
                    id=3,
                    appraiser_id="APP103",
                    appraiser_name="Inactive Appraiser",
                    branch_id=1001,
                    branch_name="Bhopal Main Branch",
                    is_active="N",
                ),
                AppraiserMaster(
                    id=4,
                    appraiser_id="APP201",
                    appraiser_name="Other Branch Appraiser",
                    branch_id=2002,
                    branch_name="Indore Branch",
                    is_active="Y",
                ),
            ]
        )
        self.db.commit()

        self.maker_client = (
            "127.0.0.1",
            {
                "pfId": 50001,
                "employeeName": "Maker User",
                "branchId": 1001,
                "branchName": "Bhopal Main Branch",
                "role": "MAKER",
                "locationType": "BO",
            },
        )

    def tearDown(self):
        self.db.close()

    def test_routes_registered_in_fastapi_app(self):
        paths = {route.path for route in app.routes}
        prefix = "/sarfaesi-management/api/v1/appraiser-attendance"
        self.assertIn(f"{prefix}/appraisers", paths)
        self.assertIn(f"{prefix}/", paths)
        self.assertIn(f"{prefix}/financial-years", paths)
        self.assertIn(f"{prefix}/report", paths)

    def test_get_branch_appraisers_filters_active_and_branch(self):
        result = asyncio.run(
            get_branch_appraisers(db=self.db, client_details=self.maker_client)
        )
        self.assertEqual(len(result), 2)
        self.assertEqual([a.appraiser_id for a in result], ["APP102", "APP101"])

    def test_submit_present_attendance_and_duplicate_blocked(self):
        today_str = date.today().strftime("%d/%m/%Y")
        payload = AppraiserAttendanceCreate(
            appraiser_id="APP101",
            attendance_date=today_str,
            entry_time="09:45",
            attendance_status="Present",
            absence_reason="Holiday",
        )
        created = asyncio.run(
            submit_appraiser_attendance(
                payload=payload, db=self.db, client_details=self.maker_client
            )
        )
        self.assertEqual(created.branch_id, 1001)
        self.assertEqual(created.entry_time, "09:45")
        self.assertIsNone(created.absence_reason)
        self.assertEqual(created.attendance_status, "Present")

        with self.assertRaises(HTTPException) as ctx:
            asyncio.run(
                submit_appraiser_attendance(
                    payload=payload, db=self.db, client_details=self.maker_client
                )
            )
        self.assertEqual(ctx.exception.status_code, 409)

    def test_absent_validation_and_entry_time_cleared(self):
        with self.assertRaises(ValidationError):
            AppraiserAttendanceCreate(
                appraiser_id="APP102",
                attendance_date=date.today().strftime("%Y-%m-%d"),
                attendance_status="Absent",
            )

        payload = AppraiserAttendanceCreate(
            appraiser_id="APP102",
            attendance_date=date.today().strftime("%Y-%m-%d"),
            entry_time="10:00",
            attendance_status="Absent",
            absence_reason="Week off",
        )
        created = asyncio.run(
            submit_appraiser_attendance(
                payload=payload, db=self.db, client_details=self.maker_client
            )
        )
        self.assertIsNone(created.entry_time)
        self.assertEqual(created.absence_reason, "Week off")

    def test_cross_branch_and_future_date_rejected(self):
        cross_payload = AppraiserAttendanceCreate(
            appraiser_id="APP201",
            attendance_date=date.today().strftime("%Y-%m-%d"),
            entry_time="09:30",
            attendance_status="Present",
        )
        with self.assertRaises(HTTPException) as ctx1:
            asyncio.run(
                submit_appraiser_attendance(
                    payload=cross_payload, db=self.db, client_details=self.maker_client
                )
            )
        self.assertEqual(ctx1.exception.status_code, 400)

        future_payload = AppraiserAttendanceCreate(
            appraiser_id="APP101",
            attendance_date=(date.today() + timedelta(days=1)).strftime("%Y-%m-%d"),
            entry_time="09:30",
            attendance_status="Present",
        )
        with self.assertRaises(HTTPException) as ctx2:
            asyncio.run(
                submit_appraiser_attendance(
                    payload=future_payload, db=self.db, client_details=self.maker_client
                )
            )
        self.assertEqual(ctx2.exception.status_code, 400)

    def test_financial_years_and_mis_report(self):
        fys = asyncio.run(
            get_financial_years(db=self.db, client_details=self.maker_client)
        )
        self.assertGreaterEqual(len(fys), 3)

        self.db.add_all(
            [
                AppraiserAttendance(
                    id=101,
                    branch_id=1001,
                    appraiser_id="APP101",
                    attendance_date=date(2026, 5, 10),
                    entry_time="09:15",
                    attendance_status="Present",
                    absence_reason=None,
                    submitted_by=50001,
                ),
                AppraiserAttendance(
                    id=102,
                    branch_id=1001,
                    appraiser_id="APP102",
                    attendance_date=date(2026, 5, 5),
                    entry_time=None,
                    attendance_status="Absent",
                    absence_reason="Holiday",
                    submitted_by=50001,
                ),
                AppraiserAttendance(
                    id=103,
                    branch_id=2002,
                    appraiser_id="APP201",
                    attendance_date=date(2026, 5, 5),
                    entry_time="10:00",
                    attendance_status="Present",
                    absence_reason=None,
                    submitted_by=50002,
                ),
            ]
        )
        self.db.commit()

        report = asyncio.run(
            get_appraiser_attendance_report(
                financial_year="2026-27",
                month=5,
                db=self.db,
                client_details=self.maker_client,
            )
        )
        self.assertEqual(report.branch_id, 1001)
        self.assertEqual(report.total_records, 2)
        self.assertEqual(
            [r.appraiser_name for r in report.records],
            ["Anil Sharma", "Ramesh Verma"],
        )

        empty_report = asyncio.run(
            get_appraiser_attendance_report(
                financial_year="2026-27",
                month=6,
                db=self.db,
                client_details=self.maker_client,
            )
        )
        self.assertEqual(empty_report.total_records, 0)

        # Admin sees ALL branches
        admin_client = (
            "127.0.0.1",
            {
                "pfId": 10003,
                "employeeName": "Admin User",
                "branchId": 1001,
                "branchName": "Regional Office Bhopal",
                "role": "ADMIN",
                "locationType": "DO",
            },
        )
        admin_report = asyncio.run(
            get_appraiser_attendance_report(
                financial_year="2026-27",
                month=5,
                db=self.db,
                client_details=admin_client,
            )
        )
        self.assertIsNone(admin_report.branch_id)
        self.assertEqual(admin_report.branch_name, "All Branches")
        self.assertEqual(admin_report.total_records, 3)
        self.assertEqual(
            {r.branch_id for r in admin_report.records},
            {1001, 2002},
        )


if __name__ == "__main__":
    unittest.main()
