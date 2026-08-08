from fastapi import APIRouter, Depends
from app.schemas.recommendation import ValidationResponse
from app.dependencies import get_validation_service
from app.services.validation_service import ValidationService
from pydantic import BaseModel

router = APIRouter()

class ValidateRequest(BaseModel):
    product_id: int
    seller_measurements: dict

@router.post("/validate-size-chart", response_model=ValidationResponse)
async def validate_size_chart(
    req: ValidateRequest,
    validation_service: ValidationService = Depends(get_validation_service)
):
    # Mock fetching generated chart
    generated_chart_mock = []
    
    result = await validation_service.validate_size_chart(generated_chart_mock, req.seller_measurements)
    return ValidationResponse(**result)
