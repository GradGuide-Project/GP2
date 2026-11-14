# GradGuide Public Dataset Loader
# This module prepares public professional profiles for the ML engine.
# The private dataset is intentionally excluded from production inference.

import ast
import re
from pathlib import Path

import numpy as np
import pandas as pd

from . import config


# Resolve the dataset path relative to this file.
DATA_DIR = Path(__file__).resolve().parent / "data"
PUBLIC_DATASET_PATH = DATA_DIR / config.PUBLIC_FILE


def clean_string(value):
    """Convert a value into a clean string."""
    if pd.isna(value):
        return ""

    return re.sub(r"\s+", " ", str(value)).strip()


def map_career(value):
    """Map source career labels to the project's four career groups."""
    text = clean_string(value).lower()

    if not text or text in {"nan", "not provided", "none", "n/a"}:
        return None

    if any(x in text for x in ["network", "cyber", "security", "soc analyst"]):
        return "Network & Cybersecurity"

    if any(x in text for x in ["web", "frontend", "front-end", "ui/ux", "ux designer"]):
        return "Web Design & Development"

    if any(x in text for x in [
        "data science", "data scientist", "data analyst",
        "machine learning", "artificial intelligence", " ai "
    ]):
        return "Data Science & AI"

    if any(x in text for x in [
        "java developer", "software", "programmer",
        "backend", "back-end", "application developer"
    ]):
        return "Software Development"

    if "python developer" in text:
        return "Software Development"

    return None


def build_full_text(frame):
    """Build a text representation from the available CV fields."""
    columns = []

    # Use the first available raw resume text column.
    for column in config.TEXT_CANDIDATES:
        if column in frame.columns:
            columns.append(column)
            break

    # Include structured profile fields as in the original notebook.
    structured_columns = [
        "Major",
        "Skills",
        "Programming_Languages",
        "Frameworks_Libraries",
        "Databases",
        "Cloud_DevOps",
        "Data_AI_Tools",
        "OS_Version_Control",
        "Security_Networking",
        "Work_Experience",
        "Projects",
        "Education_Level",
        "Experience_Level",
        "Languages"
    ]

    cert_column = (
        config.CANONICAL_CERT_COL
        if config.CANONICAL_CERT_COL in frame.columns
        else config.CERT_COL
    )

    if cert_column in frame.columns:
        structured_columns.append(cert_column)

    columns.extend(
        column for column in structured_columns
        if column in frame.columns and column not in columns
    )

    if not columns:
        raise ValueError("No resume text or structured CV columns were found.")

    return (
        frame[columns]
        .fillna("")
        .astype(str)
        .agg(" . ".join, axis=1)
        .tolist()
    )


def normalize_item(value):
    """Normalize common skill and certification aliases."""
    value = clean_string(value).lower().strip(" \t\r\n\"'[]{}()")

    aliases = {
        "powerbi": "power bi",
        "scikit learn": "scikit-learn",
        "sklearn": "scikit-learn",
        "nodejs": "node.js",
        "js": "javascript",
        "k8s": "kubernetes"
    }

    return aliases.get(value, value)


def split_items(value):
    """Parse list-like fields and remove missing-value and noise tokens."""
    if value is None or (isinstance(value, float) and np.isnan(value)):
        return []

    raw = str(value).strip()

    if not raw:
        return []

    parsed_values = None

    # Parse Python-style lists when the dataset stores them as strings.
    if raw.startswith(("[", "(", "{")):
        try:
            parsed = ast.literal_eval(raw)

            if isinstance(parsed, (list, tuple, set)):
                parsed_values = list(parsed)

        except (ValueError, SyntaxError):
            parsed_values = None

    # Otherwise, split values using the original notebook delimiters.
    parts = (
        parsed_values
        if parsed_values is not None
        else re.split(r"[,;|\n•]+", raw)
    )

    noise = {
        "", "-", "—", "nan", "none", "null", "n/a", "na",
        "not provided", "not specified", "not available",
        "no skills", "no skill", "no certification",
        "no certifications", "no certificates", "nil", "unknown"
    }

    cleaned = []

    for part in parts:
        item = normalize_item(part)
        item = re.sub(r"\s+", " ", item).strip(" .,:;|\t\r\n")

        if item in noise or len(item) > 100:
            continue

        # Reject sentence-like fragments stored in item fields.
        if len(item.split()) > 12:
            continue

        if re.search(
            r"\b(experience|responsibilities|worked on|proficient in|years of)\b",
            item
        ):
            continue

        if item and item not in cleaned:
            cleaned.append(item)

    return cleaned


