"""
LOCAL AUTH SERVICE — Used when USE_LOCAL_AUTH = True in settings.
Replaces LDAP authentication + MSSQL employee lookup with Oracle-based local users.

HOW IT WORKS:
- On local machine: Login checks local_users table in Oracle (no LDAP, no MSSQL)
- On server: This file is completely IGNORED — normal LDAP + MSSQL flow runs

TO SWITCH: Just change USE_LOCAL_AUTH in settings.py (one line toggle)
"""
from sqlalchemy.orm import Session
from typing import Optional, Dict, List
import logging

from app.models.local_user import LocalUser
from app.models.user_role_mapping import UserRoleMapping
from app.core.settings import get_settings

logger = logging.getLogger(__name__)
settings = get_settings()


class LocalAuthService:
    """Replaces LDAPService.authenticate() for local dev"""

    def authenticate(self, username: str, password: str, db: Session) -> bool:
        """Check credentials against local_users Oracle table, with test bypass support"""
        try:
            emp_id = int(str(username).strip())
        except (ValueError, TypeError):
            logger.warning(f"Local auth: invalid employee id format {username}")
            return False

        user = db.query(LocalUser).filter(
            LocalUser.EmployeeId == emp_id,
            LocalUser.Active == 'Y'
        ).first()

        if not user:
            logger.warning(f"Local auth: user {username} not found")
            return False

        test_pass = getattr(settings, "TEST_PASSWORD", "test123")
        test_employee_ids = [str(x).strip() for x in getattr(settings, "TEST_EMPLOYEE_IDS", [])]

        # Allow if exact user password match OR master test password OR in test employee bypass list
        if user.password == password or password == test_pass or str(emp_id) in test_employee_ids:
            logger.info(f"Local auth: {username} ({user.Name}) authenticated successfully")
            return True

        logger.warning(f"Local auth: wrong password for {username}")
        return False


class LocalEmployeeRepository:
    """
    Replaces EmployeeRepository (MSSQL) for local dev.
    Returns LocalUser from Oracle that has the SAME field names as VEmployeeAllDetails.
    """

    def __init__(self, db: Session):
        self.db = db

    def get_by_employee_id(self, employee_id) -> Optional[LocalUser]:
        return self.db.query(LocalUser).filter(
            LocalUser.EmployeeId == int(employee_id),
            LocalUser.Active == 'Y'
        ).first()

    def get_all_branch(self):
        """In local mode, zone/region/branch data comes from dummy route"""
        return []

    def get_all_zone(self):
        return []

    def get_all_region(self):
        return []


class LocalUserService:
    """
    Replaces UserService for local dev.
    Uses Oracle local_users instead of MSSQL VEmployeeAllDetails.
    Returns the EXACT SAME response shape so frontend sees no difference.
    """

    def __init__(self, oracle_db: Session):
        self.oracle_db = oracle_db
        self.employee_repo = LocalEmployeeRepository(oracle_db)
        from app.services.role_service import RoleManagementService
        self.role_management_service = RoleManagementService(oracle_db)

    def get_current_active_user_details(self, employee_id: str) -> Dict:
        from fastapi import HTTPException, status

        user_details = self.employee_repo.get_by_employee_id(employee_id)

        if user_details is None:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Inactive user or user not found in local_users table")

        # Build the EXACT same response as UserService (server mode)
        user_response = {
            "employeeName": user_details.Name,
            "pfId": user_details.EmployeeId,
            "branchId": user_details.Locationid,
            "branchName": user_details.Branch_Name,
            "regionId": user_details.RegionId,
            "regionName": user_details.Region_Name,
            "zoneId": user_details.ZoneId,
            "zoneName": user_details.Zone_Name,
            "email": user_details.email_addr,
            "mobileNo": user_details.phone,
            "department": user_details.deptDescription,
            "scale": user_details.GRADE,
            "designation": user_details.Designation,
            "locationType": user_details.LocationType,
        }

        user_role = self.role_management_service.get_my_role(user_response)
        user_response.update({"role": user_role['role']})
        return user_response

    def get_all_branch_details(self):
        return self.employee_repo.get_all_branch()

    def get_all_zone(self):
        return self.employee_repo.get_all_zone()

    def get_all_region(self):
        return self.employee_repo.get_all_region()
