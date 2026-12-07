from app.models.employee import VEmployeeAllDetailsInDB
from app.models.branch import VSBranchMaster
from app.core.settings import get_settings
from app.enums.user_role import UserRoleEnum
from app.models.zone import VVZoneMaster
from app.models.region import VVRegionMaster
from app.models.user_role_mapping import UserRoleMapping


from sqlalchemy.orm import Session
from sqlalchemy import and_, or_
from typing import Dict, List, Optional


class EmployeeRepository:
    def __init__(self, db: Session):
        self.db = db

    def get_by_employee_id(self , employee_id:int)->Optional[VEmployeeAllDetailsInDB]:
        return self.db.query(VEmployeeAllDetailsInDB).filter(and_(
            VEmployeeAllDetailsInDB.EmployeeId == employee_id, 
            VEmployeeAllDetailsInDB.Active=='Y'
        )).first()

    def is_active(self , employee_id: int)->bool:
        employee = self.get_by_employee_id(employee_id)
        return employee is not None and employee.Active=='Y'


    def get_all_branch(self) :
        return self.db.query(VSBranchMaster).all() 


    def get_all_zone(self):
        return self.db.query(VVZoneMaster).all()

    def get_all_region(self):
        return self.db.query(VVRegionMaster).all()             
   
class UserRoleMappingRepository:
    def __init__(self, db: Session):
        self.db = db
    
    def create(
        self,
        role: str,
        employee_id: Optional[int] = None,
        designation: Optional[str] = None,
        department: Optional[str] = None,
        priority: int = 100,
        created_by: int = None
    ) -> UserRoleMapping:
         
        mapping = UserRoleMapping(
            role=role,
            employee_id=employee_id,
            designation=designation,
            department=department,
            priority=priority,
            created_by_employee_id=created_by
        )
        
        self.db.add(mapping)
        self.db.commit()
        self.db.refresh(mapping)
        
        return mapping
    
    def get_user_role(self, user_info: Dict) -> str:            #Do not change anything. Fetches user role
        print(user_info)
        employee_id = user_info.get('pfId')
        designation = user_info.get('designation')
        department = user_info.get('department')
        locationType= user_info.get('locationType')
        scale = user_info.get("scale")
        print("haha" , locationType)
        print("designation in user role", designation)
        
        # Only check by Employee ID as requested
        mapping = None
        if employee_id:
            mapping = self.db.query(UserRoleMapping).filter(
                UserRoleMapping.is_active == 'Y',
                UserRoleMapping.employee_id == employee_id
            ).first()
        
        if mapping:
            return mapping.role
        
        if locationType and 'BO' in locationType:
            if scale in ["SC1", "SC2", "SC3"]:
                return UserRoleEnum.MAKER.value
            else:
                # Scale IV+ at Branch is CHECKER
                return UserRoleEnum.CHECKER.value

        elif locationType and 'RO' in locationType:
            return UserRoleEnum.CHECKER.value

        elif locationType and 'DO' in locationType:
            return UserRoleEnum.ADMIN.value
        
        elif locationType and ("DO" in locationType or "ZO" in locationType):
            return UserRoleEnum.ADMIN.value

    
    def get_all_mappings(self, role: Optional[str] = None) -> List[UserRoleMapping]:
        query = self.db.query(UserRoleMapping).filter(
            UserRoleMapping.is_active == 'Y'
        )

        if role:
            query = query.filter(UserRoleMapping.role == role)
        
        return query.order_by(UserRoleMapping.priority.asc()).all()
    
    def update(self, mapping_id: int, is_active: str) -> Optional[UserRoleMapping]:
        mapping = self.db.query(UserRoleMapping).filter(
            UserRoleMapping.mapping_id == mapping_id
        ).first()
        
        if mapping:
            mapping.is_active = is_active
            self.db.commit()
            self.db.refresh(mapping)
        
        return mapping
    
    def delete(self, mapping_id: int) -> bool:
        mapping = self.db.query(UserRoleMapping).filter(
            UserRoleMapping.mapping_id == mapping_id
        ).first()
        
        if mapping:
            mapping.is_active = 'N'
            self.db.commit()
            return True
        
        return False