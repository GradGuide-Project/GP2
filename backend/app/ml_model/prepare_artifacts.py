# GradGuide public model artifact preparation.
# This script runs offline and prepares reusable public-profile embeddings.

import re
from pathlib import Path

import joblib
import numpy as np
from sentence_transformers import SentenceTransformer
from sklearn.model_selection import StratifiedKFold

from . import config
from .data_loader import load_public_dataset


SEED = 42
N_FOLDS = 5
ABSTAIN = -1
TOP_K_PROFILES = 10
SBERT_MARGIN = 0.02
BATCH_SIZE = 64
MAX_SEQ_LENGTH = 256

OUTPUT_PATH = Path(__file__).resolve().parent / "public_artifacts.joblib"


def chunk_words(text, size=180, max_chunks=3):
    """Split a CV into representative word chunks."""
    words = str(text).split()

    if not words:
        return [""]

    chunks = [
        " ".join(words[index:index + size])
        for index in range(0, len(words), size)
    ]

    if len(chunks) <= max_chunks:
        return chunks

    selected = np.linspace(
        0, len(chunks) - 1, max_chunks, dtype=int
    )

    return [chunks[index] for index in sorted(set(selected))]


def encode_chunked(model, texts):
    """Encode CV chunks and mean-pool them into one normalized vector."""
    chunks = []
    owners = []

    for index, text in enumerate(texts):
        for chunk in chunk_words(text):
            chunks.append(chunk)
            owners.append(index)

    embeddings = model.encode(
        chunks,
        batch_size=BATCH_SIZE,
        normalize_embeddings=True,
        show_progress_bar=True,
        convert_to_numpy=True
    )

    pooled = np.zeros(
        (len(texts), embeddings.shape[1]),
        dtype=np.float32
    )

    counts = np.zeros(len(texts), dtype=np.float32)

    np.add.at(pooled, owners, embeddings)
    np.add.at(counts, owners, 1)

    pooled /= np.maximum(counts[:, None], 1)

    norms = np.linalg.norm(pooled, axis=1, keepdims=True)

    return pooled / np.maximum(norms, 1e-12)


def join_columns(frame, columns):
    """Join available dataframe columns into lowercase text views."""
    available = [
        column for column in columns
        if column in frame.columns
    ]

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


def first_line(text, max_length=120):
    """Extract the first non-empty line from a CV."""
    for line in str(text).splitlines():
        if line.strip():
            return line.strip().lower()[:max_length]

    return ""


def build_text_views(frame, cert_column):
    """Build the same text views used by the original notebook."""
    return {
        "skills": join_columns(frame, config.SKILL_COLS),
        "certs": join_columns(frame, [cert_column]),
        "projects": join_columns(frame, ["Projects"]),
        "exp": join_columns(frame, ["Work_Experience", "Major"]),
        "title": [first_line(text) for text in frame["text"]]
    }


def build_career_patterns(careers, career_to_id):
    """Compile the notebook's career keyword patterns."""
    patterns = {}

    for career, keywords in config.CAREER_KEYWORDS.items():
        if career not in career_to_id:
            continue

        alternatives = "|".join(
            r"(?<![a-z0-9])" + re.escape(keyword.lower()) + r"(?![a-z0-9])"
            for keyword in keywords
        )

        patterns[career_to_id[career]] = re.compile(alternatives)

    return patterns


def career_keyword_votes(texts, min_hits, patterns, n_classes):
    """Apply one keyword-based career labeling function."""
    votes = np.full(len(texts), ABSTAIN, dtype=int)

    for index, text in enumerate(texts):
        counts = np.array([
            len(patterns[class_id].findall(str(text).lower()))
            for class_id in range(n_classes)
        ])

        order = np.argsort(-counts)

        if counts[order[0]] >= min_hits and (
            n_classes == 1 or counts[order[0]] > counts[order[1]]
        ):
            votes[index] = order[0]

    return votes


def career_centroids(embeddings, labels, n_classes):
    """Calculate normalized career centroids."""
    centers = []

    for class_id in range(n_classes):
        selected = embeddings[labels == class_id]

        if len(selected) == 0:
            raise ValueError(
                f"No public examples for career class {class_id}."
            )

        center = selected.mean(axis=0)
        center = center / max(np.linalg.norm(center), 1e-12)
        centers.append(center)

    return np.vstack(centers)


def sbert_career_votes(embeddings, centers, margin):
    """Assign a career only when the top-two centroid margin is sufficient."""
    similarities = embeddings @ centers.T
    order = np.argsort(-similarities, axis=1)
    rows = np.arange(len(embeddings))

    if centers.shape[0] == 1:
        return order[:, 0]

    margins = (
        similarities[rows, order[:, 0]]
        - similarities[rows, order[:, 1]]
    )

    return np.where(margins >= margin, order[:, 0], ABSTAIN)


