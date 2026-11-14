# Import SQLAlchemy tools for defining database columns and relationships.
from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Text
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func

# Import the shared Base class used to define database models.
from .database import Base


# Represents registered users in the GradGuide system.
class User(Base):
    __tablename__ = "users"

    # Unique identifier for each user.
    user_id = Column(Integer, primary_key=True, index=True)

    # Stores the user's full name.
    full_name = Column(String(100), nullable=False)

    # Stores the user's email address and prevents duplicate emails.
    email = Column(String(255), unique=True, nullable=False, index=True)

    # Stores the hashed password, never the plain-text password.
    password_hash = Column(String(255), nullable=False)

    # Stores the user's university major, if provided.
    major = Column(String(100), nullable=True)

    # Automatically records when the user account was created.
    created_at = Column(DateTime, server_default=func.now())

    # Defines the relationship between a user and their uploaded resumes.
    resumes = relationship("Resume", back_populates="owner")


# Represents CV files uploaded by users.
class Resume(Base):
    __tablename__ = "resumes"

    # Unique identifier for each uploaded resume.
    resume_id = Column(Integer, primary_key=True, index=True)

    # Links the resume to the user who uploaded it.
    user_id = Column(Integer, ForeignKey("users.user_id"), nullable=False)

    # Stores the original name of the uploaded PDF file.
    file_name = Column(String(255), nullable=False)

    # Stores the file system path where the PDF is saved.
    cv_file_path = Column(String(500), nullable=False)

    # Stores the text extracted from the PDF for ML model analysis.
    raw_text = Column(Text, nullable=True)

    # Automatically records when the resume was uploaded.
    uploaded_at = Column(DateTime, server_default=func.now())

    # Defines the relationship back to the user who owns this resume.
    owner = relationship("User", back_populates="resumes")
