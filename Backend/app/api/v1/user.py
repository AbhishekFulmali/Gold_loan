from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from typing import List, Optional, Tuple, Dict, Any

from app.db.session import get_oracle_db, get_mssql_db
from app.services.role_service import RoleManagementService
from app.services.user_service import UserService
from app.schemas.user_role import (
    UserRoleMappingResponse, 
    UserRoleMappingCreate
)
from app.schemas.auth import UserResponse
from app.core.dependencies import get_client_details, get_user_service
from app.core.settings import get_settings

settings = get_settings()

router = APIRouter(prefix="/user", tags=["User"])


@router.get("/get-details", response_model = UserResponse)
async def get_current_user_info(employee_id: str, db: Session = Depends(get_mssql_db), oracle_db: Session = Depends(get_oracle_db)):
    user_service = UserService(db, oracle_db)
    return user_service.get_current_active_user_details(employee_id) 

@router.get("/get-all-branch")
async def get_all_branch(db: Session = Depends(get_mssql_db), oracle_db: Session = Depends(get_oracle_db)):
    user_service = UserService(db, oracle_db)
    return user_service.get_all_branch_details() 


@router.post("/role-mappings", response_model=UserRoleMappingResponse, status_code=201)
async def create_role_mapping(mapping_data: UserRoleMappingCreate, db: Session = Depends(get_oracle_db), client_details: Tuple[str, Dict[str, Any]] = Depends(get_client_details)):
    ip_address, user_info = client_details
    
    service = RoleManagementService(db)
    return service.create_role_mapping(mapping_data, user_info, ip_address)


@router.get("/role-mappings", response_model=List[UserRoleMappingResponse])
async def get_all_role_mappings(role: Optional[str] = Query(None, description="Filter by role"), db: Session = Depends(get_oracle_db), client_details: Tuple[str, Dict[str, Any]] = Depends(get_client_details)):
    _, user_info = client_details
    
    service = RoleManagementService(db)
    return service.get_all_role_mappings(user_info, role)


@router.delete("/role-mappings/{mapping_id}")
async def delete_role_mapping(mapping_id: int, db: Session = Depends(get_oracle_db), client_details: Tuple[str, Dict[str, Any]] = Depends(get_client_details)):
    ip_address, user_info = client_details
    
    service = RoleManagementService(db)
    return service.delete_role_mapping(mapping_id, user_info, ip_address)


@router.get("/my-role")
async def get_my_role(db: Session = Depends(get_oracle_db), client_details: Tuple[str, Dict[str, Any]] = Depends(get_client_details)):
    _, user_info = client_details
    
    service = RoleManagementService(db)
    return service.get_my_role(user_info)
