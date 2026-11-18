import ast
import types
from io import BytesIO
from pypdf import PdfReader
from pathlib import Path
import pandas as pd
import re
import joblib
import numpy as np
from sentence_transformers import SentenceTransformer

# Paths
ARTIFACTS_DIR = Path(__file__).resolve().parent / "artifacts"

# Load saved model data
model_data = joblib.load(ARTIFACTS_DIR / "model_data.joblib")
model_config = joblib.load(ARTIFACTS_DIR / "model_config.joblib")

career_patterns = joblib.load(
    ARTIFACTS_DIR / "career_patterns.joblib"
)

# Load professional profile embeddings
full_pub = np.load(
    ARTIFACTS_DIR / "public_embeddings.npy"
)

# Load original SBERT model
sbert_model = SentenceTransformer(
    "sentence-transformers/all-mpnet-base-v2"
)

# Model data
public_df = model_data["public_df"]
saudi_df = model_data["saudi_df"]
public_centers = model_data["public_centers"]
career_lf_weights = model_data["career_lf_weights"]

# Model configuration
globals().update(model_config)
model_settings = joblib.load(
    ARTIFACTS_DIR / "gradguide_settings.joblib"
)

globals().update(model_settings)
print("GradGuide model loaded successfully!")
print("Professional profiles:", len(public_df))
print("Embeddings shape:", full_pub.shape)


# ------------------------------------------------------------
# SBERT Text Processing
# ------------------------------------------------------------

def chunk_words(text, size=180, max_chunks=3):
    words = str(text).split()
    if not words:
        return [""]

    all_chunks = [
        " ".join(words[i:i + size])
        for i in range(0, len(words), size)
    ]

    if len(all_chunks) <= max_chunks:
        return all_chunks

    pick = np.linspace(
        0, len(all_chunks) - 1, max_chunks, dtype=int
    )

    return [all_chunks[i] for i in sorted(set(pick))]


def encode(texts):
    return sbert_model.encode(
        texts,
        convert_to_numpy=True,
        normalize_embeddings=True
    )


def encode_chunked(texts, size=180, max_chunks=3):
    chunks, owners = [], []

    for idx, text in enumerate(texts):
        for chunk in chunk_words(
            text, size=size, max_chunks=max_chunks
        ):
            chunks.append(chunk)
            owners.append(idx)

    embeddings = encode(chunks)

    pooled = np.zeros(
        (len(texts), embeddings.shape[1]),
        dtype=np.float32
    )

    counts_local = np.zeros(
        len(texts), dtype=np.float32
    )

    np.add.at(pooled, owners, embeddings)
    np.add.at(counts_local, owners, 1)

    pooled /= np.maximum(counts_local[:, None], 1)

    norms = np.linalg.norm(
        pooled, axis=1, keepdims=True
    )

    return pooled / np.maximum(norms, 1e-12)


# ------------------------------------------------------------
# SBERT Career Classification
# ------------------------------------------------------------

def sbert_career_votes(embeddings, centers, margin):
    similarities = embeddings @ centers.T
    order = np.argsort(-similarities, axis=1)
    rows = np.arange(len(embeddings))

    if N_CLASSES == 1:
        return order[:, 0]

    margins = (
        similarities[rows, order[:, 0]]
        - similarities[rows, order[:, 1]]
    )

    return np.where(
        margins >= margin,
        order[:, 0],
        ABSTAIN
    )

# ------------------------------------------------------------
# Hybrid Model - Weighted Vote Aggregation
# ------------------------------------------------------------

def aggregate_votes(label_matrix, weights):
    scores = np.zeros((len(label_matrix), N_CLASSES))

    for col in range(label_matrix.shape[1]):
        mask = label_matrix[:, col] != ABSTAIN
        rows = np.where(mask)[0]

        scores[rows, label_matrix[mask, col]] += weights[col]

    totals = scores.sum(axis=1)
    covered = totals > 0

    predictions = np.full(
        len(label_matrix), ABSTAIN, dtype=int
    )

    predictions[covered] = scores[covered].argmax(axis=1)

    confidence = np.zeros(len(label_matrix))

    confidence[covered] = (
        scores[covered].max(axis=1) / totals[covered]
    )

    return predictions, confidence


# ------------------------------------------------------------
# Hybrid Model - Apply Labeling Functions
# ------------------------------------------------------------

def apply_career_lfs(views, sbert_votes):
    columns = [
        career_keyword_votes(views[view_name], min_hits)
        for _, view_name, min_hits in LF_SPECS
    ]

    columns.append(sbert_votes)

    return np.stack(columns, axis=1)


# ------------------------------------------------------------
# Hybrid Model - Keyword Classification
# ------------------------------------------------------------

def career_keyword_votes(texts, min_hits):
    votes = np.full(len(texts), ABSTAIN, dtype=int)

    for idx, text in enumerate(texts):
        counts_local = np.array([
            len(career_patterns[cid].findall(str(text).lower()))
            for cid in range(N_CLASSES)
        ])

        order = np.argsort(-counts_local)

        if counts_local[order[0]] >= min_hits and (
            N_CLASSES == 1
            or counts_local[order[0]] > counts_local[order[1]]
        ):
            votes[idx] = order[0]

    return votes


# ------------------------------------------------------------
# Hybrid Model - Text Column Preparation
# ------------------------------------------------------------

def join_cols(frame, columns):
    available = [c for c in columns if c in frame.columns]

    if not available:
        return [""] * len(frame)

    return (
        frame[available]
        .fillna("")
        .astype(str)
        .agg(" ".join, axis=1)
        .str.lower()
        .tolist()
    )

def first_line(text, max_len=120):
    for line in str(text).splitlines():
        if line.strip():
            return line.strip().lower()[:max_len]
    return ""

def clean_string(value):
    if pd.isna(value):
        return ""
    return re.sub(r"\s+", " ", str(value)).strip()


from . import gradguide_helpers

for name, obj in list(vars(gradguide_helpers).items()):
    if name.startswith("__"):
        continue

    if callable(obj) and getattr(obj, "__module__", None) == gradguide_helpers.__name__:
        globals()[name] = obj
        obj.__globals__.update(globals())


from . import gradguide_functions

for name, obj in list(vars(gradguide_functions).items()):
    if name.startswith("__"):
        continue

    if callable(obj):
        globals()[name] = obj
        obj.__globals__.update(globals())