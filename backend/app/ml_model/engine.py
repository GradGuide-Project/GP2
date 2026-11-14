# GradGuide live inference engine.
# Uses precomputed public artifacts and analyzes one CV at a time.

from functools import lru_cache
from pathlib import Path

import joblib
import numpy as np
import pandas as pd
from sentence_transformers import SentenceTransformer

from . import config
from .data_loader import build_full_text, row_items


ARTIFACT_PATH = Path(__file__).resolve().parent / "public_artifacts.joblib"

SKILL_CONF_THRESHOLD = 0.40
CERT_CONF_THRESHOLD = 0.40
MAX_SKILLS_OUTPUT = 15
MAX_CERTS_OUTPUT = 8


def chunk_words(text, size=180, max_chunks=3):
    """Create representative chunks using the original notebook settings."""
    words = str(text).split()

    if not words:
        return [""]

    chunks = [
        " ".join(words[index:index + size])
        for index in range(0, len(words), size)
    ]

    if len(chunks) <= max_chunks:
        return chunks

    selected = np.linspace(0, len(chunks) - 1, max_chunks, dtype=int)
    return [chunks[index] for index in sorted(set(selected))]


class GradGuideEngine:
    """Load the public model artifacts and perform live CV inference."""

    def __init__(self):
        if not ARTIFACT_PATH.exists():
            raise FileNotFoundError(
                f"Model artifacts not found: {ARTIFACT_PATH}. "
                "Run prepare_artifacts.py first."
            )

        self.artifacts = joblib.load(ARTIFACT_PATH)

        self.public_df = self.artifacts["public_df"]
        self.y_public = self.artifacts["y_public"]
        self.public_embeddings = self.artifacts["full_embeddings"]
        self.public_centers = self.artifacts["public_centers"]

        self.careers = self.artifacts["careers"]
        self.career_to_id = self.artifacts["career_to_id"]
        self.n_classes = self.artifacts["n_classes"]

        self.skill_sets = self.artifacts["skill_sets"]
        self.cert_sets = self.artifacts["cert_sets"]
        self.career_counts = self.artifacts["career_counts"]
        self.skill_counts_by_career = self.artifacts[
            "skill_counts_by_career"
        ]

        self.career_lf_weights = self.artifacts["career_lf_weights"]
        self.cert_column = self.artifacts["cert_column"]

        self.top_k = self.artifacts["top_k_profiles"]
        self.sbert_margin = self.artifacts["sbert_margin"]
        self.abstain = self.artifacts["abstain"]

        self.model = SentenceTransformer(
            self.artifacts["model_name"]
        )
        self.model.max_seq_length = self.artifacts["max_seq_length"]

        self.career_patterns = self._build_career_patterns()

    def _build_career_patterns(self):
        """Compile career keyword patterns for the supported classes."""
        import re

        patterns = {}

        for career, keywords in config.CAREER_KEYWORDS.items():
            if career not in self.career_to_id:
                continue

            alternatives = "|".join(
                r"(?<![a-z0-9])"
                + re.escape(keyword.lower())
                + r"(?![a-z0-9])"
                for keyword in keywords
            )

            patterns[self.career_to_id[career]] = re.compile(alternatives)

        return patterns

    def _encode_cv(self, text):
        """Encode one CV using the same chunking and mean-pooling method."""
        chunks = chunk_words(text)

        embeddings = self.model.encode(
            chunks,
            batch_size=64,
            normalize_embeddings=True,
            show_progress_bar=False,
            convert_to_numpy=True
        )

        pooled = embeddings.mean(axis=0)
        norm = np.linalg.norm(pooled)

        if norm > 0:
            pooled = pooled / norm

        return pooled.astype(np.float32)

    def _career_keyword_vote(self, text, min_hits):
        """Apply a single keyword-based career labeling function."""
        counts = np.array([
            len(self.career_patterns[class_id].findall(str(text).lower()))
            for class_id in range(self.n_classes)
        ])

        order = np.argsort(-counts)

        if counts[order[0]] >= min_hits and (
            self.n_classes == 1 or counts[order[0]] > counts[order[1]]
        ):
            return int(order[0])

        return self.abstain

    def _sbert_career_vote(self, embedding):
        """Apply the SBERT career-centroid labeling function."""
        similarities = embedding @ self.public_centers.T
        order = np.argsort(-similarities)

        if self.n_classes == 1:
            return int(order[0])

        margin = similarities[order[0]] - similarities[order[1]]

        if margin >= self.sbert_margin:
            return int(order[0])

        return self.abstain

    def _apply_career_lfs(self, views, embedding):
        """Apply the six labeling functions in the notebook's order."""
        specifications = [
            ("skills", 2),
            ("certs", 1),
            ("projects", 2),
            ("exp", 2),
            ("title", 1)
        ]

        votes = [
            self._career_keyword_vote(views[name], min_hits)
            for name, min_hits in specifications
        ]

        votes.append(self._sbert_career_vote(embedding))

        return np.asarray(votes, dtype=int)

    def _aggregate_career_votes(self, votes):
        """Aggregate votes using public-data reliability weights."""
        scores = np.zeros(self.n_classes, dtype=float)

        for column, vote in enumerate(votes):
            if vote != self.abstain:
                scores[vote] += self.career_lf_weights[column]

        total = scores.sum()

        if total <= 0:
            return self.abstain, 0.0

        prediction = int(scores.argmax())
        confidence = float(scores.max() / total)

        return prediction, confidence

    def _build_profile_frame(self, raw_text, parsed_fields=None):
        """
        Build a one-row profile using extracted CV text and parsed sections.

        parsed_fields may contain Skills, Programming_Languages,
        Frameworks_Libraries, Databases, Projects, Work_Experience,
        Major, and other dataset-compatible columns.
        """
        parsed_fields = parsed_fields or {}

        frame = pd.DataFrame(
            [{column: "" for column in self.public_df.columns}]
        )

        # Keep the complete extracted resume text.
        raw_column = next(
            (
                column for column in config.TEXT_CANDIDATES
                if column in frame.columns
            ),
            None
        )

        if raw_column is not None:
            frame.at[0, raw_column] = raw_text

        # Populate structured sections when a CV parser provides them.
        for column, value in parsed_fields.items():
            if column in frame.columns:
                if isinstance(value, (list, tuple, set)):
                    value = ", ".join(str(item) for item in value)
                frame.at[0, column] = (
                    value if value is not None else ""
                )

        # Ensure the canonical certification field is available.
        if self.cert_column not in frame.columns:
            frame[self.cert_column] = ""

        frame["text"] = build_full_text(frame)

        return frame

    def _build_text_views(self, frame):
        """Create the five text views used by career labeling functions."""
        def joined(columns):
            available = [
                column for column in columns
                if column in frame.columns
            ]

            if not available:
                return ""

            return (
                frame[available]
                .fillna("")
                .astype(str)
                .agg(" ".join, axis=1)
                .iloc[0]
                .lower()
            )

        title = ""

        for line in str(frame.iloc[0]["text"]).splitlines():
            if line.strip():
                title = line.strip().lower()[:120]
                break

        return {
            "skills": joined(config.SKILL_COLS),
            "certs": joined([self.cert_column]),
            "projects": joined(["Projects"]),
            "exp": joined(["Work_Experience", "Major"]),
            "title": title
        }

    def _recommend_missing_skills(
        self,
        user_skills,
        career_name,
        profile_indices,
        similarities
    ):
        """Apply the notebook's weighted skill recommendation rules."""
        neighbor_sets = [
            self.skill_sets[index]
            for index in profile_indices
        ]

        career_reference = set(
            config.CAREER_SKILL_REFERENCE.get(career_name, [])
        )

        career_id = self.career_to_id[career_name]
        career_count = max(
            1,
            int(self.career_counts.get(career_id, 0))
        )

        public_skill_counts = self.skill_counts_by_career.get(
            career_name, {}
        )

        # Extend the original reference using public career evidence.
        public_candidates = {
            skill
            for skill, count in public_skill_counts.items()
            if (
                count >= 3
                and (count / career_count) >= 0.08
                and sum(
                    skill in profile_skills
                    for profile_skills in neighbor_sets
                ) >= 2
            )
        }

        candidates = career_reference | public_candidates
        candidates -= user_skills

        if len(similarities) == 0 or not candidates:
            return []

        sim_weights = np.maximum(
            np.asarray(similarities, dtype=float), 0
        )

        if sim_weights.sum() == 0:
            sim_weights = np.ones_like(sim_weights)

        sim_weights /= sim_weights.sum()

        reference = career_reference
        total_weight = sum(config.SKILL_LF_WEIGHTS.values())
        recommendations = []

        career_id = self.career_to_id[career_name]
        career_count = max(
            1,
            int(self.career_counts.get(career_id, 0))
        )

        for skill in candidates:
            if skill in {
                "not provided", "not specified", "none",
                "nan", "n/a", "unknown"
            }:
                continue

            if len(skill) > 60 or len(skill.split()) > 7:
                continue

            support = np.array([
                skill in profile_skills
                for profile_skills in neighbor_sets
            ], dtype=float)

            support_count = int(support.sum())
            weighted_support = float(np.dot(support, sim_weights))

            global_count = self.skill_counts_by_career.get(
                career_name, {}
            ).get(skill, 0)

            prevalence = global_count / career_count

            votes = {
                "similar_profile_support": support_count >= 1,
                "similarity_weighted_support": weighted_support >= 0.12,
                "career_reference": skill in reference,
                "public_prevalence": (
                    prevalence >= 0.08 and global_count >= 3
                )
            }

            score = sum(
                config.SKILL_LF_WEIGHTS[key]
                for key, active in votes.items()
                if active
            )

            confidence = score / total_weight

            has_profile_evidence = (
                support_count >= 1
                or weighted_support >= 0.12
                or (prevalence >= 0.08 and global_count >= 3)
            )

            if (
                confidence >= SKILL_CONF_THRESHOLD
                and has_profile_evidence
            ):
                recommendations.append({
                    "item": skill,
                    "confidence": float(confidence),
                    "profile_support": support_count,
                    "weighted_support": weighted_support,
                    "public_prevalence": float(prevalence),
                    "recommendation_basis": (
                        "Public career catalog + similar-profile evidence"
                        if skill not in career_reference
                        else (
                            "Career reference + similar-profile evidence"
                            if support_count >= 2 or weighted_support >= 0.25
                            else "Career prevalence + reference evidence"
                        )
                    ),
                    "lf_votes": ", ".join(
                        key for key, active in votes.items() if active
                    )
                })

        recommendations.sort(
            key=lambda item: (
                item["confidence"],
                item["weighted_support"],
                item["profile_support"]
            ),
            reverse=True
        )

        return recommendations[:MAX_SKILLS_OUTPUT]

    def _recommend_certifications(
        self,
        user_certifications,
        career_name,
        profile_indices,
        similarities,
        missing_skills
    ):
        """Apply the notebook's five weighted certification signals."""
        neighbor_sets = [
            self.cert_sets[index]
            for index in profile_indices
        ]

        reference = set(
            config.CAREER_CERT_REFERENCE.get(career_name, [])
        )

        candidates = reference - user_certifications

        if len(similarities) == 0 or not candidates:
            return []

        sim_weights = np.maximum(
            np.asarray(similarities, dtype=float), 0
        )

        if sim_weights.sum() <= 0:
            sim_weights = np.ones_like(sim_weights)

        sim_weights /= sim_weights.sum()

        missing_set = set(missing_skills)

        career_id = self.career_to_id[career_name]

        career_indices = np.where(
            self.y_public == career_id
        )[0]

        career_denominator = max(1, len(career_indices))
        recommendations = []

        for cert in candidates:
            related_skills = set(
                config.CERT_SKILL_MAP.get(cert, [])
            )

            related_missing = related_skills & missing_set

            support = np.array([
                cert in profile_certifications
                for profile_certifications in neighbor_sets
            ], dtype=float)

            support_count = int(support.sum())
            weighted_support = float(np.dot(support, sim_weights))

            career_cert_count = sum(
                cert in self.cert_sets[index]
                for index in career_indices
            )

            career_prevalence = (
                career_cert_count / career_denominator
            )

            catalog_skill_coverage = (
                1.0 if related_skills else 0.0
            )

            signals = {
                "missing_skill_relevance": min(
                    1.0, len(related_missing) / 2.0
                ),
                "similar_profile_support": min(
                    1.0, support_count / 3.0
                ),
                "similarity_weighted_support": min(
                    1.0, weighted_support / 0.30
                ),
                "career_prevalence": min(
                    1.0, career_prevalence / 0.20
                ),
                "catalog_skill_coverage": catalog_skill_coverage
            }

            score = sum(
                config.CERT_LF_WEIGHTS[key] * value
                for key, value in signals.items()
            )

            has_evidence = (
                bool(related_missing)
                or (
                    support_count >= 1
                    and career_cert_count >= 1
                )
            )

            if score >= CERT_CONF_THRESHOLD and has_evidence:
                recommendations.append({
                    "item": cert,
                    "confidence": float(score),
                    "profile_support": support_count,
                    "weighted_support": float(weighted_support),
                    "career_prevalence": float(career_prevalence),
                    "related_missing_skills": ", ".join(
                        sorted(related_missing)
                    ),
                    "recommendation_basis": (
                        "Addresses identified skill gaps"
                        if related_missing
                        else "Supported by similar profiles and career prevalence"
                    ),
                    "lf_votes": ", ".join(
                        key for key, value in signals.items() if value > 0
                    )
                })

        recommendations.sort(
            key=lambda item: (
                item["confidence"],
                item["weighted_support"],
                item["profile_support"],
                item["career_prevalence"]
            ),
            reverse=True
        )

        return recommendations[:MAX_CERTS_OUTPUT]

    def analyze(self, raw_text, parsed_fields=None):
        """Analyze one CV and return the three GradGuide model outputs."""
        if not raw_text or not str(raw_text).strip():
            raise ValueError("The uploaded CV contains no readable text.")

        frame = self._build_profile_frame(
            str(raw_text),
            parsed_fields
        )

        cv_text = frame.iloc[0]["text"]

        if not str(cv_text).strip():
            raise ValueError("The CV could not be converted into model text.")

        embedding = self._encode_cv(cv_text)

        views = self._build_text_views(frame)

        votes = self._apply_career_lfs(
            views,
            embedding
        )

        career_id, career_confidence = (
            self._aggregate_career_votes(votes)
        )

        # Retrieve profiles from the predicted career, or all careers on abstention.
        if career_id == self.abstain:
            candidate_pool = np.arange(len(self.public_df))
        else:
            candidate_pool = np.where(
                self.y_public == career_id
            )[0]

            if len(candidate_pool) == 0:
                candidate_pool = np.arange(len(self.public_df))

        similarities = self.public_embeddings[candidate_pool] @ embedding

        top_local = np.argsort(-similarities)[:self.top_k]
        profile_indices = candidate_pool[top_local]

        top_similarities = (
            self.public_embeddings[profile_indices] @ embedding
        )

        nearest_index = int(profile_indices[0])

        if career_id == self.abstain:
            career_name = str(
                self.public_df.iloc[nearest_index]["career_group"]
            )
            career_confidence = 0.0
        else:
            career_name = self.careers[int(career_id)]

        user_skills = set()

        for column in config.SKILL_COLS:
            if column in frame.columns:
                user_skills.update(
                    row_items(frame, 0, [column])
                )

        user_certifications = set(
            row_items(frame, 0, [self.cert_column])
        )

        skill_records = self._recommend_missing_skills(
            user_skills,
            career_name,
            profile_indices,
            top_similarities
        )

        missing_skill_names = [
            item["item"] for item in skill_records
        ]

        certification_records = self._recommend_certifications(
            user_certifications,
            career_name,
            profile_indices,
            top_similarities,
            missing_skill_names
        )

        # Return JSON-friendly values for the FastAPI endpoint.
        return {
            "suitable_job": {
                "career": career_name,
                "career_evidence_score": float(career_confidence),
                "cosine_similarity": float(top_similarities[0]),
                "closest_public_profile_index": nearest_index,
                "similar_profiles_count": int(len(profile_indices))
            },
            "skills_to_develop": skill_records,
            "certifications_to_earn": certification_records,
            "model_info": {
                "model_name": self.artifacts["model_name"],
                "top_k_profiles": self.top_k,
                "career_labeling_votes": [
                    int(vote) for vote in votes
                ],
                "career_labeling_functions": [
                    "LF_skills",
                    "LF_certs",
                    "LF_projects",
                    "LF_exp",
                    "LF_title",
                    "LF_sbert"
                ]
            }
        }


@lru_cache(maxsize=1)
def get_engine():
    """Load one shared engine instance per backend process."""
    return GradGuideEngine()



