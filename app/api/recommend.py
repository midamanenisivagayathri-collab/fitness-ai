from fastapi import APIRouter, Depends, HTTPException
from app.schemas.recommendation import RecommendationRequest, RecommendationResponse
from app.dependencies import get_product_repo, get_fit_repo, get_recommendation_service
from app.repositories.product_repository import ProductRepository
from app.repositories.fit_repository import FitRepository
from app.services.recommendation_service import RecommendationService

router = APIRouter()

from sqlalchemy.ext.asyncio import AsyncSession
from app.database import get_db

@router.post("/recommend-size", response_model=RecommendationResponse)
async def recommend_size(
    req: RecommendationRequest,
    product_repo: ProductRepository = Depends(get_product_repo),
    fit_repo: FitRepository = Depends(get_fit_repo),
    recommendation_service: RecommendationService = Depends(get_recommendation_service),
    db: AsyncSession = Depends(get_db)
):
    product = await product_repo.get(req.product_id)
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
        
    result = await recommendation_service.recommend_size(
        product_data=product,
        height=req.height, weight=req.weight, chest=req.chest, waist=req.waist,
        user_id=req.user_id, db=db
    )
    
    # Save to db
    rec_data = {
        "user_id": req.user_id,
        "product_id": req.product_id,
        "height": req.height,
        "weight": req.weight,
        "chest": req.chest,
        "waist": req.waist,
        "recommended_size": result["recommended_size"],
        "confidence": result["confidence"]
    }
    await fit_repo.save_recommendation(rec_data)
    
    return RecommendationResponse(**result)
