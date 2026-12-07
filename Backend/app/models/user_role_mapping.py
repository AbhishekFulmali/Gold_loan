from sqlalchemy import Column, Integer, String, DateTime, Text, Sequence, Index
from datetime import datetime
from app.db.session import Base


class UserRoleMapping(Base):
    __tablename__ = 'user_role_mapping'
    
    mapping_id = Column(Integer, Sequence('user_role_mapping_seq'), primary_key=True)
    
    role = Column(String(20), nullable=False, index=False)
    
    employee_id = Column(Integer, index=False)
    designation = Column(String(100), index=False)
    department = Column(String(100), index=False)
    
    priority = Column(Integer, nullable=False, default=100)
    # 1 = SPECIFIC_EMPLOYEE, 50 = DESIGNATION, 100 = DEPARTMENT
    
    is_active = Column(String(1), default='Y')
    
    # Audit
    created_at = Column(DateTime, default=datetime.utcnow)
    created_by_employee_id = Column(Integer)
    updated_at = Column(DateTime, onupdate=datetime.utcnow)
    
    __table_args__ = (
        Index('idx_role_employee', 'role', 'employee_id'),
        Index('idx_role_designation', 'role', 'designation'),
        Index('idx_role_department', 'role', 'department'),
    )
