from passlib.context import CryptContext
from jose import JWTError, jwt
from app.core.settings import get_settings
from typing import Optional
from datetime import datetime, timedelta
from typing import Tuple
import base64

from app.core.exceptions import credentials_exception, access_token_expires_exception


settings = get_settings()

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


with open(settings.PRIVATE_KEY_PATH, "rb") as f:
    PRIVATE_KEY = f.read()
with open(settings.PUBLIC_KEY_PATH, "rb") as f:
    PUBLIC_KEY = f.read()

def create_token(data: dict, token_type: str)-> str:
    to_encode = data.copy()
    if token_type == "access":
        expire = datetime.utcnow() + timedelta(minutes = settings.ACCESS_TOKEN_EXPIRE_MINUTES) 
    else:
        expire = datetime.utcnow() + timedelta(minutes = settings.REFRESH_TOKEN_EXPIRE_MINUTES) 

    to_encode.update({
        "exp": expire,
        "iat": datetime.utcnow(),
        "token_type": token_type
    })
    encoded_jwt = jwt.encode(to_encode, PRIVATE_KEY, algorithm=settings.ALGORITHM)
    return encoded_jwt

def decode_access_token(token: str) -> Optional[dict]:
    try:
        print("token: ", token)
        payload = jwt.decode(token, PUBLIC_KEY, algorithms=[settings.ALGORITHM])
        return payload
    except ExpiredSignatureError:
        raise access_token_expires_exception  
    except JWTError:
        raise credentials_exception

def decode_base64(data: str):
    decoded_bytes = base64.b64decode(data)
    return decoded_bytes.decode('utf-8')

def create_token_pair(username: str) -> Tuple:
    data = {"sub" : username}
    access_token = create_token(data, "access")
    refresh_token = create_token(data, "refresh")
    expires_in = settings.ACCESS_TOKEN_EXPIRE_MINUTES * 60

    return access_token, refresh_token, expires_in
