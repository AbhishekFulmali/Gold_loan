from app.db.session import MSSQLBase
from sqlalchemy import create_engine, Column, Integer, String, Boolean, Text, DateTime, Float, and_, Sequence, LargeBinary

class VSBranchMaster(MSSQLBase):
    __tablename__ = "VBranchMaster"
    __table_args__ = {"schema":"dbo"}

    branch_code = Column(Integer, primary_key=True)
    Branch_Name = Column(Integer)
    RegionId = Column(Integer)
    Region_Name = Column(String)
    ZoneId = Column(Integer)
    Zone_Name = Column(String)

    def __repr__(self):
        return f"<Zone(name={self.Branch_Name}, active={self.branch_code})>"
