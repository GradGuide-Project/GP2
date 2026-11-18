
# GRADGUIDE | CV UPLOAD SERVICE 
# - Authenticated PDF upload
# - File size and page validation
# - Secure unique filenames
# - Text extraction using pypdf
# - Database storage
# - Ready for Hybrid Model integration
# ============================================================

import os
import uuid
from io import BytesIO
from pathlib import Path

from fastapi import (
    APIRouter,
    Depends,
    File,
    HTTPException,
    UploadFile,
    status,
)
from pypdf import PdfReader
from sqlalchemy.orm import Session

from .auth import get_current_user
from .database import get_db
from .models import Resume, User


router = APIRouter(
    prefix="/cv",
    tags=["CV Management"]
)

UPLOAD_DIR = Path(
    os.getenv("CV_UPLOAD_DIR", "uploads")
)

MAX_FILE_SIZE = 10 * 1024 * 1024
MAX_PAGES = 20

UPLOAD_DIR.mkdir(
    parents=True,
    exist_ok=True
)


# ============================================================
# 1. PDF VALIDATION AND TEXT EXTRACTION
# ============================================================

def validate_and_extract_pdf(pdf_bytes: bytes) -> str:

    if not pdf_bytes:
        raise HTTPException(
            status_code=400,
            detail="The uploaded PDF is empty."
        )

    if len(pdf_bytes) > MAX_FILE_SIZE:
        raise HTTPException(
            status_code=413,
            detail="PDF must not exceed 10 MB."
        )

    if not pdf_bytes.startswith(b"%PDF-"):
        raise HTTPException(
            status_code=400,
            detail="Invalid PDF file."
        )

    try:
        reader = PdfReader(
            BytesIO(pdf_bytes),
            strict=False
        )

        if reader.is_encrypted:
            raise HTTPException(
                status_code=400,
                detail="Encrypted PDFs are not supported."
            )

        if len(reader.pages) == 0:
            raise HTTPException(
                status_code=400,
                detail="PDF contains no pages."
            )

        if len(reader.pages) > MAX_PAGES:
            raise HTTPException(
                status_code=400,
                detail="PDF must not exceed 20 pages."
            )

        extracted_text = "\n".join(
            page.extract_text() or ""
            for page in reader.pages
        ).strip()

        if not extracted_text:
            raise HTTPException(
                status_code=422,
                detail=(
                    "No readable text found. "
                    "Scanned PDFs may require OCR."
                )
            )

        return extracted_text

    except HTTPException:
        raise

    except Exception:
        raise HTTPException(
            status_code=400,
            detail="Unable to read the PDF file."
        )


# ============================================================
# 2. CV UPLOAD ENDPOINT
# ============================================================

@router.post(
    "/upload",
    status_code=status.HTTP_201_CREATED
)
def upload_cv(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):

    original_filename = (
        file.filename or ""
    ).strip()

    if not original_filename.lower().endswith(".pdf"):
        raise HTTPException(
            status_code=400,
            detail="Only PDF files are allowed."
        )

    if (
        file.content_type
        and file.content_type
        not in (
            "application/pdf",
            "application/octet-stream"
        )
    ):
        raise HTTPException(
            status_code=400,
            detail="Unsupported file content type."
        )

    # Read at most 10 MB + 1 byte
    try:
        pdf_bytes = file.file.read(
            MAX_FILE_SIZE + 1
        )
    finally:
        file.file.close()

    if len(pdf_bytes) > MAX_FILE_SIZE:
        raise HTTPException(
            status_code=413,
            detail="PDF must not exceed 10 MB."
        )

    # Validate and extract before saving
    extracted_text = validate_and_extract_pdf(
        pdf_bytes
    )

    # Generate a unique server-side filename
    stored_filename = (
        f"{current_user.user_id}_"
        f"{uuid.uuid4().hex}.pdf"
    )

    file_path = UPLOAD_DIR / stored_filename

    # Store file privately on the server
    try:
        with open(file_path, "xb") as buffer:
            buffer.write(pdf_bytes)

    except OSError:
        raise HTTPException(
            status_code=500,
            detail="Unable to store the uploaded CV."
        )

    # Save metadata in the database
    try:
        db_resume = Resume(
            user_id=current_user.user_id,
            file_name=original_filename[:255],
            cv_file_path=str(file_path),
            raw_text=extracted_text,
        )

        db.add(db_resume)
        db.commit()
        db.refresh(db_resume)

    except Exception:
        db.rollback()

        # Remove file if database transaction fails
        try:
            file_path.unlink(missing_ok=True)
        except OSError:
            pass

        raise HTTPException(
            status_code=500,
            detail="Unable to save CV information."
        )

    return {
        "message": "CV uploaded successfully.",
        "resume_id": db_resume.resume_id,
        "file_name": db_resume.file_name,
        "status": "uploaded",
        "ready_for_analysis": True
    }
