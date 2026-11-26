from pydantic import BaseModel, ConfigDict, Field


class ExerciseCreate(BaseModel):
    name: str = Field(min_length=2, max_length=100)
    equipment: str = Field(min_length=2, max_length=50)
    movement_pattern: str = Field(min_length=2, max_length=50)
    difficulty: str = Field(min_length=2, max_length=30)


class ExerciseResponse(ExerciseCreate):
    id: int

    model_config = ConfigDict(from_attributes=True)
    #"Look inside this Python object, read its attributes, and convert them into the response format."
