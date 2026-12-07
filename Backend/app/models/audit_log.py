from sqlalchemy import Column, Integer, String, DateTime, Text, Sequence, Index
from datetime import datetime
from app.db.session import Base

class AuditLog(Base):
    __tablename__ = 'audit_log'
    
    audit_id = Column(Integer, Sequence('audit_log_seq'), primary_key=True)
    
    entity_type = Column(String(50), nullable=False, index=False)
    entity_id = Column(Integer, index=False)
    
    action = Column(String(50), nullable=False, index=False)
    
    employee_id = Column(Integer, nullable=False, index=False)
    employee_name = Column(String(200))
    
    ip_address = Column(String(45))
    
    old_values = Column(Text)
    new_values = Column(Text)
    
    description = Column(Text)
    
    created_at = Column(DateTime, default=datetime.utcnow, index=False)

    __table_args__ = (
        Index('idx_audit_entity_action', 'entity_type', 'entity_id', 'action'),
        Index('idx_audit_employee_timestamp', 'employee_id', 'created_at'),
    )
