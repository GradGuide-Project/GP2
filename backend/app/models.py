
from sqlalchemy import (
    Column,
    Integer,
    String,
    DateTime,
    ForeignKey,
    Text
)
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func

from .database import Base


class User(Base):
    __tablename__ = "users"

    user_id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    full_name = Column(
        String(100),
        nullable=False
    )

    email = Column(
        String(255),
        unique=True,
        nullable=False,
        index=True
    )

    password_hash = Column(
        String(255),
        nullable=False
    )

    major = Column(
        String(100),
        nullable=True
    )

    created_at = Column(
        DateTime,
        server_default=func.now()
    )

    resumes = relationship(
        "Resume",
        back_populates="owner"
    )


class Resume(Base):
    __tablename__ = "resumes"

    resume_id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    user_id = Column(
        Integer,
        ForeignKey("users.user_id"),
        nullable=False
    )

    file_name = Column(
        String(255),
        nullable=False
    )

    cv_file_path = Column(
        String(500),
        nullable=False
    )

    raw_text = Column(
        Text,
        nullable=True
    )

    uploaded_at = Column(
        DateTime,
        server_default=func.now()
    )

    owner = relationship(
        "User",
        back_populates="resumes"
    )
