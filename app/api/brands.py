from fastapi import APIRouter
import json
import os

router = APIRouter()

@router.get("/brands")
async def get_brands():
    file_path = "app/datasets/brands_meta.json"
    if os.path.exists(file_path):
        with open(file_path, "r") as f:
            data = json.load(f)
            # Format to match prompt requirement: {"success": True, "brands": [{"brand": "ModCloth", "available_sizes": [...]}]}
            formatted_brands = []
            for brand_name, info in data.items():
                formatted_brands.append({
                    "brand": brand_name,
                    "available_sizes": info.get("sizes", [])
                })
            return {"success": True, "brands": formatted_brands}
    return {"success": False, "message": "Brands metadata not found"}
