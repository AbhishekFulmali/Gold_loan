import logging
from ldap3 import Server, Connection, ALL
from typing import Optional
from app.core.settings import get_settings

logger = logging.getLogger(__name__)
settings = get_settings()

class LDAPService:
  
    def __init__(self):
        self.server_url = settings.LDAP_SERVER
        self.base_dn = settings.LDAP_BASE_DN
        self.domain = settings.DOMAIN
    
    def test_authenticate(self, username: str, password: str) -> bool:        
        """
        Validates credentials against test configuration:
        1. Explicit TEST_USERNAME and TEST_PASSWORD match
        2. Designated TEST_EMPLOYEE_IDS match with test password or any password
        3. Master TEST_PASSWORD match for test accounts
        """
        username_str = str(username).strip()
        test_user = getattr(settings, "TEST_USERNAME", "test")
        test_pass = getattr(settings, "TEST_PASSWORD", "test123")
        test_employee_ids = [str(x).strip() for x in getattr(settings, "TEST_EMPLOYEE_IDS", [])]

        # 1. Global test credentials
        if username_str == test_user and password == test_pass:
            return True

        # 2. Specific test employee IDs
        if username_str in test_employee_ids:
            if not test_pass or password == test_pass:
                return True

        # 3. Master test password match
        if test_pass and password == test_pass:
            return True

        return False

    def authenticate(self, username: str, password: str) -> bool:
        # 1. Check test_authenticate first (allows bypass for test accounts / test password)
        if self.test_authenticate(username, password):
            logger.info(f"User {username} authenticated via test_authenticate")
            return True

        # 2. If LDAP is disabled and test_authenticate did not match, reject
        if not settings.LDAP_ENABLED:
            logger.warning(f"LDAP disabled and test_authenticate failed for {username}")
            return False

        # 3. Real Active Directory LDAP authentication
        try:
            server = Server(self.server_url, get_info=ALL, use_ssl=True)
            user_dn = f'{self.domain}\\{username}'
            conn = Connection(server, user=user_dn, password=password, auto_bind=True)

            if conn.bound:
                conn.unbind()
                logger.info(f"LDAP authentication successful for {username}")
                return True
            
            logger.warning(f"LDAP bind failed for {username}: {conn.result}")
            return False
        except Exception as e:
            logger.error(f"LDAP authentication error for {username}: {str(e)}")
            return False

