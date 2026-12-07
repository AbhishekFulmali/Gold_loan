from sqlalchemy.orm import Session
from app.models.audit_log import AuditLog
from typing import Dict, Any, Optional
import json
import logging

logger = logging.getLogger(__name__)

class AuditService:
    def __init__(self, db: Session):
        self.db = db

    def log_action(
        self,
        user_info: Dict[str, Any],
        action: str,
        entity_type: str,
        entity_id: Optional[int] = None,
        description: Optional[str] = None,
        old_values: Optional[Dict[str, Any]] = None,
        new_values: Optional[Dict[str, Any]] = None,
        ip_address: Optional[str] = None
    ):
        """
        Create a new audit log entry.
        """
        try:
            old_vals_str = json.dumps(old_values) if old_values else None
            new_vals_str = json.dumps(new_values) if new_values else None

            # Try to get IP from user_info if not explicitly passed
            final_ip = ip_address if ip_address else user_info.get('ip_address')

            audit = AuditLog(
                entity_type=entity_type,
                entity_id=entity_id,
                action=action,
                employee_id=user_info.get('pfId', 0),
                employee_name=user_info.get('employeeName', 'Unknown User'),
                ip_address=final_ip,
                old_values=old_vals_str,
                new_values=new_vals_str,
                description=description
            )
            self.db.add(audit)
            self.db.commit()
            logger.info(f"Audit Log Created: {action} on {entity_type} {entity_id} by {user_info.get('pfId')}")
        except Exception as e:
            self.db.rollback()
            logger.error(f"Failed to create audit log: {str(e)}")
