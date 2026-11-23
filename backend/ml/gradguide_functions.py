
from backend.ml.skill_catalog import extract_all_skills

from .gradguide_helpers import (
    clone_model_function,
    split_items,
    filter_existing_skills,
    detect_existing_skills,
    extract_cv_text,
)


def row_items(frame, row_index, columns):
    items = []
    for col in columns:
        if col in frame.columns:
            items.extend(split_items(frame.iloc[row_index][col]))
    return list(dict.fromkeys(items))


def text_views(frame):
    return {
        "skills": join_cols(frame, SKILL_COLS),
        "certs": join_cols(frame, [CERT_COL]),
        "projects": join_cols(frame, ["Projects"]),
        "exp": join_cols(frame, ["Work_Experience", "Major"]),
        "title": [first_line(t) for t in frame["text"]]
    }


def recommend_missing_skills(private_index, career_name, profile_indices, similarities):
    user_skills = set(row_items(saudi_df, private_index, SKILL_COLS))
    neighbor_sets = [PUBLIC_SKILL_SETS[i] for i in profile_indices]

    # Normalize equivalent skill names.
    skill_aliases = {
        "firewalls": "firewall",
    }

    def canonical(skill):
        skill = str(skill).lower().strip()
        return skill_aliases.get(skill, skill)

    reference = {
        canonical(skill)
        for skill in CAREER_SKILL_REFERENCE.get(career_name, [])
    }

    user_skills = {canonical(skill) for skill in user_skills}
    neighbor_sets = [
        {canonical(skill) for skill in skills}
        for skills in neighbor_sets
    ]

    career_counts = {}
    for skill, count in PUBLIC_SKILL_COUNTS_BY_CAREER.get(
        career_name, {}
    ).items():
        normalized = canonical(skill)
        career_counts[normalized] = career_counts.get(normalized, 0) + count

    cid = CAREER_TO_ID[career_name]
    career_count = max(1, int(PUBLIC_CAREER_COUNTS.get(cid, 0)))

    neighbor_candidates = (
        set().union(*neighbor_sets) if neighbor_sets else set()
    )

    # Include reference skills and evidence-backed profile skills.
    candidates = reference | {
        skill
        for skill in neighbor_candidates
        if career_counts.get(skill, 0) >= 3
        and career_counts.get(skill, 0) / career_count >= 0.08
    }

    candidates -= user_skills

    if len(similarities) == 0 or not candidates:
        return []

    sim_weights = np.maximum(
        np.asarray(similarities, dtype=float), 0
    )

    if sim_weights.sum() <= 0:
        sim_weights = np.ones_like(sim_weights)

    sim_weights /= sim_weights.sum()

    total_weight = sum(SKILL_LF_WEIGHTS.values())
    recommendations = []

    for skill in candidates:
        if skill in {
            "not provided", "not specified", "none",
            "nan", "n/a", "unknown"
        }:
            continue

        if len(skill) > 60 or len(skill.split()) > 7:
            continue

        support = np.array(
            [skill in skills for skills in neighbor_sets],
            dtype=float
        )

        support_count = int(support.sum())
        weighted_support = float(np.dot(support, sim_weights))

        global_count = career_counts.get(skill, 0)
        prevalence = global_count / career_count

        votes = {
            "similar_profile_support": support_count >= 1,
            "similarity_weighted_support": weighted_support >= 0.12,
            "career_reference": skill in reference,
            "public_prevalence": (
                prevalence >= 0.08 and global_count >= 3
            ),
        }

        score = sum(
            SKILL_LF_WEIGHTS[key]
            for key, active in votes.items()
            if active
        )

        confidence = score / total_weight

        has_profile_evidence = (
            support_count >= 1
            or weighted_support >= 0.12
            or (prevalence >= 0.08 and global_count >= 3)
        )

        # Stronger evidence required for non-reference skills.
        eligible = (
            skill in reference
              or (
        prevalence >= 0.20
        and support_count >= 2
        and weighted_support >= 0.15
    )
        )

        if (
            confidence >= SKILL_CONF_THRESHOLD
            and has_profile_evidence
            and eligible
        ):
            recommendations.append({
                "item": skill,
                "confidence": float(confidence),
                "profile_support": support_count,
                "weighted_support": weighted_support,
                "public_prevalence": float(prevalence),
                "recommendation_basis": (
                    "Career reference + similar-profile evidence"
                    if skill in reference
                    else "Strong career prevalence + similar-profile evidence"
                ),
                "lf_votes": ", ".join(
                    key for key, active in votes.items() if active
                ),
            })

        recommendations.sort(
    key=lambda item: (
        item["item"] in reference,
        item["confidence"],
        item["weighted_support"],
        item["profile_support"],
        item["item"],
    ),
    reverse=True,
)

    return recommendations[:MAX_SKILLS_OUTPUT]