def public_oof_sbert_votes(embeddings, labels, n_classes):
    """Generate out-of-fold SBERT votes without using each row's own label."""
    votes = np.full(len(labels), ABSTAIN, dtype=int)

    splitter = StratifiedKFold(
        n_splits=N_FOLDS,
        shuffle=True,
        random_state=SEED
    )

    for train_indices, test_indices in splitter.split(embeddings, labels):
        centers = career_centroids(
            embeddings[train_indices],
            labels[train_indices],
            n_classes
        )

        votes[test_indices] = sbert_career_votes(
            embeddings[test_indices],
            centers,
            SBERT_MARGIN
        )

    return votes


def apply_career_lfs(views, sbert_votes, patterns, n_classes):
    """Apply the six career labeling functions in notebook order."""
    specifications = [
        ("skills", 2),
        ("certs", 1),
        ("projects", 2),
        ("exp", 2),
        ("title", 1)
    ]

    columns = [
        career_keyword_votes(
            views[view_name],
            min_hits,
            patterns,
            n_classes
        )
        for view_name, min_hits in specifications
    ]

    columns.append(sbert_votes)

    return np.stack(columns, axis=1)


def estimate_lf_weights(label_matrix, true_labels, n_classes):
    """Estimate smoothed log-odds reliability weights from public labels."""
    weights = []

    for column in range(label_matrix.shape[1]):
        mask = label_matrix[:, column] != ABSTAIN

        if not mask.any():
            weights.append(0.0)
            continue

        accuracy = (
            (label_matrix[mask, column] == true_labels[mask]).sum() + 1
        ) / (mask.sum() + 2)

        weight = max(
            0.0,
            float(np.log(
                accuracy * max(n_classes - 1, 1)
                / max(1 - accuracy, 1e-12)
            ))
        )

        weights.append(weight)

    return np.asarray(weights, dtype=np.float64)


def main():
    print("Loading public dataset...")
    data = load_public_dataset()

    public_df = data["public_df"]
    careers = data["careers"]
    career_to_id = data["career_to_id"]
    labels = public_df["label"].to_numpy(dtype=int)
    n_classes = data["n_classes"]

    print("Public profiles:", len(public_df))
    print("Career groups:", careers)

    print("\nLoading Sentence-BERT...")
    model = SentenceTransformer("all-mpnet-base-v2")
    model.max_seq_length = MAX_SEQ_LENGTH

    print("Model loaded. Preparing public CV embeddings...")
    full_embeddings = encode_chunked(
        model,
        public_df["text"].tolist()
    )

    print("Embedding shape:", full_embeddings.shape)

    print("\nPreparing career labeling functions...")
    patterns = build_career_patterns(careers, career_to_id)

    views = build_text_views(
        public_df,
        data["cert_column"]
    )

    public_sbert_votes = public_oof_sbert_votes(
        full_embeddings,
        labels,
        n_classes
    )

    public_label_matrix = apply_career_lfs(
        views,
        public_sbert_votes,
        patterns,
        n_classes
    )

    lf_weights = estimate_lf_weights(
        public_label_matrix,
        labels,
        n_classes
    )

    public_centers = career_centroids(
        full_embeddings,
        labels,
        n_classes
    )

    # Save all reusable public information for live inference.
    artifacts = {
        "version": 1,
        "model_name": "all-mpnet-base-v2",
        "max_seq_length": MAX_SEQ_LENGTH,
        "top_k_profiles": TOP_K_PROFILES,
        "sbert_margin": SBERT_MARGIN,
        "abstain": ABSTAIN,
        "careers": careers,
        "career_to_id": career_to_id,
        "n_classes": n_classes,
        "cert_column": data["cert_column"],
        "public_df": public_df,
        "y_public": labels,
        "full_embeddings": full_embeddings,
        "public_centers": public_centers,
        "public_label_matrix": public_label_matrix,
        "career_lf_weights": lf_weights,
        "skill_sets": data["skill_sets"],
        "cert_sets": data["cert_sets"],
        "career_counts": data["career_counts"],
        "skill_counts_by_career": data["skill_counts_by_career"]
    }

    joblib.dump(artifacts, OUTPUT_PATH, compress=3)

    covered = np.any(
        public_label_matrix != ABSTAIN,
        axis=1
    )

    print("\nArtifact preparation completed.")
    print("Saved to:", OUTPUT_PATH)
    print("Embedding shape:", full_embeddings.shape)
    print("LF weights:", np.round(lf_weights, 4))
    print("Public LF coverage:", round(float(covered.mean()), 4))


if __name__ == "__main__":
    main()
