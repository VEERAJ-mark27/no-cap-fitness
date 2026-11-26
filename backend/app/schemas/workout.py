
from datetime import date
from pydantic import BaseModel, ConfigDict, Field


class WorkoutExerciseCreate(BaseModel):
    exercise_id: int
    sequence: int = Field(gt=0)
    planned_sets: int = Field(gt=0)


class WorkoutCreate(BaseModel):
    date: date
    muscle_group: str = Field(min_length=2, max_length=50)
    notes: str | None = None
    exercises: list[WorkoutExerciseCreate] = Field(min_length=1)


class WorkoutExerciseResponse(BaseModel):
    id: int
    exercise_id: int
    sequence: int
    planned_sets: int

    model_config = ConfigDict(from_attributes=True)


class WorkoutResponse(BaseModel):
    id: int
    date: date
    muscle_group: str
    notes: str | None
    exercises: list[WorkoutExerciseResponse]

    model_config = ConfigDict(from_attributes=True)
