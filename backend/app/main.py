from fastapi import FastAPI

app = FastAPI(
    title="GradGuide API",
    description="Backend API for GradGuide Career Path and Skill Recommendation System",
    version="1.0.0"
)

@app.get("/")
def root():
    return {"message": "GradGuide API is running"}