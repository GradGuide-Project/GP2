from io import BytesIO

from fastapi import FastAPI, File, HTTPException, UploadFile
from pypdf import PdfReader

from app.ml_model.engine import get_engine
from app.ml_model.cv_parser import extract_cv_fields


app = FastAPI(
    title="GradGuide ML Testing API",
    description="Local API for testing the GradGuide machine learning model",
    version="1.0.0",
)


@app.get("/")
def root():
    return {"message": "GradGuide ML API is running"}


@app.post("/analyze-cv")
async def analyze_cv(file: UploadFile = File(...)):
    # Validate the uploaded PDF.
    if not file.filename or not file.filename.lower().endswith(".pdf"):
        raise HTTPException(
            status_code=400,
            detail="Only PDF files are allowed.",
        )

    # Read the PDF without saving it to disk.
    file_bytes = await file.read()

    if not file_bytes:
        raise HTTPException(
            status_code=400,
            detail="The uploaded file is empty.",
        )

    try:
        reader = PdfReader(BytesIO(file_bytes))
        extracted_pages = []

        for page in reader.pages:
            page_text = page.extract_text()
            if page_text:
                extracted_pages.append(page_text)

        extracted_text = "\n".join(extracted_pages).strip()

    except Exception as error:
        raise HTTPException(
            status_code=400,
            detail=f"Could not read the PDF: {str(error)}",
        )

    if not extracted_text:
        raise HTTPException(
            status_code=400,
            detail="No readable text was found in the PDF.",
        )

    try:
        # Prepare structured CV fields and run the actual ML model.
        engine = get_engine()
        parsed_fields = extract_cv_fields(extracted_text, engine)
        result = engine.analyze(extracted_text, parsed_fields)

        return {
            "message": "CV analyzed successfully",
            "file_name": file.filename,
            "analysis": result,
        }

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"ML analysis failed: {str(error)}",
        )

    finally:
        await file.close()
