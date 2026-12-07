import re
from datetime import date, datetime
from enum import Enum
from typing import List, Optional
from pydantic import BaseModel, Field, field_validator, model_validator


class AttendanceStatusEnum(str, Enum):
    PRESENT = "Present"
    ABSENT = "Absent"


class AbsenceReasonEnum(str, Enum):
    WEEK_OFF = "Week off"
    HOLIDAY = "Holiday"
    OTHERS = "Others"


TIME_24H_REGEX = re.compile(r"^([01]\d|2[0-3]):[0-5]\d$")


class AppraiserOptionResponse(BaseModel):
    appraiser_id: str
    appraiser_name: str
    branch_id: int

    class Config:
        from_attributes = True


class AppraiserAttendanceCreate(BaseModel):
    appraiser_id: str = Field(..., min_length=1, max_length=50)
    attendance_date: date
    entry_time: Optional[str] = Field(None, max_length=5)
    attendance_status: AttendanceStatusEnum
    absence_reason: Optional[AbsenceReasonEnum] = None

    @field_validator("appraiser_id", mode="before")
    @classmethod
    def strip_appraiser_id(cls, v):
        if isinstance(v, str):
            return v.strip()
        return v

    @field_validator("attendance_date", mode="before")
    @classmethod
    def parse_attendance_date(cls, v):
        if isinstance(v, date) and not isinstance(v, datetime):
            return v
        if isinstance(v, str):
            raw = v.strip()
            for fmt in ("%Y-%m-%d", "%d/%m/%Y", "%d-%m-%Y"):
                try:
                    return datetime.strptime(raw, fmt).date()
                except ValueError:
                    continue
        raise ValueError("Invalid attendance date. Expected YYYY-MM-DD or DD/MM/YYYY.")

    @field_validator("entry_time", mode="before")
    @classmethod
    def normalize_entry_time(cls, v):
        if v is None:
            return None
        if isinstance(v, str):
            stripped = v.strip()
            return stripped if stripped else None
        return v

    @field_validator("absence_reason", mode="before")
    @classmethod
    def normalize_absence_reason(cls, v):
        if v is None:
            return None
        if isinstance(v, str) and not v.strip():
            return None
        return v

    @model_validator(mode="after")
    def validate_conditional_fields(self):
        if self.attendance_status == AttendanceStatusEnum.PRESENT:
            if not self.entry_time:
                raise ValueError("Entry Time is mandatory when Attendance Status is Present.")
            if not TIME_24H_REGEX.match(self.entry_time):
                raise ValueError("Entry Time must be in 24-hour HH:mm format (00:00 to 23:59).")
            self.absence_reason = None
        elif self.attendance_status == AttendanceStatusEnum.ABSENT:
            if not self.absence_reason:
                raise ValueError("Absence Reason is mandatory when Attendance Status is Absent.")
            self.entry_time = None
        return self


class AppraiserAttendanceResponse(BaseModel):
    id: int
    branch_id: int
    appraiser_id: str
    appraiser_name: Optional[str] = None
    attendance_date: date
    entry_time: Optional[str] = None
    attendance_status: str
    absence_reason: Optional[str] = None
    submitted_by: int
    submitted_at: datetime
    created_at: datetime

    class Config:
        from_attributes = True


class AppraiserAttendanceReportRow(BaseModel):
    id: int
    branch_id: int
    branch_name: Optional[str] = None
    appraiser_id: str
    appraiser_name: str
    attendance_date: date
    entry_time: Optional[str] = None
    attendance_status: str
    absence_reason: Optional[str] = None


class AppraiserAttendanceReportResponse(BaseModel):
    branch_id: Optional[int] = None
    branch_name: str
    financial_year: str
    month: int
    month_name: str
    total_records: int
    records: List[AppraiserAttendanceReportRow]


class FinancialYearOption(BaseModel):
    value: str
    label: str
    start_year: int
    end_year: int


class AppraiserProfileSummary(BaseModel):
    total_marked: int
    present_days: int
    absent_days: int
    week_off_days: int
    holiday_days: int
    other_absent_days: int


class AppraiserProfileHistoryResponse(BaseModel):
    appraiser_id: str
    appraiser_name: str
    branch_id: int
    branch_name: Optional[str] = None
    is_active: str
    summary: AppraiserProfileSummary
    records: List[AppraiserAttendanceResponse]
