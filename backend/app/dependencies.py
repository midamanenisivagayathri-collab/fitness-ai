from fastapi import Depends
from sqlalchemy.ext.asyncio import AsyncSession
from app.database import get_db
from app.repositories.product_repository import ProductRepository
from app.repositories.fit_repository import FitRepository
from app.services.vision_service import VisionService
from app.services.fabric_service import FabricService
from app.services.fit_service import FitService
from app.services.recommendation_service import RecommendationService
from app.services.explanation_service import ExplanationService
from app.services.validation_service import ValidationService

def get_product_repo(session: AsyncSession = Depends(get_db)) -> ProductRepository:
    return ProductRepository(session)

def get_fit_repo(session: AsyncSession = Depends(get_db)) -> FitRepository:
    return FitRepository(session)

def get_vision_service() -> VisionService:
    return VisionService()

def get_fabric_service() -> FabricService:
    return FabricService()

def get_fit_service() -> FitService:
    return FitService()

def get_recommendation_service(
    fit_service: FitService = Depends(get_fit_service),
    fabric_service: FabricService = Depends(get_fabric_service)
) -> RecommendationService:
    return RecommendationService(fit_service, fabric_service)

def get_explanation_service() -> ExplanationService:
    return ExplanationService()

def get_validation_service() -> ValidationService:
    return ValidationService()