def recommend_certifications(
    private_index,
    career_name,
    profile_indices,
    similarities,
    missing_skills
):
    """Rank eligible certifications using five weighted evidence signals."""

    user_certs = set(row_items(saudi_df, private_index, [CERT_COL]))
    neighbor_sets = [PUBLIC_CERT_SETS[i] for i in profile_indices]
    reference = set(CAREER_CERT_REFERENCE.get(career_name, []))
    candidates = reference - user_certs

    if len(similarities) == 0 or not candidates:
        return []

    sim_weights = np.maximum(np.asarray(similarities, dtype=float), 0)

    if sim_weights.sum() <= 0:
        sim_weights = np.ones_like(sim_weights)

    sim_weights /= sim_weights.sum()

    missing_set = set(missing_skills)
    career_indices = np.where(y_pub == CAREER_TO_ID[career_name])[0]
    career_denominator = max(1, len(career_indices))
    recommendations = []

    for cert in candidates:
        related_skills = set(CERT_SKILL_MAP.get(cert, []))
        related_missing = related_skills & missing_set

        support = np.array(
            [cert in profile_certs for profile_certs in neighbor_sets],
            dtype=float
        )

        support_count = int(support.sum())
        weighted_support = float(np.dot(support, sim_weights))
        career_cert_count = sum(
            cert in PUBLIC_CERT_SETS[i] for i in career_indices
        )
        career_prevalence = career_cert_count / career_denominator
        catalog_skill_coverage = 1.0 if related_skills else 0.0

        signals = {
            "missing_skill_relevance": min(1.0, len(related_missing) / 2.0),
            "similar_profile_support": min(1.0, support_count / 3.0),
            "similarity_weighted_support": min(1.0, weighted_support / 0.30),
            "career_prevalence": min(1.0, career_prevalence / 0.20),
            "catalog_skill_coverage": catalog_skill_coverage
        }

        score = sum(CERT_LF_WEIGHTS[k] * v for k, v in signals.items())

        has_evidence = (
            bool(related_missing)
            or (support_count >= 1 and career_cert_count >= 1)
        )

        if score >= CERT_CONF_THRESHOLD and has_evidence:
            recommendations.append({
                "item": cert,
                "confidence": float(score),
                "profile_support": support_count,
                "weighted_support": weighted_support,
                "career_prevalence": float(career_prevalence),
                "related_missing_skills": ", ".join(sorted(related_missing)),
                "recommendation_basis": (
                    "Addresses identified skill gaps"
                    if related_missing
                    else "Supported by similar profiles and career prevalence"
                ),
                "lf_votes": ", ".join(
                    k for k, v in signals.items() if v > 0
                )
            })

    recommendations.sort(
        key=lambda x: (
            x["confidence"],
            x["weighted_support"],
            x["profile_support"],
            x["career_prevalence"]
        ),
        reverse=True
    )

    return recommendations[:MAX_CERTS_OUTPUT]


def extract_cv_sections(text):
    headings = {
        alias.upper(): section
        for section, aliases in SECTION_ALIASES.items()
        for alias in aliases
    }

    for heading in OTHER_HEADINGS:
        headings[heading.upper()] = None

    sections = {
        section: []
        for section in SECTION_ALIASES
    }

    current = None

    for line in text.splitlines():
        cleaned = re.sub(r"\s+", " ", line).strip().rstrip(":")

        if not cleaned:
            continue

        heading = cleaned.upper()

        if heading in headings:
            current = headings[heading]
            continue

        if current is not None:
            sections[current].append(cleaned)

    return {
        name: "\n".join(lines)
        for name, lines in sections.items()
    }


def prepare_cv_data(text, sections):
    data = {
        "text": text,
        "Skills": sections.get("Skills", ""),
        "Certifications": sections.get("Certifications", ""),
        "Projects": sections.get("Projects", ""),
        "Work_Experience": sections.get("Work_Experience", ""),
        "Major": ""
    }

    data[CERT_COL] = sections.get("Certifications", "")

    for columns in FEATURE_SECTIONS.values():
        for column in columns:
            data.setdefault(column, "")

    for column in SKILL_COLS:
        data.setdefault(column, "")

    return pd.DataFrame([data])


