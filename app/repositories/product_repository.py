from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from app.models.product import Product
from app.schemas.product import ProductCreate

class ProductRepository:
    def __init__(self, session: AsyncSession):
        self.session = session

    async def create(self, product_in: ProductCreate) -> Product:
        db_obj = Product(**product_in.model_dump())
        self.session.add(db_obj)
        await self.session.commit()
        await self.session.refresh(db_obj)
        return db_obj

    async def get(self, product_id: int) -> Product:
        from sqlalchemy.orm import selectinload
        result = await self.session.execute(select(Product).filter(Product.id == product_id).options(selectinload(Product.size_charts)))
        return result.scalars().first()
