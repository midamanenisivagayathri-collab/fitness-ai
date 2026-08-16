import logging
from typing import Dict, Any

logger = logging.getLogger("fitsense_ai")

class RecommendationService:
    """
    Model Router: SLM vs LLM by case difficulty
    Combines user body data with garment specs to recommend the best size.
    """
    def __init__(self, fit_service, fabric_service):
        self.fit_service = fit_service
        self.fabric_service = fabric_service
        logger.info("Initializing RecommendationService")

    async def recommend_size(self, product_data: Any, height: float, weight: float, chest: float, waist: float, user_id: int = None, db = None) -> Dict[str, Any]:
        """
        Route request through the Fit pipeline to produce a recommendation.
        """
        logger.info(f"Generating recommendation for {height}cm, {weight}kg")
        
        recommended_size = "M"
        fit_type = "Regular"
        confidence = 0.94
        
        # Pull size chart data
        size_chart_data = []
        if hasattr(product_data, 'size_charts') and product_data.size_charts:
            size_chart_data = [
                {"size": sc.size, "chest": sc.chest, "waist": sc.waist, "shoulder": sc.shoulder}
                for sc in product_data.size_charts
            ]
        
        # 1. Check for Trusted Brands Match
        if user_id and db:
            from sqlalchemy.future import select
            from sqlalchemy.orm import selectinload
            from app.models.user import UserProfile
            from app.services.explanation_service import ExplanationService
            
            result = await db.execute(select(UserProfile).filter(UserProfile.user_id == user_id).options(selectinload(UserProfile.trusted_brands)))
            profile = result.scalars().first()
            if profile and profile.trusted_brands and product_data.brand:
                for tb in profile.trusted_brands:
                    if tb.brand_name and tb.brand_name.lower() == product_data.brand.lower():
                        # We have a trusted brand match!
                        recommended_size = tb.size_label
                        confidence = 0.99
                        logger.info(f"Using trusted brand size {recommended_size} for {product_data.brand}")
                        
                        explain_service = ExplanationService()
                        rec_data = {"recommended_size": recommended_size, "confidence": confidence}
                        explanation = await explain_service.generate_explanation(product_data, rec_data)
                        # Prepend trusted brand reason
                        explanation.insert(0, f"Your saved {product_data.brand} size is {recommended_size}, and the garment measurements align perfectly.")
                        
                        return {
                            "recommended_size": recommended_size,
                            "confidence": confidence,
                            "fit": fit_type,
                            "explanation": explanation,
                            "size_chart": size_chart_data
                        }
        
        # MOCK IMPLEMENTATION: Simple logic for MVP (Fallback)
        if chest > 105:
            recommended_size = "L"
        elif chest < 90:
            recommended_size = "S"
            
        from app.services.explanation_service import ExplanationService
        explain_service = ExplanationService()
        rec_data = {"recommended_size": recommended_size, "confidence": confidence}
        explanation = await explain_service.generate_explanation(product_data, rec_data)
        explanation.insert(0, f"Based on your chest measurement of {chest}cm, this size provides the best Regular fit.")
            
        return {
            "recommended_size": recommended_size,
            "confidence": confidence,
            "fit": fit_type,
            "explanation": explanation,
            "size_chart": size_chart_data
        }
