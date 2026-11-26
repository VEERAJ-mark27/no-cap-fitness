
from datetime import datetime

from sqlalchemy import (
    Integer,
    ForeignKey,
    Numeric,
    DateTime,
    UniqueConstraint,
    func
)
from sqlalchemy.orm import Mapped, mapped_column

from app.database.base import Base


class PersonalResponse(Base):
    __tablename__ = "personal_responses"

    __table_args__ = (
        UniqueConstraint(
            "exercise_id",
            name="unique_personal_exercise_response"
        ),
    )

    id: Mapped[int] = mapped_column(
        Integer,
        primary_key=True
    )

    exercise_id: Mapped[int] = mapped_column(
        ForeignKey("exercises.id"),
        nullable=False
    )

    average_stimulus: Mapped[float | None] = mapped_column(
        Numeric(3, 2),
        nullable=True
    )

    average_form_confidence: Mapped[float | None] = mapped_column(
        Numeric(3, 2),
        nullable=True
    )

    average_effectiveness: Mapped[float | None] = mapped_column(
        Numeric(3, 2),
        nullable=True
    )

    sessions_count: Mapped[int] = mapped_column(
        Integer,
        default=0,
        nullable=False
    )

    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now(),
        nullable=False
    )
