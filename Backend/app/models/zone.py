from app.db.session import MSSQLBase
from sqlalchemy import Column, Integer, String

class VVZoneMaster(MSSQLBase):
    __tablename__ = "VVZoneMaster"
    __table_args__ = {"schema":"dbo"}

    zoneid = Column(Integer,primary_key=True)
    Zone_Name = Column(String)
    Active = Column(String)

    def __repr__(self):
        return f"<Zone(name={self.Zone_Name}, active={self.Active})>"
    
    @property
    def is_active(self) -> bool:
        return self.Active == 'Y'