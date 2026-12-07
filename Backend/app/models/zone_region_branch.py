from pydantic import BaseModel
from typing import List


class Branch(BaseModel):
    branch_id: int
    branch_name: str

class Region(BaseModel):
    region_id: int
    region_name: str
    branches: List[Branch]

class ZoneRegionBranch(BaseModel):
    zone_id: int
    zone_name: str
    regions: List[Region]
