
from sqlalchemy import (
    Integer,
    ForeignKey,
    Boolean,
    Text,
    CheckConstraint,
    UniqueConstraint
)
from sqlalchemy.orm import Mapped, mapped_column

from app.database.base import Base


class Feedback(Base):
    __tablename__ = "feedback"

    __table_args__ = (
        UniqueConstraint(
            "workout_exercise_id",
            name="unique_feedback_per_exercise_session"
        ),
        CheckConstraint(
            """
            target_muscle_stimulus BETWEEN 1 AND 5
            AND form_confidence BETWEEN 1 AND 5
            AND difficulty BETWEEN 1 AND 5
            AND effectiveness BETWEEN 1 AND 5
            """,
            name="valid_feedback_ratings"
        ),
    )

    id: Mapped[int] = mapped_column(
        Integer,
        primary_key=True
    )

    workout_exercise_id: Mapped[int] = mapped_column(
        ForeignKey("workout_exercises.id"),
        nullable=False
    )

    target_muscle_stimulus: Mapped[int] = mapped_column(
        Integer,
        nullable=False
    )

    form_confidence: Mapped[int] = mapped_column(
        Integer,
        nullable=False
    )

    difficulty: Mapped[int] = mapped_column(
        Integer,
        nullable=False
    )

    effectiveness: Mapped[int] = mapped_column(
        Integer,
        nullable=False
    )

    discomfort: Mapped[bool] = mapped_column(
        Boolean,
        default=False,
        nullable=False
    )

    comments: Mapped[str | None] = mapped_column(
        Text,
        nullable=True
    )
