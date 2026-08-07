from fastapi import APIRouter, Depends, HTTPException
from app.schemas.recommendation import ExplanationResponse
from app.dependencies import get_product_repo, get_explanation_service
from app.repositories.product_repository import ProductRepository
from app.services.explanation_service import ExplanationService

router = APIRouter()

@router.get("/explanation/{product_id}", response_model=ExplanationResponse)
async def get_explanation(
    product_id: int,
    product_repo: ProductRepository = Depends(get_product_repo),
    explain_service: ExplanationService = Depends(get_explanation_service)
):
    product = await product_repo.get(product_id)
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
        
    # In a real scenario, we'd fetch the specific recommendation by ID.
    # For MVP, we simulate passing mock recommendation data.
    mock_rec_data = {"recommended_size": "M", "confidence": 0.94}
    
    reasons = await explain_service.generate_explanation(product, mock_rec_data)
    
    return ExplanationResponse(
        recommended_size=mock_rec_data["recommended_size"],
        confidence=mock_rec_data["confidence"],
        reason=reasons
    )
