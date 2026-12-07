from pydantic import BaseModel
from typing import Optional

class UserBase(BaseModel):
    pfId:int
    employeeName:str
    email:Optional[str]=None
    mobileNo:Optional[str]=None


class UserResponse(UserBase):
    role:str
    branchId:int
    branchName:str
    regionId:Optional[int]=None
    regionName:Optional[str]=None
    zoneId:Optional[int]=None
    zoneName:Optional[str]=None
    department:Optional[str]=None
    scale:Optional[str]=None
    designation:Optional[str]=None
    locationType:Optional[str]=None


    class Config:
        from_attributes=True

class TokenResponse(BaseModel):
    access_token:str
    refresh_token:str
    expires_in:int
    token_type:str
    user:UserResponse


class RefreshTokenRequest(BaseModel):
    refresh_token:str

class RefreshTokenResponse(BaseModel):
    access_token:str
    refresh_token:str
    expires_in:int
    token_type:str

class TokenData(BaseModel):
    username:Optional[str]=None
    employee_id:Optional[int]=None


class LoginCredentials(BaseModel):
    username:str
    password:str
    

