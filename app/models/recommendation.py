from sqlalchemy import Column, Integer, String, Float, ForeignKey, DateTime
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from app.database import Base

class Recommendation(Base):
    __tablename__ = "recommendations"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    product_id = Column(Integer, ForeignKey("products.id"), nullable=False)
    
    height = Column(Float, nullable=False)
    weight = Column(Float, nullable=False)
    chest = Column(Float, nullable=False)
    waist = Column(Float, nullable=False)
    
    recommended_size = Column(String, nullable=False)
    confidence = Column(Float, nullable=False)
    reason = Column(String, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    user = relationship("User", back_populates="recommendations")
    product = relationship("Product", back_populates="recommendations")
    feedbacks = relationship("Feedback", back_populates="recommendation", cascade="all, delete-orphan")
