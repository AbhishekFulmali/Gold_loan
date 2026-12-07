from fastapi import Depends, Request
from fastapi.security import OAuth2PasswordBearer
from jose import JWTError, ExpiredSignatureError
from sqlalchemy.orm import Session 
from typing import Tuple, Dict, Any

from app.db.session import get_mssql_db, get_oracle_db 
from app.core.security import decode_access_token
from app.core.exceptions import credentials_exception, access_token_expires_exception
from app.core.settings import get_settings

settings = get_settings()

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/sarfaesi-management/api/v1/auth/login")

def validate_token(token: str = Depends(oauth2_scheme)):
    try:
        payload = decode_access_token(token)
    except ExpiredSignatureError:
        raise access_token_expires_exception  
    except JWTError:
        raise credentials_exception
    except Exception as e:
        raise credentials_exception

    return payload


def get_user_service(sql_db: Session = Depends(get_mssql_db), oracle_db: Session = Depends(get_oracle_db)):
    """
    Returns the appropriate UserService based on environment:
    - Local (USE_LOCAL_AUTH=True):  LocalUserService (Oracle only)
    - Server (USE_LOCAL_AUTH=False): UserService (MSSQL + Oracle)
    """
    if settings.USE_LOCAL_AUTH:
        from app.services.local_auth_service import LocalUserService
        return LocalUserService(oracle_db)
    else:
        from app.services.user_service import UserService
        return UserService(sql_db, oracle_db)


def get_client_details(request: Request, _ = Depends(validate_token), user_service = Depends(get_user_service)) -> Tuple[str, Dict[str, Any]]:    
    ip_address = request.client.host if request.client else "Unknown"
    user_id = _.get("sub")
    user_info = user_service.get_current_active_user_details(user_id) 
    
    # Inject IP address into user_info so it's easily available for auditing
    if isinstance(user_info, dict):
        user_info['ip_address'] = ip_address
        
    return ip_address, user_info


def require_role(allowed_roles: list):
    """
    Returns a FastAPI dependency that checks the user's role.
    Usage: dependencies=[Depends(require_role(['CHECKER']))]
    """
    from app.core.exceptions import ForbiddenException

    def role_checker(client_details: Tuple[str, Dict[str, Any]] = Depends(get_client_details)):
        _, user_info = client_details
        user_role = user_info.get('role', '').upper()
        if user_role not in [r.upper() for r in allowed_roles]:
            raise ForbiddenException(
                f"This action requires one of these roles: {allowed_roles}. Your role: {user_role}"
            )
        return client_details

    return role_checker