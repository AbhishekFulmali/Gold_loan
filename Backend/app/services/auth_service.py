from fastapi import Depends
from sqlalchemy.orm import Session
from jose import JWTError, ExpiredSignatureError

from app.core.settings import get_settings
from app.core.security import create_token_pair, decode_base64
from app.core.exceptions import authenticate_exception, invalid_refresh_token_exception, refresh_token_expired_exception
from app.schemas.auth import TokenResponse, RefreshTokenResponse
from app.core.dependencies import validate_token, get_user_service
import logging

logger = logging.getLogger(__name__)

settings = get_settings()

class AuthService:
    def __init__(self, oracle_db: Session = None):
        self.oracle_db = oracle_db

    def login_for_access_token(
            self, 
            username:str, 
            password: str, 
            user_service,
            decode_credentials : bool = True
        ) -> TokenResponse:
        if decode_credentials:
            try:
                decoded_username = decode_base64(username)
                decoded_password = decode_base64(password)
                logger.info("credentials decoded successfully")
            except Exception as e:
                logger.error(f"Decoding failed : {str(e)}")
                raise authenticate_exception

        # ---- Auth: Local vs Server ----
        if settings.USE_LOCAL_AUTH:
            # LOCAL MODE: Check Oracle local_users table
            from app.services.local_auth_service import LocalAuthService
            auth = LocalAuthService()
            if not auth.authenticate(decoded_username, decoded_password, self.oracle_db):
                logger.warning(f"Local Authentication failed for {decoded_username}")
                raise authenticate_exception
        else:
            # SERVER MODE: Check LDAP
            from app.services.ldap_service import LDAPService
            ldap_service = LDAPService()
            if not ldap_service.authenticate(decoded_username, decoded_password):
                logger.warning(f"LDAP Authentication failed for {decoded_username}")
                raise authenticate_exception

        access_token, refresh_token, expires_in = create_token_pair(decoded_username)

        user_info = user_service.get_current_active_user_details(decoded_username)
        print("user info of employee", user_info)

        return TokenResponse(
            access_token = access_token,
            refresh_token = refresh_token,
            expires_in = expires_in,
            token_type = "bearer",
            user = user_info
            )
    
    def refresh_access_token(self, refresh_token: str) -> RefreshTokenResponse:
        try:
            payload = validate_token(refresh_token)
            username = payload.get("sub")
            if username is None:
                raise invalid_refresh_token_exception
            
            access_token, new_refresh_token, expires_in = create_token_pair(username)

            return RefreshTokenResponse(
            access_token = access_token,
            refresh_token = new_refresh_token,
            expires_in = expires_in,
            token_type = "bearer"
            )
        
        except ExpiredSignatureError:
            raise refresh_token_expired_exception
        except JWTError:
            raise invalid_refresh_token_exception
