from pydantic import BaseModel, Field
from typing import Optional

from app.enums.user_role import UserRoleEnum

class UserRoleMappingCreate(BaseModel):
    role: UserRoleEnum
    employee_id: Optional[int] = None
    designation: Optional[str] = Field(None, max_length=100)
    department: Optional[str] = Field(None, max_length=100)
    priority: Optional[int] = 100


class UserRoleMappingResponse(BaseModel):
    mapping_id: int
    role: str
    employee_id: Optional[int]
    designation: Optional[str]
    department: Optional[str]
    priority: int
    is_active: str
    
    class Config:
        from_attributes = True