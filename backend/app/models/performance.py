
from sqlalchemy import (
    Integer,
    ForeignKey,
    Numeric,
    UniqueConstraint,
    CheckConstraint
)
from sqlalchemy.orm import Mapped, mapped_column

from app.database.base import Base


class Performance(Base):
    __tablename__ = "performances"

    __table_args__ = (
        UniqueConstraint(
            "workout_exercise_id",
            "set_number",
            name="unique_exercise_set"
        ),
        CheckConstraint(
            "set_number > 0 AND reps > 0",
            name="valid_set_and_reps"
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

    set_number: Mapped[int] = mapped_column(
        Integer,
        nullable=False
    )

    weight: Mapped[float | None] = mapped_column(
        Numeric(6, 2),
        nullable=True
    )

    reps: Mapped[int] = mapped_column(
        Integer,
        nullable=False
    )
#Rate of Perceived Exertion -> optional field to record 
#RPE measures how hard a set felt on a scale of approximately 1–10.
    rpe: Mapped[float | None] = mapped_column(
        Numeric(3, 1),
        nullable=True
    )
#Reps in Reserve -> optional field to record 
#RIR measures how many additional repetitions you believe you could have completed before reaching failure.
    rir: Mapped[int | None] = mapped_column(
        Integer,
        nullable=True
    )
