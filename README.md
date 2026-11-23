# GradGuide

An Intelligent Career Path and Skill Recommendation System for Graduates.

GradGuide analyzes graduate CVs, identifies suitable career paths using Hybrid Machine Learning and SBERT, detects missing skills, and generates personalized recommendations using Google Gemini.

## Technology Stack

- Backend: Python, FastAPI, SQLAlchemy
- Frontend: React, Vite
- Database: PostgreSQL
- Machine Learning: SBERT, scikit-learn
- Generative AI: Google Gemini

## 1. Prerequisites

Install Python, Node.js, and PostgreSQL.

## 2. Backend Setup

From the project root, create and activate a virtual environment:

    python -m venv .venv
    .\.venv\Scripts\Activate.ps1

Install Python dependencies:

    pip install -r requirements.txt

## 3. Database Setup

Create a PostgreSQL database for GradGuide.

Execute the SQL files in this order:

1. gradguide_schema.sql
2. backend/migrations/20261123_create_hybrid_analysis_results.sql

The migration creates the hybrid analysis results table and supports caching Gemini recommendations.

## 4. Environment Configuration

Copy the example configuration:

    Copy-Item .env.example .env

Update .env with your PostgreSQL connection details, Gemini API key, and authentication secret.

Never commit your actual .env file or API keys.

## 5. Run the Backend

From the project root:

    python -m uvicorn backend.app.main:app --reload --port 8000

Backend URL:

    http://127.0.0.1:8000

API documentation:

    http://127.0.0.1:8000/docs

## 6. Run the Frontend

Open another terminal:

    cd Frontend
    npm install
    npm run dev

Open:

    http://localhost:5173

The frontend connects to http://127.0.0.1:8000 by default.

## 7. Main Features

- User authentication
- PDF CV upload and extraction
- Hybrid ML career path analysis
- SBERT-based professional profile matching
- Skill gap analysis
- Personalized Gemini recommendations
- PostgreSQL storage of analysis results
- Cached Gemini recommendations

## Notes

- Each developer must configure their own local PostgreSQL database and environment variables.
- The first ML initialization may require downloading pretrained models.
- Do not commit credentials, local uploads, or virtual environment files.
