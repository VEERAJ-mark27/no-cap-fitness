
from sqlalchemy import Integer, String
from sqlalchemy.orm import Mapped, mapped_column

from app.database.base import Base


class Exercise(Base):
    __tablename__ = "exercises"

    id: Mapped[int] = mapped_column(
        Integer,
        primary_key=True,
        index=True
    )

    name: Mapped[str] = mapped_column(
        String(100),
        unique=True,
        nullable=False
    )

    equipment: Mapped[str] = mapped_column(
        String(50),
        nullable=False
    )

    movement_pattern: Mapped[str] = mapped_column(
        String(50),
        nullable=False
    )

    difficulty: Mapped[str] = mapped_column(
        String(30),
        nullable=False
    )
