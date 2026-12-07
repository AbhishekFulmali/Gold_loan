from fastapi import APIRouter, Depends, status, Query, Request, Response
from sqlalchemy.orm import Session
from typing import List, Optional, Tuple, Dict, Any

from fastapi.responses import StreamingResponse
from fastapi.encoders import jsonable_encoder
from app.services.role_service import RoleManagementService
from app.schemas.user_role import (
    UserRoleMappingResponse, 
    UserRoleMappingCreate
)
import time
from app.schemas.auth import UserResponse
from app.db.session import get_mssql_db, get_oracle_db
from app.core.dependencies import get_client_details
from app.models.zone_region_branch import ZoneRegionBranch
from app.services.location_service import LocationService
from app.core.settings import get_settings

settings = get_settings()

router = APIRouter(prefix="/admin", tags=["Admin"])


@router.get("/locations/hierarchy", response_model = List[ZoneRegionBranch], summary="Get Zone -> Region -> Branch")
async def get_zone_region_branch_hierarchy(db: Session = Depends(get_mssql_db)):
    start = time.time()

    if settings.USE_LOCAL_AUTH:
        # LOCAL MODE: Return dummy hierarchy from local_users
        return [
            {
                "zone_id": 101,
                "zone_name": "MP Zone",
                "regions": [
                    {
                        "region_id": 201,
                        "region_name": "Bhopal Region",
                        "branches": [
                            {"branch_id": 1001, "branch_name": "Bhopal Main Branch"}
                        ]
                    }
                ]
            }
        ]

    service = LocationService(db)
    data = service.get_zone_branch_region_details()
    print(f"Total time : {time.time() - start:.3f} seconds")
    serialized = jsonable_encoder(data)
    print(f"Total time json: {time.time() - start:.3f} seconds")
    return serialized