from app.db.session import MSSQLBase
from sqlalchemy import Column, Integer, String


class VVRegionMaster(MSSQLBase):
    __tablename__ = "VVRegionMaster"
    __table_args__ = {"schema":"dbo"}

    RegionId = Column(Integer, primary_key=True)
    Region_Name = Column(String)
    ZoneId = Column(Integer)
    Zone_Name = Column(String)

    def __repr__(self):
        return f"<Region(name={self.Region_Name}, id={self.RegionId})>"

