"""
Idempotent seed script for Gold Loan Portal local/demo Oracle DB.
Creates tables if missing and inserts:
- 1 Bank Maker user (EmployeeId: 10001, password: test123, Branch: 1001)
- 1 Bank Admin user (EmployeeId: 10003, password: test123, Role: ADMIN)
- Gold Loan Appraisers in appraiser_master (Branches 1001 and 1002)
- Sample attendance records across both branches for Admin multi-branch report testing

Run from Backend/:
    python -m app.db.seed_gold_loan_demo
"""
from datetime import date, datetime, timedelta
from app.db.session import Base, oracle_engine, OracleSessionLocal
from app.models.local_user import LocalUser
from app.models.user_role_mapping import UserRoleMapping
from app.models.appraiser_master import AppraiserMaster
from app.models.appraiser_attendance import AppraiserAttendance
from app.models.audit_log import AuditLog  # noqa: F401


def seed_demo_data():
    Base.metadata.create_all(bind=oracle_engine, checkfirst=True)
    db = OracleSessionLocal()
    try:
        # 1. Seed Bank Maker (10001) & Bank Admin (10003)
        demo_users = [
            {
                "EmployeeId": 10001,
                "Name": "Rajesh Kumar (Maker)",
                "Branch_Name": "Bhopal Main Branch",
                "LocationType": "BO",
                "Locationid": 1001,
                "RegionId": 201,
                "Region_Name": "Bhopal Region",
                "ZoneId": 101,
                "Zone_Name": "MP Zone",
                "email_addr": "maker@cbi.co.in",
                "phone": "9876543210",
                "deptDescription": "Gold Loan",
                "Designation": "Officer",
                "GRADE": "SC1",
                "Active": "Y",
                "password": "test123",
            },
            {
                "EmployeeId": 10003,
                "Name": "Pradeep Singh (Admin)",
                "Branch_Name": "Regional Office Bhopal",
                "LocationType": "DO",
                "Locationid": 1001,
                "RegionId": 201,
                "Region_Name": "Bhopal Region",
                "ZoneId": 101,
                "Zone_Name": "MP Zone",
                "email_addr": "admin@cbi.co.in",
                "phone": "9876543212",
                "deptDescription": "Gold Loan",
                "Designation": "AGM",
                "GRADE": "SC5",
                "Active": "Y",
                "password": "test123",
            },
        ]

        for u in demo_users:
            existing_user = (
                db.query(LocalUser)
                .filter(LocalUser.EmployeeId == u["EmployeeId"])
                .first()
            )
            if not existing_user:
                db.add(LocalUser(**u))

        db.flush()

        # 2. Seed Role Mappings
        role_mappings = [
            {"employee_id": 10001, "role": "MAKER"},
            {"employee_id": 10003, "role": "ADMIN"},
        ]
        for rm in role_mappings:
            existing_rm = (
                db.query(UserRoleMapping)
                .filter(
                    UserRoleMapping.employee_id == rm["employee_id"],
                    UserRoleMapping.role == rm["role"],
                    UserRoleMapping.is_active == "Y",
                )
                .first()
            )
            if not existing_rm:
                db.add(
                    UserRoleMapping(
                        role=rm["role"],
                        employee_id=rm["employee_id"],
                        priority=1,
                        is_active="Y",
                        created_by_employee_id=10003,
                    )
                )

        # 3. Seed Gold Appraisers in appraiser_master
        appraisers = [
            {
                "appraiser_id": "APP101",
                "appraiser_name": "Ramesh Verma",
                "branch_id": 1001,
                "branch_name": "Bhopal Main Branch",
                "is_active": "Y",
            },
            {
                "appraiser_id": "APP102",
                "appraiser_name": "Anil Sharma",
                "branch_id": 1001,
                "branch_name": "Bhopal Main Branch",
                "is_active": "Y",
            },
            {
                "appraiser_id": "APP103",
                "appraiser_name": "Suresh Patel",
                "branch_id": 1001,
                "branch_name": "Bhopal Main Branch",
                "is_active": "Y",
            },
            {
                "appraiser_id": "APP201",
                "appraiser_name": "Mahesh Joshi",
                "branch_id": 1002,
                "branch_name": "Indore Main Branch",
                "is_active": "Y",
            },
            {
                "appraiser_id": "APP202",
                "appraiser_name": "Vikram Rathore",
                "branch_id": 1002,
                "branch_name": "Indore Main Branch",
                "is_active": "Y",
            },
        ]

        for app_data in appraisers:
            existing_app = (
                db.query(AppraiserMaster)
                .filter(AppraiserMaster.appraiser_id == app_data["appraiser_id"])
                .first()
            )
            if not existing_app:
                db.add(AppraiserMaster(**app_data))

        db.flush()

        # 4. Seed sample attendance records (yesterday & 2 days ago) across branches 1001 & 1002
        # Leaves today open for APP101/APP102/APP103 so Maker can test marking today's attendance!
        yesterday = date.today() - timedelta(days=1)
        two_days_ago = date.today() - timedelta(days=2)
        now_utc = datetime.utcnow()

        sample_attendance = [
            {
                "branch_id": 1001,
                "appraiser_id": "APP101",
                "attendance_date": yesterday,
                "entry_time": "09:30",
                "attendance_status": "Present",
                "absence_reason": None,
                "submitted_by": 10001,
            },
            {
                "branch_id": 1001,
                "appraiser_id": "APP102",
                "attendance_date": yesterday,
                "entry_time": None,
                "attendance_status": "Absent",
                "absence_reason": "Week off",
                "submitted_by": 10001,
            },
            {
                "branch_id": 1002,
                "appraiser_id": "APP201",
                "attendance_date": yesterday,
                "entry_time": "09:45",
                "attendance_status": "Present",
                "absence_reason": None,
                "submitted_by": 10001,
            },
            {
                "branch_id": 1002,
                "appraiser_id": "APP202",
                "attendance_date": two_days_ago,
                "entry_time": None,
                "attendance_status": "Absent",
                "absence_reason": "Holiday",
                "submitted_by": 10001,
            },
        ]

        for rec in sample_attendance:
            exists = (
                db.query(AppraiserAttendance)
                .filter(
                    AppraiserAttendance.branch_id == rec["branch_id"],
                    AppraiserAttendance.appraiser_id == rec["appraiser_id"],
                    AppraiserAttendance.attendance_date == rec["attendance_date"],
                )
                .first()
            )
            if not exists:
                db.add(
                    AppraiserAttendance(
                        **rec,
                        submitted_at=now_utc,
                        created_at=now_utc,
                    )
                )

        db.commit()
        print("Demo users, appraisers, and sample attendance seeded successfully!")
    except Exception:
        db.rollback()
        raise
    finally:
        db.close()


if __name__ == "__main__":
    seed_demo_data()
