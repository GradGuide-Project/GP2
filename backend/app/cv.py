import os
import shutil
from uuid import uuid4

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from sqlalchemy.orm import Session
from pypdf import PdfReader

from app.database import get_db
from app.models import Resume, User
from app.auth import get_current_user
from app.ml_model.engine import get_engine
from app.ml_model.cv_parser import extract_cv_fields


router = APIRouter(prefix="/cv", tags=["CV Management"])

UPLOAD_DIR = "uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)


@router.post("/upload")
def upload_cv(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    # Validate the uploaded file.
    original_filename = os.path.basename(file.filename or "resume.pdf")

    if not original_filename.lower().endswith(".pdf"):
        raise HTTPException(
            status_code=400,
            detail="Only PDF files are allowed."
        )

    # Generate a unique file path to avoid overwriting previous uploads.
    stored_filename = (
        f"{current_user.user_id}_{uuid4().hex}_{original_filename}"
    )
    file_path = os.path.join(UPLOAD_DIR, stored_filename)

    try:
        # Save the uploaded PDF.
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)

        # Extract text from all PDF pages.
        reader = PdfReader(file_path)
        extracted_pages = []

        for page in reader.pages:
            page_text = page.extract_text()
            if page_text:
                extracted_pages.append(page_text)

        extracted_text = "\n".join(extracted_pages).strip()

        if not extracted_text:
            raise HTTPException(
                status_code=400,
                detail="No readable text was found in the PDF."
            )

        # Extract structured CV fields using the public dataset vocabulary.
        engine = get_engine()
        parsed_fields = extract_cv_fields(extracted_text, engine)

        # Run the actual GradGuide ML model.
        analysis_result = engine.analyze(
            extracted_text,
            parsed_fields
        )

        # Save the uploaded resume in the database.
        db_resume = Resume(
            user_id=current_user.user_id,
            file_name=original_filename,
            cv_file_path=file_path,
            raw_text=extracted_text,
        )

        db.add(db_resume)
        db.commit()
        db.refresh(db_resume)

        return {
            "message": "CV uploaded and analyzed successfully",
            "resume_id": db_resume.resume_id,
            "file_name": db_resume.file_name,
            "extracted_text_preview": extracted_text[:300],
            "analysis": analysis_result,
        }

    except HTTPException:
        if os.path.exists(file_path):
            os.remove(file_path)
        raise

    except Exception as error:
        db.rollback()

        if os.path.exists(file_path):
            os.remove(file_path)

        raise HTTPException(
            status_code=500,
            detail=f"CV processing failed: {str(error)}"
        )

    finally:
        file.file.close()
