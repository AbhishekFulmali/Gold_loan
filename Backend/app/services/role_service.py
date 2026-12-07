from sqlalchemy.orm import Session
from typing import List, Dict, Optional
import logging

from app.repositories.employee_repository import UserRoleMappingRepository, EmployeeRepository
from app.schemas.user_role import (
    UserRoleMappingCreate,
    UserRoleMappingResponse,
    UserRoleEnum
)
from app.core.exceptions import ForbiddenException, BadRequestException
import json

logger = logging.getLogger(__name__)


class RoleManagementService:
    def __init__(self, db: Session):
        self.db = db
        self.role_repo = UserRoleMappingRepository(db)
    
    def create_role_mapping(self, mapping_data: UserRoleMappingCreate, user_info: Dict, ip_address: Optional[str] = None) -> UserRoleMappingResponse:
        user_role = (user_info.get("role") or "").strip().upper()
        location_type = (user_info.get("locationType") or "").strip().upper()
        
        if user_role != UserRoleEnum.ADMIN.value or "DO" not in location_type:
            raise ForbiddenException("Only ADMIN users with Location Type DO can manage role mappings")
        
        priority = mapping_data.priority
        
        mapping = self.role_repo.create(
            role=mapping_data.role.value,
            employee_id=mapping_data.employee_id,
            designation=mapping_data.designation,
            department=mapping_data.department,
            priority=priority,
            created_by=user_info['pfId']
        )
        
        logger.info(f"Role mapping created by {user_info['employeeName']}: {mapping_data.role}")
        
        return UserRoleMappingResponse.model_validate(mapping)
    
    def get_all_role_mappings(self, user_info: Dict, role: Optional[str] = None) -> List[UserRoleMappingResponse]:
        user_role = (user_info.get("role") or "").strip().upper()
        location_type = (user_info.get("locationType") or "").strip().upper()
        
        if user_role != UserRoleEnum.ADMIN.value or "DO" not in location_type:
            raise ForbiddenException("Only ADMIN users with Location Type DO can view role mappings")
        
        mappings = self.role_repo.get_all_mappings(role=role)
        
        return [UserRoleMappingResponse.model_validate(m) for m in mappings]
    
    def delete_role_mapping(self, mapping_id: int, user_info: Dict, ip_address: Optional[str] = None) -> Dict:
        user_role = (user_info.get("role") or "").strip().upper()
        location_type = (user_info.get("locationType") or "").strip().upper()
        
        if user_role != UserRoleEnum.ADMIN.value or "DO" not in location_type:
            raise ForbiddenException("Only ADMIN users with Location Type DO can delete role mappings")
        
        success = self.role_repo.delete(mapping_id)
        
        if not success:
            raise BadRequestException("Role mapping not found")
        
        logger.info(f"Role mapping {mapping_id} deleted by {user_info['employeeName']}")
        
        return {"message": "Role mapping deleted successfully"}
    
    def get_my_role(self, user_info: Dict) -> Dict:
        role = self.role_repo.get_user_role(user_info)
        return {
            "employee_id": user_info['pfId'],
            "employee_name": user_info['employeeName'],
            "designation": user_info['designation'],
            "department": user_info['department'],
            "locationType":user_info['locationType'],
            "scale":user_info['scale'],
            "role": role
        }
