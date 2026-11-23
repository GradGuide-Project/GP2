
# ============================================================
# GRADGUIDE | FASTAPI MAIN APPLICATION
# ============================================================

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .auth import router as auth_router
from .analysis import router as analysis_router
from .hybrid_analysis import router as hybrid_analysis_router
from .cv import router as cv_router


app = FastAPI(
    title="GradGuide API",
    description=(
        "Backend API for GradGuide Career Path "
        "and Skill Recommendation System"
    ),
    version="1.0.0"
)


# ============================================================
# CORS CONFIGURATION
# ============================================================

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type"],
)


# ============================================================
# REGISTER API ROUTERS
# ============================================================

# Authentication and user management
app.include_router(auth_router)

# Existing career analysis
app.include_router(analysis_router)

# Hybrid ML analysis
app.include_router(hybrid_analysis_router)

# CV upload and PDF extraction
app.include_router(cv_router)


# ============================================================
# HEALTH CHECK
# ============================================================

@app.get("/")
def root():
    return {
        "message": "GradGuide API is running",
        "status": "success"
    }
