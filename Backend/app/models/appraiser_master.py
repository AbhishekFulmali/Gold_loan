from datetime import datetime
from sqlalchemy import Column, Integer, String, DateTime, Sequence, Index
from app.db.session import Base


class AppraiserMaster(Base):
    """
    Master table for Gold Loan Appraisers mapped to branches.
    """
    __tablename__ = "appraiser_master"

    id = Column(Integer, Sequence("appraiser_master_seq"), primary_key=True)
    appraiser_id = Column(String(50), nullable=False, unique=True)
    appraiser_name = Column(String(200), nullable=False)
    branch_id = Column(Integer, nullable=False)
    branch_name = Column(String(200), nullable=True)
    is_active = Column(String(1), nullable=False, default="Y")

    created_at = Column(DateTime, nullable=False, default=datetime.utcnow)
    updated_at = Column(DateTime, nullable=True, onupdate=datetime.utcnow)

    __table_args__ = (
        Index("idx_appraiser_branch_active", "branch_id", "is_active"),
    )

    def __repr__(self):
        return f"<AppraiserMaster(id={self.appraiser_id}, name={self.appraiser_name}, branch={self.branch_id})>"
