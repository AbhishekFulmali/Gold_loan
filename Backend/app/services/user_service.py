from fastapi import HTTPException, status
from app.schemas.auth import UserResponse
from sqlalchemy.orm import Session 
from app.repositories.employee_repository import EmployeeRepository
from app.services.role_service import RoleManagementService

class UserService:

    def __init__(self , db: Session , oracle_db: Session):
        self.employee_repo = EmployeeRepository(db)
        self.role_management_service = RoleManagementService(oracle_db)


    def get_current_active_user_details(self, employee_id: str) -> UserResponse:
        user_details =  self.employee_repo.get_by_employee_id(employee_id)

        if user_details is None:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Inactive user")

        user_response = {
            "employeeName": user_details.Name ,
            "pfId": user_details.EmployeeId ,
            "branchId" : user_details.Locationid,
            "branchName": user_details.Branch_Name ,
            "regionId": user_details.RegionId,
            "regionName": user_details.Region_Name,
            "zoneId" : user_details.ZoneId,
            "zoneName": user_details.Zone_Name,
            "email": user_details.email_addr,
            "mobileNo": user_details.phone,
            "department": user_details.deptDescription,
            "scale": user_details.GRADE,
            "designation" : user_details.Designation,
            "locationType" : user_details.LocationType,
        }

        user_role = self.role_management_service.get_my_role(user_response)
        user_response.update({"role":  user_role['role']})
        return user_response   
              



    def get_all_branch_details(self):
        all_branch= self.employee_repo.get_all_branch()
        return all_branch

    def get_all_zone(self):
        all_zone = self.employee_repo.get_all_zone()
        return all_zone

    def get_all_region(self):
        all_region = self.employee_repo.get_all_region()
        return all_region          