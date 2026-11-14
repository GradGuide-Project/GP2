# GradGuide – ML Handover

## 1. What is this project?
GradGuide analyzes uploaded CVs using our actual Weighted Weak Supervision model and returns:
- Suitable Job
- Skills to Develop
- Certifications to Earn

The model uses Sentence-BERT (`all-mpnet-base-v2`), cosine similarity, six career labeling functions, and weighted evidence.

## 2. Important Files

Location: `backend/app/ml_model/`

| File | Purpose |
|---|---|
| `engine.py` | Runs the actual ML inference and generates recommendations. |
| `config.py` | Contains career categories, skill/certification references, and weights. |
| `cv_parser.py` | Extracts structured CV information. |
| `data_loader.py` | Loads and processes dataset information. |
| `prepare_artifacts.py` | Generates reusable model artifacts. |
| `public_artifacts.joblib` | Precomputed public data and embeddings required by the model. |
| `ml_api.py` | Standalone API for PDF upload and ML analysis. |

Original model notebook: `Weak_Supervision_0.ipynb`

## 3. Model Workflow

1. Upload a PDF CV.
2. Extract its text using `pypdf`.
3. Parse CV sections using `cv_parser.py`.
4. Generate Sentence-BERT embeddings.
5. Apply six labeling functions to predict the career.
6. Retrieve the top 10 similar public profiles using cosine similarity.
7. Generate skill and certification recommendations using weighted evidence.
8. Return the three results as JSON.

Career categories:
- Software Development
- Web Design & Development
- Data Science & AI
- Network & Cybersecurity

The public dataset supports live inference. The private Saudi dataset is used for evaluation only.

## 4. Environment Setup (Windows / PowerShell)

Run commands from the project root.

Create the environment:

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1

Install dependencies:

python -m pip install --upgrade pip
pip install -r requirements.txt
pip install sentence-transformers joblib numpy pandas scikit-learn openpyxl pypdf
