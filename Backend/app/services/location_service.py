from sqlalchemy.orm import Session
from sqlalchemy import text
import time
from typing import Any, List, Dict

CACHE_TTL = 60*60*24*7

class LocationService:
    _cache = {
        "data" : None,
        "timestamp": 0
    }
    def __init__(self, db: Session):
        self.db = db
    
    def get_zone_branch_region_details(self):
        now = time.time()
        if LocationService._cache["data"] is None or (now- LocationService._cache["timestamp"]) > CACHE_TTL:
            LocationService._cache["data"] = self.execute_procedure()
            LocationService._cache["timestamp"] = now
        return LocationService._cache["data"]
    
    def execute_procedure(self):
        sql = text("EXEC LoadZoneRegionBranchDetails")
        print("execute")
        try:
            query = self.db.execute(sql)
            details = query.fetchall()
        except Exception as e:
            raise Exception(f"Error executing store procedure: {str(e)}")
        
        result = []
        for detail in details:
            result.append({
                "zi": detail.ZO_CD,
                "zn": detail.ZO_NAME,
                "ri": detail.RegionID,
                "rn": detail.Region,
                "bi": detail.br_cd,
                "bn": detail.br_name
            })
        return self.get_dropdown(result)

    def get_dropdown(self, data):
        zones_map = {}

        for row in data:
            zi, zn, ri, rn, bi, bn = row["zi"], row["zn"], row["ri"], row["rn"], row["bi"], row["bn"]

            # Add zone if not exists
            if zi not in zones_map:
                zones_map[zi] = {
                    "zone_id": zi,
                    "zone_name": zn,
                    "regions": {}
                }

            # Add region if not exists
            if ri not in zones_map[zi]["regions"]:
                zones_map[zi]["regions"][ri] = {
                    "region_id": ri,
                    "region_name": rn,
                    "branches": []
                }

            # Add branch
            zones_map[zi]["regions"][ri]["branches"].append({
                "branch_id": bi,
                "branch_name": bn
            })

        # Convert regions dicts to lists
        for zone in zones_map.values():
            zone["regions"] = list(zone["regions"].values())

        return list(zones_map.values())