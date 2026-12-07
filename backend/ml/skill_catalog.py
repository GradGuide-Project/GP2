"""Additional skill vocabulary for GradGuide CV extraction.

This module does not change career classification or skill-gap scoring.
"""

import re


TECHNICAL_SKILL_ALIASES = {
    "fastapi": ["fastapi", "fast api"],
    "google adk": ["google adk", "agent development kit"],
    "ai agents": ["ai agents", "ai agent", "agentic ai"],
    "large language models": [
        "large language models",
        "large language model",
        "llms",
        "llm",
    ],
    "sbert": ["sbert", "sentence-bert", "sentence transformers"],
    "cosine similarity": ["cosine similarity"],
    "postgresql": ["postgresql", "postgres"],
    "docker compose": ["docker compose", "docker-compose"],
    "github": ["github"],
    "git": ["git"],
    "python": ["python"],
    "react": ["react", "react.js", "reactjs"],
    "tailwind css": ["tailwind css", "tailwindcss"],
    "typescript": ["typescript"],
    "javascript": ["javascript", "java script"],
    "node.js": ["node.js", "nodejs", "node js", "node"],
    "rest api": [
        "rest api",
        "restful api",
        "rest apis",
        "restful apis",
    ],
    "c#": ["c#", "c sharp"],
    "c++": ["c++", "cplusplus"],
    "unity": ["unity"],
    "machine learning": ["machine learning"],
    "deep learning": ["deep learning"],
    "scikit-learn": ["scikit-learn", "scikit learn", "sklearn"],
    "tensorflow": ["tensorflow"],
    "pytorch": ["pytorch"],
    "pandas": ["pandas"],
    "numpy": ["numpy"],
    "power bi": ["power bi", "powerbi"],
    "tableau": ["tableau"],
}


SOFT_SKILL_ALIASES = {
    "problem solving": ["problem solving", "problem-solving"],
    "communication": [
        "communication skills",
        "effective communication",
    ],
    "teamwork": ["teamwork", "team collaboration"],
    "critical thinking": ["critical thinking"],
    "analytical thinking": ["analytical thinking"],
    "adaptability": ["adaptability", "adaptable"],
    "time management": ["time management"],
    "leadership": ["leadership skills", "team leadership"],
    "creativity": ["creativity", "creative thinking"],
    "attention to detail": ["attention to detail"],
    "organizational skills": ["organizational skills"],
    "conflict resolution": ["conflict resolution"],
}


def is_skill_context_valid(text, match_start):
    """Basic context filtering for negated and future skills."""

    text = str(text)

    sentence_start = max(
        text.rfind(".", 0, match_start),
        text.rfind("\n", 0, match_start),
        text.rfind(";", 0, match_start),
    )

    context = text[sentence_start + 1:match_start].lower()

    # A contrast may introduce a new, independent skill claim.
    contrast_matches = list(
        re.finditer(r"\b(?:but|however)\b", context)
    )

    if contrast_matches:
        context = context[contrast_matches[-1].end():]

    context = re.sub(r"\s+", " ", context).strip()

    blocked_patterns = [
        r"\bno experience with\b",
        r"\bno knowledge of\b",
        r"\bnot familiar with\b",
        r"\bnever used\b",
        r"\bplanning to learn\b",
        r"\bplan to learn\b",
        r"\bwant to learn\b",
        r"\bintend to learn\b",
        r"\bcurrently learning\b",
        r"\binterested in learning\b",
        r"\black(?:ing)?\b",
        r"\bdo not know\b",
        r"\bdon't know\b",
    ]

    return not any(
        re.search(pattern, context)
        for pattern in blocked_patterns
    )


def extract_all_skills(cv_text, public_skill_sets=None):
    """Extract technical and soft skills mentioned in a CV."""

    text = str(cv_text or "")

    technical_aliases = dict(TECHNICAL_SKILL_ALIASES)

    # Add skills from the professional profiles dataset.
    if public_skill_sets is not None:
        for profile_skills in public_skill_sets:
            for skill in profile_skills:
                name = str(skill).strip().lower()

                if not name or name in {"api", "r", "spring"}:
                    continue

                technical_aliases.setdefault(name, [name])

    def find_skills(catalog):
        found = set()

        for skill, aliases in catalog.items():
            for alias in aliases:
                pattern = (
                    r"(?<!\w)"
                    + re.escape(alias)
                    + r"(?!\w)"
                )

                matches = re.finditer(
                    pattern,
                    text,
                    flags=re.IGNORECASE,
                )

                for match in matches:

                    # Avoid interpreting non-programming nodes as Node.js.
                    if skill == "node.js" and alias == "node":
                        before = text[
                            max(0, match.start() - 40):match.start()
                        ]
                        after = text[
                            match.end():match.end() + 40
                        ]

                        if re.search(
                            r"\b(?:network|sensor|cluster|graph|tree|compute|worker|master)\s+$",
                            before,
                            flags=re.IGNORECASE,
                        ):
                            continue

                        if re.match(
                            r"\s+(?:in the network|in a network|in the graph)\b",
                            after,
                            flags=re.IGNORECASE,
                        ):
                            continue

                    if is_skill_context_valid(text, match.start()):
                        found.add(skill)
                        break

                if skill in found:
                    break

        return sorted(found)

    return {
        "technical_skills": find_skills(technical_aliases),
        "soft_skills": find_skills(SOFT_SKILL_ALIASES),
    }