def generate_recommendations(
    frame,
    career,
    profile_indices,
    profile_similarities,
    cv_text
):
    skills_fn = clone_model_function(
        recommend_missing_skills,
        frame
    )

    certs_fn = clone_model_function(
        recommend_certifications,
        frame
    )

    # Original weighted skill recommendation logic
    raw_skills = skills_fn(
        0,
        career,
        profile_indices,
        profile_similarities
    )

    # Exclude skills already mentioned in CV
    missing_skills, excluded_skills = filter_existing_skills(
        raw_skills,
        cv_text
    )

    remaining_names = [
        item["item"]
        for item in missing_skills
    ]

    original_names = [
        item["item"]
        for item in raw_skills
    ]

    # Personalized certifications based on remaining gaps
    personalized_certs = certs_fn(
        0,
        career,
        profile_indices,
        profile_similarities,
        remaining_names
    )

    # Original certification results before skill filtering
    original_certs = certs_fn(
        0,
        career,
        profile_indices,
        profile_similarities,
        original_names
    )

    personalized_names = {
        item["item"]
        for item in personalized_certs
    }

    other_candidates = [
        item
        for item in original_certs
        if item["item"] not in personalized_names
    ]

    return {
        "missing_skills": missing_skills,
        "recommended_certifications": personalized_certs,
        "other_certification_candidates": other_candidates,
        "excluded_existing_skills": excluded_skills
    }


def analyze_cv(pdf_bytes, top_k=None):
    if top_k is None:
        top_k = DEFAULT_TOP_K

    if (
        not isinstance(top_k, int)
        or isinstance(top_k, bool)
        or top_k < 1
    ):
        raise ValueError("top_k must be a positive integer.")

    # 1. Extract PDF
    cv_text = extract_cv_text(pdf_bytes)

    # 2. Extract CV sections
    sections = extract_cv_sections(cv_text)

    # 3. Prepare model input
    frame = prepare_cv_data(cv_text, sections)

    # 4. Generate SBERT embedding
    embedding = encode_chunked(
        frame["text"].tolist()
    )

    # 5. SBERT career vote
    sbert_votes = sbert_career_votes(
        embedding,
        public_centers,
        SBERT_MARGIN
    )

    # 6. Run original labeling functions
    views = text_views(frame)
    label_matrix = apply_career_lfs(
        views,
        sbert_votes
    )

    # 7. Original weighted aggregation
    predictions, confidence = aggregate_votes(
        label_matrix,
        career_lf_weights
    )

    predicted_id = int(predictions[0])

    # 8. Calculate SBERT similarity
    similarities = (
        embedding @ full_pub.T
    )[0]

    # 9. Determine career candidate pool
    if predicted_id == ABSTAIN:
        candidate_pool = np.arange(len(public_df))
        career_source = "nearest_profile_fallback"
        vote_agreement = 0.0
    else:
        candidate_pool = np.where(y_pub == predicted_id)[0]
        career_source = "hybrid_classification"
        vote_agreement = float(confidence[0])

    if len(candidate_pool) == 0:
        raise ValueError("No reference profiles available.")

    # 10. Find most similar profiles
    ranked = candidate_pool[
        np.argsort(-similarities[candidate_pool])
    ]

    profile_indices = ranked[:top_k]
    profile_similarities = similarities[profile_indices]

    # 11. Determine career name
    if predicted_id == ABSTAIN:
        nearest_idx = int(profile_indices[0])
        career_id = int(y_pub[nearest_idx])
    else:
        career_id = predicted_id

    career = next(
        name
        for name, idx in CAREER_TO_ID.items()
        if idx == career_id
    )

    # 12. Detect career-relevant skills
    existing_skills = detect_existing_skills(
        cv_text,
        career
    )

    # Extract all technical and soft skills independently
    all_extracted_skills = extract_all_skills(
        cv_text,
        PUBLIC_SKILL_SETS
    )

    # 13. Generate skills and certifications
    recommendations = generate_recommendations(
        frame,
        career,
        profile_indices,
        profile_similarities,
        cv_text
    )

    # 14. Format similar profiles
    similar_profiles = [
        {
            "profile_index": int(idx),
            "similarity": float(score)
        }
        for idx, score in zip(
            profile_indices,
            profile_similarities
        )
    ]

    # 15. Final structured output
    return {
        "status": "success",

        # Output 1: Suitable Job
        "career": career,
        "career_source": career_source,
        "vote_agreement": vote_agreement,
        "lf_votes": label_matrix[0].tolist(),

        # SBERT evidence
        "similar_profiles": similar_profiles,

        # Output 2: Skills to Develop
        "existing_skills": existing_skills,
        "all_extracted_skills": all_extracted_skills,
        "missing_skills": recommendations["missing_skills"],
        "excluded_existing_skills": recommendations[
            "excluded_existing_skills"
        ],

        # Output 3: Certifications to Earn
        "recommended_certifications": recommendations[
            "recommended_certifications"
        ],
        "other_certification_candidates": recommendations[
            "other_certification_candidates"
        ],

        # Extraction diagnostics
        "extraction_summary": {
            name: bool(content.strip())
            for name, content in sections.items()
        }
    }