def row_items(frame, row_index, columns):
    """Collect unique items from selected columns in one profile."""
    items = []

    for column in columns:
        if column in frame.columns:
            items.extend(split_items(frame.iloc[row_index][column]))

    return list(dict.fromkeys(items))


def load_public_dataset():
    """Load and prepare the public profiles used by the recommendation engine."""
    if not PUBLIC_DATASET_PATH.exists():
        raise FileNotFoundError(
            f"Public dataset not found: {PUBLIC_DATASET_PATH}"
        )

    # Load the first worksheet, matching the original notebook.
    public_df = pd.read_excel(PUBLIC_DATASET_PATH, sheet_name=0).copy()

    # Prefer normalized career labels when available.
    career_column = next(
        (
            column for column in ["Normalized_Career", "Target_Career", "label"]
            if column in public_df.columns
        ),
        None
    )

    if career_column is None:
        raise ValueError(
            "Public dataset needs Normalized_Career or Target_Career."
        )

    # Prefer canonical certification names when available.
    cert_column = (
        config.CANONICAL_CERT_COL
        if config.CANONICAL_CERT_COL in public_df.columns
        else config.CERT_COL
    )

    if cert_column not in public_df.columns:
        raise ValueError("Public dataset does not contain a certification column.")

    # Prepare career labels and full profile text.
    public_df["career_group"] = public_df[career_column].apply(map_career)
    public_df["text"] = build_full_text(public_df)

    # Keep only profiles belonging to the supported career groups.
    public_df = public_df[
        public_df["career_group"].isin(config.CAREERS)
    ].reset_index(drop=True)

    if public_df.empty:
        raise ValueError(
            "No public career labels matched the four supported career groups."
        )

    # Keep only classes with enough examples for the original five-fold setup.
    career_counts = public_df["career_group"].value_counts()
    eligible_classes = career_counts[career_counts >= 5].index.tolist()

    public_df = public_df[
        public_df["career_group"].isin(eligible_classes)
    ].reset_index(drop=True)

    if len(eligible_classes) < 2:
        raise ValueError(
            "At least two career groups with five or more public examples are required."
        )

    # Preserve the original career order while excluding ineligible groups.
    careers = [
        career for career in config.CAREERS
        if career in eligible_classes
    ]

    career_to_id = {
        career: index for index, career in enumerate(careers)
    }

    # Create integer labels used by the weak-supervision engine.
    public_df["label"] = (
        public_df["career_group"]
        .map(career_to_id)
        .astype(int)
    )

    # Extract profile skills and certifications.
    public_skill_sets = [
        set(row_items(public_df, index, config.SKILL_COLS))
        for index in range(len(public_df))
    ]

    public_cert_sets = [
        set(row_items(public_df, index, [cert_column]))
        for index in range(len(public_df))
    ]

    # Count public profiles per career.
    public_career_counts = (
        public_df["label"]
        .value_counts()
        .to_dict()
    )

    # Count the occurrence of each skill within each career.
    public_skill_counts_by_career = {}

    for career in careers:
        career_id = career_to_id[career]
        skill_counts = {}

        for index, skill_set in enumerate(public_skill_sets):
            if int(public_df.iloc[index]["label"]) != career_id:
                continue

            for skill in skill_set:
                skill_counts[skill] = skill_counts.get(skill, 0) + 1

        public_skill_counts_by_career[career] = skill_counts

    return {
        "public_df": public_df,
        "careers": careers,
        "career_to_id": career_to_id,
        "n_classes": len(careers),
        "cert_column": cert_column,
        "skill_sets": public_skill_sets,
        "cert_sets": public_cert_sets,
        "career_counts": public_career_counts,
        "skill_counts_by_career": public_skill_counts_by_career
    }
