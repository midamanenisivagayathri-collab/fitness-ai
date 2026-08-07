from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from app.models.size_chart import SizeChart
from app.models.recommendation import Recommendation
from app.schemas.fit import SizeChartCreate
from typing import List

class FitRepository:
    def __init__(self, session: AsyncSession):
        self.session = session

    async def create_size_charts(self, charts: List[SizeChartCreate]) -> List[SizeChart]:
        db_objs = [SizeChart(**chart.model_dump()) for chart in charts]
        self.session.add_all(db_objs)
        await self.session.commit()
        for obj in db_objs:
            await self.session.refresh(obj)
        return db_objs
        
    async def get_size_charts_by_product(self, product_id: int) -> List[SizeChart]:
        result = await self.session.execute(select(SizeChart).filter(SizeChart.product_id == product_id))
        return list(result.scalars().all())

    async def save_recommendation(self, rec_data: dict) -> Recommendation:
        db_obj = Recommendation(**rec_data)
        self.session.add(db_obj)
        await self.session.commit()
        await self.session.refresh(db_obj)
        return db_obj
