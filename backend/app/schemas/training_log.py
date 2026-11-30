from pydantic import BaseModel, ConfigDict, Field


class PerformanceCreate(BaseModel):
    set_number: int = Field(gt=0)
    weight: float | None = Field(default=None, ge=0, le=9999.99)
    reps: int = Field(gt=0)
    rpe: float | None = Field(default=None, ge=1, le=10)
    rir: int | None = Field(default=None, ge=0, le=10)


class PerformanceResponse(PerformanceCreate):
    id: int
    workout_exercise_id: int

    model_config = ConfigDict(from_attributes=True)


class FeedbackCreate(BaseModel):
    target_muscle_stimulus: int = Field(ge=1, le=5)
    form_confidence: int = Field(ge=1, le=5)
    difficulty: int = Field(ge=1, le=5)
    effectiveness: int = Field(ge=1, le=5)
    discomfort: bool = False
    comments: str | None = Field(default=None, max_length=1000)


class FeedbackResponse(FeedbackCreate):
    id: int
    workout_exercise_id: int

    model_config = ConfigDict(from_attributes=True)