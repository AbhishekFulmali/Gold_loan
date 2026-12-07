from app.db.session import MSSQLBase
from sqlalchemy import Column, Integer, String


class VEmployeeAllDetailsInDB(MSSQLBase):
    __tablename__ = "VEmployeeAllDetails"
    __table_args__ = {"schema":"dbo"}

    Name = Column(String)
    EmployeeId = Column(Integer,primary_key=True)
    Branch_Name = Column(String)
    LocationType = Column(String)      # key = role in response json
    Locationid = Column(Integer)
    RegionId = Column(Integer)
    Region_Name = Column(String)
    ZoneId =  Column(Integer)
    Zone_Name = Column(String)
    email_addr = Column(String)
    phone = Column(String)
    deptDescription  = Column(String) # key = location in response json
    Designation = Column(String)
    GRADE = Column(String)
    Active = Column(String)

    def __repr__(self):
        return f"<Employee(name={self.Name}, active={self.Active})>"
    
    @property
    def is_active(self) -> bool:
        return self.Active == 'Y'
