from sqlalchemy import Column, Integer, String, Float, ForeignKey
from sqlalchemy.orm import relationship
from app.database import Base

class SizeChart(Base):
    __tablename__ = "size_charts"

    id = Column(Integer, primary_key=True, index=True)
    product_id = Column(Integer, ForeignKey("products.id"), nullable=False)
    size = Column(String, index=True, nullable=False)
    
    chest = Column(Float, nullable=False)
    waist = Column(Float, nullable=False)
    shoulder = Column(Float, nullable=False)
    sleeve = Column(Float, nullable=False)
    
    confidence = Column(Float, nullable=False)

    product = relationship("Product", back_populates="size_charts")
