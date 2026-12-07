from functools import lru_cache
from pathlib import Path
from urllib.parse import quote_plus

BASE_DIR = Path(__file__).resolve().parent.parent

class Settings:

    ENVIRONMENT: str = "DEV"
    APP_VERSION: str = "1.0.0"
    API_V1_PREFIX: str = "/sarfaesi-management/api/v1"

    # Security
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60
    REFRESH_TOKEN_EXPIRE_MINUTES: int = 1440
    ALGORITHM: str = "RS256"
    PRIVATE_KEY_PATH: str = BASE_DIR/ "private_key.pem"
    PUBLIC_KEY_PATH: str  = BASE_DIR / "public_key.pem"

    LDAP_SERVER = "ldaps://CBI.CO.IN"
    LDAP_BASE_DN: str = "DC=CBI, DC=CO,DC=IN"
    LDAP_ENABLED: bool = True
    DOMAIN: str = "CBI"

    # Test / Bypass authentication credentials
    TEST_USERNAME: str = "test"
    TEST_PASSWORD: str = "test123"
    TEST_EMPLOYEE_IDS: list[str] = ["10001", "10002", "10003"]

    #MSSQL
    MSSQL_USER: str = "devApp1"
    MSSQL_PASSWORD: str = "@dm!n321"
    MSSQL_SERVER: str = "10.1.34.186"
    MSSQL_PORT: int = 1433
    MSSQL_DATABASE: str = "MasterDB"

   
    

    # ============================================================
    # LOCAL DEV MODE — Toggle this ONE flag
    # Set True  = Local (no LDAP, no MSSQL — uses Oracle dummy users)
    # Set False = Server (uses LDAP + MSSQL as normal)
    # ============================================================
    USE_LOCAL_AUTH: bool = True   # ← Change to False for server deployment

    DEBUG: bool = False
    
    #ORACLE
    ORACLE_DRIVER: str = "oracle+oracledb"
    ORACLE_USER: str = "GOLDLOAN_MANAGER_V2"
    ORACLE_PASSWORD: str = "@dm!n321"
    ORACLE_SERVER: str = "127.0.0.1"
    ORACLE_PORT: int = 1521
    ORACLE_SERVICE: str = "FREEPDB1"

    # EMAIL / SMTP CONFIGURATION
    SMTP_HOST: str = "email.centralbankofindia.org.in"
    SMTP_PORT: int = 25
    SMTP_USER: str = "paws_notifiy@centralbankofindia.org.in"
    SMTP_PASS: str = "" # Will be configured later if needed
    FROM_EMAIL: str = "paws_notifiy@centralbankofindia.org.in"
    
    # SECONDARY MSSQL DB FOR EMAILS
    MSSQL_EMAIL_DATABASE: str = "ALLINONE"

      
    @property
    def mssql_connection_string(self) -> str:
        pwd = quote_plus(self.MSSQL_PASSWORD)
        return (f"mssql+pyodbc://{self.MSSQL_USER}:{pwd}@{self.MSSQL_SERVER}:{self.MSSQL_PORT}/{self.MSSQL_DATABASE}?driver=ODBC+Driver+17+for+SQL+Server")

    @property
    def mssql_email_connection_string(self) -> str:
        pwd = quote_plus(self.MSSQL_PASSWORD)
        return (f"mssql+pyodbc://{self.MSSQL_USER}:{pwd}@{self.MSSQL_SERVER}:{self.MSSQL_PORT}/{self.MSSQL_EMAIL_DATABASE}?driver=ODBC+Driver+17+for+SQL+Server")

    @property
    def oracle_connection_string(self) -> str:
        pwd = quote_plus(self.ORACLE_PASSWORD)
        return (f"oracle+oracledb://{self.ORACLE_USER}:{pwd}@{self.ORACLE_SERVER}:{self.ORACLE_PORT}/?service_name={self.ORACLE_SERVICE}")

@lru_cache()
def get_settings() -> Settings:
    return Settings()

