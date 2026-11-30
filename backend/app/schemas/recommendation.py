
from pydantic import BaseModel


class ExerciseSuitabilityResponse(BaseModel):
    exercise_id: int
    exercise_name: str
    suitability_score: float | None
    average_stimulus: float | None
    average_form_confidence: float | None
    average_effectiveness: float | None
    sessions_count: int
    confidence_level: str
    discomfort_reports: int
    discomfort_warning: bool
    explanation: str


class RankedRecommendationsResponse(BaseModel):
    recommendations: list[dict]


class ExerciseSubstitutionsResponse(BaseModel):
    original_exercise_id: int
    original_exercise_name: str
    substitutions: list[dict]


class WorkoutCoverageResponse(BaseModel):
    workout_id: int
    exercise_count: int
    muscle_coverage: list[dict]
    redundancy_pairs: list[dict]
