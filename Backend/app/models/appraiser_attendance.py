from datetime import datetime
from sqlalchemy import (
    Column,
    Integer,
    String,
    Date,
    DateTime,
    Sequence,
    Index,
    UniqueConstraint,
    ForeignKey,
)
from sqlalchemy.orm import relationship
from app.db.session import Base


class AppraiserAttendance(Base):
    """
    Daily attendance records for Gold Loan Appraisers per branch.
    Enforces uniqueness on (branch_id, appraiser_id, attendance_date).
    """
    __tablename__ = "appraiser_attendance"

    id = Column(Integer, Sequence("appraiser_attendance_seq"), primary_key=True)
    branch_id = Column(Integer, nullable=False)
    appraiser_id = Column(
        String(50),
        ForeignKey("appraiser_master.appraiser_id"),
        nullable=False,
    )
    attendance_date = Column(Date, nullable=False)
    entry_time = Column(String(5), nullable=True)
    attendance_status = Column(String(20), nullable=False)
    absence_reason = Column(String(50), nullable=True)

    submitted_by = Column(Integer, nullable=False)
    submitted_at = Column(DateTime, nullable=False, default=datetime.utcnow)
    created_at = Column(DateTime, nullable=False, default=datetime.utcnow)

    appraiser = relationship("AppraiserMaster", lazy="joined")

    __table_args__ = (
        UniqueConstraint(
            "branch_id",
            "appraiser_id",
            "attendance_date",
            name="uq_app_att_branch_app_date",
        ),
        Index("idx_app_att_branch_date", "branch_id", "attendance_date"),
        Index("idx_app_att_appraiser_date", "appraiser_id", "attendance_date"),
    )

    def __repr__(self):
        return (
            f"<AppraiserAttendance(id={self.id}, branch={self.branch_id}, "
            f"appraiser={self.appraiser_id}, date={self.attendance_date}, status={self.attendance_status})>"
        )
