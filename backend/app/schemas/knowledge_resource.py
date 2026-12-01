
from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field, field_validator


class KnowledgeResourceCreate(BaseModel):
    title: str = Field(min_length=1, max_length=200)
    url: str = Field(min_length=1, max_length=1000)
    category: str = Field(default="General", max_length=50)
    notes: str | None = None

    @field_validator("url")
    @classmethod
    def validate_url(cls, value: str):
        value = value.strip()

        if not value.startswith(("http://", "https://")):
            raise ValueError("URL must start with http:// or https://")

        return value


class KnowledgeResourceUpdate(BaseModel):
    title: str | None = Field(default=None, max_length=200)
    url: str | None = Field(default=None, max_length=1000)
    category: str | None = Field(default=None, max_length=50)
    notes: str | None = None

    @field_validator("url")
    @classmethod
    def validate_url(cls, value: str | None):
        if value is not None:
            value = value.strip()

            if not value.startswith(("http://", "https://")):
                raise ValueError("URL must start with http:// or https://")

        return value


class KnowledgeResourceResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    title: str
    url: str
    category: str
    notes: str | None
    created_at: datetime
