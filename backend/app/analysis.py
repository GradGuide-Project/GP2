from urllib.parse import quote
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import text
from sqlalchemy.orm import Session
from .database import get_db

router = APIRouter(prefix="/analysis", tags=["Analysis & Recommendations"])

# مصادر تعلم جاهزة لبعض المهارات، والباقي يروح لبحث Coursera
LEARNING_RESOURCES = {
    "python": ("Python Tutorial", "W3Schools", "https://www.w3schools.com/python/"),
    "sql": ("SQL Tutorial", "W3Schools", "https://www.w3schools.com/sql/"),
    "html": ("HTML Tutorial", "W3Schools", "https://www.w3schools.com/html/"),
    "javascript": ("JavaScript Tutorial", "W3Schools", "https://www.w3schools.com/js/"),
    "git": ("Pro Git Book", "git-scm", "https://git-scm.com/book/en/v2"),
}


# ---------- 1) Matching: نسبة التوافق مع كل وظيفة ----------
def calculate_matches(user_skill_ids, profiles):
    results = []
    for profile_id, profile in profiles.items():
        total_weight = sum(w for _, _, w in profile["skills"])
        matched_weight = sum(w for sid, _, w in profile["skills"] if sid in user_skill_ids)
        score = matched_weight / total_weight if total_weight else 0
        results.append({
            "profile_id": profile_id,
            "target_career": profile["target_career"],
            "similarity_score": round(score, 4),
        })
    results.sort(key=lambda r: r["similarity_score"], reverse=True)
    for i, r in enumerate(results, start=1):
        r["rank"] = i
    return results


# ---------- 2) Skill Gap: المهارات الناقصة مرتبة حسب الأهمية ----------
def find_skill_gap(user_skill_ids, profile):
    missing = [
        {"skill_id": sid, "skill_name": name, "importance_weight": w}
        for sid, name, w in profile["skills"]
        if sid not in user_skill_ids
    ]
    missing.sort(key=lambda s: s["importance_weight"], reverse=True)
    return missing


# ---------- 3) Recommendations: كورس لكل مهارة ناقصة + مشروع ----------
def build_recommendations(missing, career):
    recs = []
    for s in missing[:5]:
        name = s["skill_name"]
        w = s["importance_weight"]
        if name.lower() in LEARNING_RESOURCES:
            title, platform, url = LEARNING_RESOURCES[name.lower()]
        else:
            title = f"Learn {name}"
            platform = "Coursera"
            url = f"https://www.coursera.org/search?query={quote(name)}"
        priority = "High" if w >= 0.8 else "Medium" if w >= 0.5 else "Low"
        recs.append({
            "type": "Course",
            "title": title,
            "provider_platform": platform,
            "description": f"{priority} priority skill for {career}. Learning {name} will raise your match score.",
            "url": url,
        })
    if missing:
        top = " and ".join(s["skill_name"] for s in missing[:2])
        recs.append({
            "type": "Project",
            "title": f"Build a {career} portfolio project using {top}",
            "provider_platform": "GitHub",
            "description": "Apply the new skills in a real project and add it to your CV.",
            "url": None,
        })
    return recs


# ---------- Endpoint: تشغيل التحليل الكامل لسيرة ذاتية ----------
@router.post("/resume/{resume_id}")
def run_analysis(resume_id: int, db: Session = Depends(get_db)):
    resume = db.execute(
        text("SELECT resume_id FROM resumes WHERE resume_id = :rid"), {"rid": resume_id}
    ).first()
    if not resume:
        raise HTTPException(status_code=404, detail="Resume not found")

    user_skill_ids = {
        row.skill_id
        for row in db.execute(
            text("SELECT skill_id FROM resume_skills WHERE resume_id = :rid"), {"rid": resume_id}
        )
    }
    if not user_skill_ids:
        raise HTTPException(status_code=400, detail="No skills found for this resume")

    rows = db.execute(text("""
        SELECT cp.profile_id, cp.target_career, s.skill_id, s.skill_name, ps.importance_weight
        FROM profile_skills ps
        JOIN career_profiles cp ON cp.profile_id = ps.profile_id
        JOIN skills s ON s.skill_id = ps.skill_id
    """)).all()
    if not rows:
        raise HTTPException(status_code=400, detail="No career profiles found")

    profiles = {}
    for r in rows:
        p = profiles.setdefault(r.profile_id, {"target_career": r.target_career, "skills": []})
        p["skills"].append((r.skill_id, r.skill_name, float(r.importance_weight)))

    matches = calculate_matches(user_skill_ids, profiles)
    best = matches[0]
    missing = find_skill_gap(user_skill_ids, profiles[best["profile_id"]])
    recs = build_recommendations(missing, best["target_career"])

    # حفظ النتائج في قاعدة البيانات
    analysis_id = db.execute(
        text("INSERT INTO analysis_results (resume_id) VALUES (:rid) RETURNING analysis_id"),
        {"rid": resume_id},
    ).scalar()

    for m in matches:
        db.execute(
            text("""INSERT INTO match_scores (analysis_id, profile_id, similarity_score, rank)
                    VALUES (:a, :p, :s, :r)"""),
            {"a": analysis_id, "p": m["profile_id"], "s": m["similarity_score"], "r": m["rank"]},
        )

    for s in missing:
        db.execute(
            text("INSERT INTO skill_gaps (analysis_id, missing_skill_id) VALUES (:a, :sid)"),
            {"a": analysis_id, "sid": s["skill_id"]},
        )

    for rec in recs:
        db.execute(
            text("""INSERT INTO recommendations (analysis_id, type, title, provider_platform, description, url)
                    VALUES (:a, :type, :title, :provider_platform, :description, :url)"""),
            {"a": analysis_id, **rec},
        )

    db.commit()
    return get_analysis(analysis_id, db)


# ---------- Endpoint: عرض نتيجة تحليل محفوظ ----------
@router.get("/{analysis_id}")
def get_analysis(analysis_id: int, db: Session = Depends(get_db)):
    a = db.execute(
        text("SELECT analysis_id, resume_id, analysis_date FROM analysis_results WHERE analysis_id = :a"),
        {"a": analysis_id},
    ).first()
    if not a:
        raise HTTPException(status_code=404, detail="Analysis not found")

    matches = db.execute(text("""
        SELECT ms.rank, cp.target_career, ms.similarity_score
        FROM match_scores ms JOIN career_profiles cp ON cp.profile_id = ms.profile_id
        WHERE ms.analysis_id = :a ORDER BY ms.rank
    """), {"a": analysis_id}).all()

    gaps = db.execute(text("""
        SELECT s.skill_name FROM skill_gaps g JOIN skills s ON s.skill_id = g.missing_skill_id
        WHERE g.analysis_id = :a ORDER BY g.gap_id
    """), {"a": analysis_id}).all()

    recs = db.execute(text("""
        SELECT recommendation_id, type, title, provider_platform, description, url
        FROM recommendations WHERE analysis_id = :a ORDER BY recommendation_id
    """), {"a": analysis_id}).all()

    match_list = [
        {
            "rank": m.rank,
            "career": m.target_career,
            "similarity_score": float(m.similarity_score),
            "percentage": round(float(m.similarity_score) * 100, 1),
        }
        for m in matches
    ]

    return {
        "analysis_id": a.analysis_id,
        "resume_id": a.resume_id,
        "analysis_date": a.analysis_date,
        "best_match": match_list[0] if match_list else None,
        "match_scores": match_list,
        "skill_gaps": [g.skill_name for g in gaps],
        "recommendations": [dict(r._mapping) for r in recs],
    }