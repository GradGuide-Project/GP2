
from pathlib import Path

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import text
from sqlalchemy.orm import Session

from .auth import get_current_user
from .database import get_db
from .models import User
from backend.ml import hybrid_model as ml


router = APIRouter(
    prefix="/analysis/hybrid",
    tags=["Hybrid ML Analysis"]
)


def get_owned_resume(resume_id: int, user_id: int, db: Session):
    resume = db.execute(
        text("""
            SELECT resume_id, cv_file_path
            FROM resumes
            WHERE resume_id = :rid
              AND user_id = :uid
        """),
        {"rid": resume_id, "uid": user_id}
    ).first()

    if not resume:
        raise HTTPException(
            status_code=404,
            detail="Resume not found"
        )

    return resume


@router.post("/resume/{resume_id}")
def analyze_resume_hybrid(
    resume_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    # 1. Verify resume ownership
    resume = get_owned_resume(
        resume_id,
        current_user.user_id,
        db
    )

    # 2. Verify PDF exists
    pdf_path = Path(resume.cv_file_path)

    if not pdf_path.is_file():
        raise HTTPException(
            status_code=404,
            detail="CV file not found"
        )

    # 3. Run Hybrid ML analysis
    try:
        result = ml.analyze_cv(pdf_path.read_bytes())
    except Exception:
        raise HTTPException(
            status_code=500,
            detail="CV analysis failed"
        )

    # 4. Prepare result
    analysis_result = {
        "resume_id": resume_id,
        "career": result["career"],
        "career_source": result["career_source"],
        "weighted_agreement": result["vote_agreement"],
        "similar_profiles": result["similar_profiles"],
        "existing_skills": result["existing_skills"],
        "all_extracted_skills": result["all_extracted_skills"],
        "missing_skills": result["missing_skills"],
        "recommended_certifications": result["recommended_certifications"]
    }

    # 5. Save result in PostgreSQL
    try:
        import json

        saved = db.execute(
            text("""
                INSERT INTO hybrid_analysis_results
                    (resume_id, result_data)
                VALUES
                    (:resume_id, CAST(:result_data AS JSONB))
                RETURNING id
            """),
            {
                "resume_id": resume_id,
                "result_data": json.dumps(analysis_result)
            }
        ).scalar_one()

        db.commit()

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Failed to save analysis results"
        )

    return {
        "analysis_id": saved,
        **analysis_result
    }


@router.get("/resume/{resume_id}")
def get_hybrid_analysis(
    resume_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    # 1. Verify resume ownership
    get_owned_resume(
        resume_id,
        current_user.user_id,
        db
    )

    # 2. Retrieve latest saved analysis
    saved = db.execute(
        text("""
            SELECT id, result_data, created_at
            FROM hybrid_analysis_results
            WHERE resume_id = :resume_id
            ORDER BY created_at DESC, id DESC
            LIMIT 1
        """),
        {"resume_id": resume_id}
    ).mappings().first()

    if not saved:
        raise HTTPException(
            status_code=404,
            detail="No saved analysis found"
        )

    return {
        "analysis_id": saved["id"],
        "created_at": saved["created_at"],
        **saved["result_data"]
    }


@router.post("/resume/{resume_id}/recommendations")
def generate_hybrid_recommendations(
    resume_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    # 1. Verify resume ownership
    get_owned_resume(resume_id, current_user.user_id, db)

    # 2. Retrieve the latest saved Hybrid ML analysis
    saved = db.execute(
        text("""
            SELECT id, result_data, gemini_recommendations
            FROM hybrid_analysis_results
            WHERE resume_id = :resume_id
            ORDER BY created_at DESC, id DESC
            LIMIT 1
        """),
        {"resume_id": resume_id}
    ).mappings().first()

    if not saved:
        raise HTTPException(
            status_code=404,
            detail="No saved analysis found"
        )

    # 3. Reuse saved Gemini recommendations
    if saved["gemini_recommendations"] is not None:
        recommendations = saved["gemini_recommendations"]

    else:
        # 4. Generate Gemini recommendations once
        from .gemini_recommendations import generate_recommendations

        try:
            recommendations = generate_recommendations(
                saved["result_data"]
            )
        except Exception:
            raise HTTPException(
                status_code=503,
                detail="AI recommendations are temporarily unavailable"
            )

        # 5. Save recommendations for this analysis
        try:
            import json

            db.execute(
                text("""
                    UPDATE hybrid_analysis_results
                    SET gemini_recommendations =
                        CAST(:recommendations AS JSONB)
                    WHERE id = :analysis_id
                      AND gemini_recommendations IS NULL
                """),
                {
                    "analysis_id": saved["id"],
                    "recommendations": json.dumps(recommendations)
                }
            )

            db.commit()

            # Read the persisted result
            recommendations = db.execute(
                text("""
                    SELECT gemini_recommendations
                    FROM hybrid_analysis_results
                    WHERE id = :analysis_id
                """),
                {"analysis_id": saved["id"]}
            ).scalar_one()

        except Exception:
            db.rollback()
            raise HTTPException(
                status_code=500,
                detail="Failed to save AI recommendations"
            )

    return {
        "analysis_id": saved["id"],
        "resume_id": resume_id,
        "career": saved["result_data"]["career"],
        "recommendations": recommendations
    }
