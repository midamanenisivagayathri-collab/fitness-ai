from fastapi import APIRouter, Depends, HTTPException
from app.dependencies import get_product_repo, get_fit_repo, get_vision_service, get_fabric_service, get_fit_service
from app.repositories.product_repository import ProductRepository
from app.repositories.fit_repository import FitRepository
from app.services.vision_service import VisionService
from app.services.fabric_service import FabricService
from app.services.fit_service import FitService
from app.schemas.fit import DynamicSizeChartResponse
from pydantic import BaseModel

router = APIRouter()

class GenerateSizeChartRequest(BaseModel):
    product_id: int

@router.post("/generate-size-chart", response_model=DynamicSizeChartResponse)
async def generate_size_chart(
    req: GenerateSizeChartRequest,
    product_repo: ProductRepository = Depends(get_product_repo),
    fit_repo: FitRepository = Depends(get_fit_repo),
    vision_service: VisionService = Depends(get_vision_service),
    fabric_service: FabricService = Depends(get_fabric_service),
    fit_service: FitService = Depends(get_fit_service)
):
    product = await product_repo.get(req.product_id)
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
        
    vision_data = await vision_service.process_garment_image(product.image_path)
    fabric_data = await fabric_service.analyze_fabric(product.fabric)
    
    size_charts = await fit_service.generate_dynamic_size_chart(product.id, vision_data, fabric_data)
    saved_charts = await fit_repo.create_size_charts(size_charts)
    
    return DynamicSizeChartResponse(product_id=product.id, chart=saved_charts)
