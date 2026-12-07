"""
LOCAL DEV ONLY — Oracle table for dummy users (replaces MSSQL VEmployeeAllDetails).
This table is ONLY used when USE_LOCAL_AUTH = True in settings.
On server deployment, this file is NOT used at all.
"""
from sqlalchemy import Column, Integer, String, Sequence
from app.db.session import Base


class LocalUser(Base):
    """
    Mirrors the fields of MSSQL VEmployeeAllDetails so the rest of the
    codebase (UserService, RoleService) works without any changes.
    """
    __tablename__ = 'local_users'

    EmployeeId = Column(Integer, Sequence('local_user_seq'), primary_key=True)
    Name = Column(String(200))
    Branch_Name = Column(String(200))
    LocationType = Column(String(50))       # RO / DO / Branch
    Locationid = Column(Integer)
    RegionId = Column(Integer)
    Region_Name = Column(String(200))
    ZoneId = Column(Integer)
    Zone_Name = Column(String(200))
    email_addr = Column(String(100))
    phone = Column(String(20))
    deptDescription = Column(String(200))
    Designation = Column(String(100))
    GRADE = Column(String(20))              # SC1, SC2, SC3, SC4+
    Active = Column(String(1), default='Y')
    password = Column(String(200))          # plain text for local dev only

    @property
    def is_active(self) -> bool:
        return self.Active == 'Y'

    def __repr__(self):
        return f"<LocalUser(name={self.Name}, id={self.EmployeeId})>"
