import re
from collections import defaultdict

from .config import (
    SKILL_COLS,
    TEXT_CANDIDATES,
    CAREER_CERT_REFERENCE,
)
from .data_loader import split_items, clean_string


SECTION_NAMES = {
    "Projects": [
        "projects", "personal projects", "academic projects",
        "technical projects",
    ],
    "Work_Experience": [
        "experience", "work experience", "professional experience",
        "employment history", "work history",
    ],
    "Education": [
        "education", "academic background",
    ],
    "Certifications": [
        "certifications", "certificates", "licenses",
        "professional certifications",
    ],
}

# Normalize common skill spelling variations and aliases.
SKILL_ALIASES = {
    "scikit learn": "scikit-learn",
    "scikitlearn": "scikit-learn",
    "sklearn": "scikit-learn",
    "powerbi": "power bi",
    "pytorch lightning": "pytorch",
    "js": "javascript",
    "nodejs": "node.js",
    "postgres": "postgresql",
    "ms sql": "sql server",
}


def _normalize_text(value):
    """Normalize text for case-insensitive matching."""
    text = re.sub(r"\s+", " ", str(value or "")).strip().lower()
    for alias, canonical in SKILL_ALIASES.items():
        text = re.sub(
            r"(?<![a-z0-9])" + re.escape(alias) + r"(?![a-z0-9])",
            canonical,
            text,
        )
    return text


def _extract_sections(raw_text):
    """Extract text under common CV section headings."""
    lines = raw_text.splitlines()
    sections = defaultdict(list)
    current_section = None

    heading_map = {
        _normalize_text(name): section
        for section, names in SECTION_NAMES.items()
        for name in names
    }

    for line in lines:
        cleaned = line.strip().strip(":").strip()
        normalized = _normalize_text(cleaned)

        if normalized in heading_map:
            current_section = heading_map[normalized]
            continue

        if current_section and cleaned:
            sections[current_section].append(cleaned)

    return {
        key: "\n".join(value).strip()
        for key, value in sections.items()
    }


def _build_vocabulary(public_df, column):
    """Build a vocabulary from the public training dataset."""
    if column not in public_df.columns:
        return []

    terms = set()

    for value in public_df[column].dropna():
        for item in split_items(value):
            cleaned = clean_string(item)
            if cleaned and len(cleaned) > 1:
                terms.add(cleaned)

    return sorted(terms, key=len, reverse=True)


def _find_terms(raw_text, vocabulary):
    """Find known terms while avoiding partial word matches."""
    normalized = _normalize_text(raw_text)
    found = set()

    for term in vocabulary:
        candidate = _normalize_text(term)
        if not candidate:
            continue

        pattern = (
            r"(?<![a-z0-9])"
            + re.escape(candidate)
            + r"(?![a-z0-9])"
        )

        if re.search(pattern, normalized):
            found.add(clean_string(term))

    return sorted(found)


def extract_cv_fields(raw_text, engine):
    """
    Extract structured CV fields using the public dataset vocabulary.
    This parser prepares input features; it does not replace ML inference.
    """
    if not raw_text or not raw_text.strip():
        return {}

    public_df = engine.public_df
    parsed = {}
    sections = _extract_sections(raw_text)

    # Extract skills and technical categories using training vocabulary.
    for column in SKILL_COLS:
        vocabulary = _build_vocabulary(public_df, column)
        parsed[column] = _find_terms(raw_text, vocabulary)

    # Add canonical skill aliases when their equivalent spelling is found.
    all_skill_terms = set()
    for column in SKILL_COLS:
        all_skill_terms.update(parsed.get(column, []))

    normalized_text = _normalize_text(raw_text)
    for alias, canonical in SKILL_ALIASES.items():
        if re.search(
            r"(?<![a-z0-9])" + re.escape(canonical) + r"(?![a-z0-9])",
            normalized_text,
        ):
            all_skill_terms.add(canonical)

    # Add recognized aliases to the most relevant skill category.
    if "scikit-learn" in all_skill_terms:
        parsed.setdefault("Data_AI_Tools", [])
        if "scikit-learn" not in parsed["Data_AI_Tools"]:
            parsed["Data_AI_Tools"].append("scikit-learn")

    # Extract certifications using the model's certification column.
    cert_column = engine.artifacts.get("cert_column", "Certifications")
    cert_vocabulary = _build_vocabulary(public_df, cert_column)

    for career_certs in CAREER_CERT_REFERENCE.values():
        cert_vocabulary.extend(career_certs)

    cert_vocabulary = sorted(set(cert_vocabulary), key=len, reverse=True)
    parsed[cert_column] = _find_terms(raw_text, cert_vocabulary)

    # Preserve project and experience text for the model's labeling functions.
    parsed["Projects"] = sections.get("Projects", "")
    parsed["Work_Experience"] = sections.get("Work_Experience", "")

    # Keep the full extracted text available to the model.
    if TEXT_CANDIDATES:
        parsed[TEXT_CANDIDATES[0]] = raw_text

    return parsed
