from datetime import datetime
from pydantic import BaseModel, ConfigDict


class PersonalResponseSchema(BaseModel):
    id: int
    exercise_id: int
    average_stimulus: float | None
    average_form_confidence: float | None
    average_effectiveness: float | None
    sessions_count: int
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)