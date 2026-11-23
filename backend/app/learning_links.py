
from urllib.parse import quote
import re


# Learning platform search pages and homepages.
PLATFORMS = {
    "udemy": "https://www.udemy.com/courses/search/?q={query}",
    "coursera": "https://www.coursera.org/search?query={query}",
    "microsoft": "https://learn.microsoft.com/en-us/training/browse/?terms={query}",
    "misk": "https://misk.org.sa/",
    "satr": "https://satr.codes/",
}


# Official links for recognized certifications.
#
# IMPORTANT:
# This catalog does NOT control which certifications
# Gemini can recommend.
#
# Gemini selects certifications independently.
# The catalog is used only to attach official links.
#
# Certifications not found here remain visible
# without an automatically generated official link.
CERTIFICATION_CATALOG = [
    {
        "name": "GitHub Foundations",
        "aliases": [
            "github foundations",
            "gh-900",
        ],
        "provider": "GitHub",
        "url": "https://learn.microsoft.com/en-us/credentials/certifications/github-foundations/",
    },
    {
        "name": "AWS Certified Cloud Practitioner",
        "aliases": [
            "aws certified cloud practitioner",
            "aws cloud practitioner",
            "clf-c02",
        ],
        "provider": "AWS",
        "url": "https://aws.amazon.com/certification/certified-cloud-practitioner/",
    },
    {
        "name": "AWS Certified Solutions Architect - Associate",
        "aliases": [
            "aws certified solutions architect associate",
            "aws solutions architect associate",
            "saa-c03",
        ],
        "provider": "AWS",
        "url": "https://aws.amazon.com/certification/certified-solutions-architect-associate/",
    },
    {
        "name": "Microsoft Certified: Azure Fundamentals",
        "aliases": [
            "microsoft certified azure fundamentals",
            "azure fundamentals",
            "az-900",
        ],
        "provider": "Microsoft",
        "url": "https://learn.microsoft.com/en-us/credentials/certifications/azure-fundamentals/",
    },
    {
        "name": "Microsoft Certified: Azure Administrator Associate",
        "aliases": [
            "azure administrator associate",
            "az-104",
        ],
        "provider": "Microsoft",
        "url": "https://learn.microsoft.com/en-us/credentials/certifications/azure-administrator/",
    },
    {
        "name": "CompTIA Security+",
        "aliases": [
            "comptia security+",
            "security+",
        ],
        "provider": "CompTIA",
        "url": "https://www.comptia.org/certifications/security",
    },
    {
        "name": "CompTIA Network+",
        "aliases": [
            "comptia network+",
            "network+",
        ],
        "provider": "CompTIA",
        "url": "https://www.comptia.org/certifications/network",
    },
    {
        "name": "Certified Kubernetes Administrator (CKA)",
        "aliases": [
            "certified kubernetes administrator",
            "cka",
        ],
        "provider": "CNCF",
        "url": "https://www.cncf.io/training/certification/cka/",
    },
    {
        "name": "Certified Kubernetes Application Developer (CKAD)",
        "aliases": [
            "certified kubernetes application developer",
            "ckad",
        ],
        "provider": "CNCF",
        "url": "https://www.cncf.io/training/certification/ckad/",
    },
]


def contains_keyword(text: str, keyword: str) -> bool:
    """
    Match a complete keyword or phrase.
    Avoid accidental substring matches.
    """

    if not isinstance(text, str):
        return False

    pattern = r"(?<!\w)" + re.escape(keyword) + r"(?!\w)"

    return re.search(
        pattern,
        text,
        flags=re.IGNORECASE,
    ) is not None


def select_platforms(skill: str) -> list:
    """
    Select learning platforms based on a skill or topic.

    This does not change Gemini's recommendations.
    It only determines which learning links to display.
    """

    if not isinstance(skill, str):
        return ["Coursera", "Udemy"]

    skill = skill.lower()

    career_keywords = [
        "communication",
        "leadership",
        "teamwork",
        "problem solving",
        "time management",
        "career",
        "interview",
        "soft skill",
    ]

    microsoft_keywords = [
        "azure",
        "microsoft",
        "power bi",
        "cloud",
        "data engineering",
        "machine learning",
        "artificial intelligence",
        "ai",
        "data science",
    ]

    programming_keywords = [
        "python",
        "java",
        "javascript",
        "react",
        "docker",
        "fastapi",
        "backend",
        "frontend",
        "web development",
        "sql",
        "programming",
        "git",
        "api",
        "spring boot",
        "microservices",
        "kubernetes",
    ]

    if any(
        contains_keyword(skill, word)
        for word in career_keywords
    ):
        return ["Misk", "Coursera"]

    if any(
        contains_keyword(skill, word)
        for word in microsoft_keywords
    ):
        return [
            "Microsoft Learn",
            "Coursera",
            "Udemy",
        ]

    if any(
        contains_keyword(skill, word)
        for word in programming_keywords
    ):
        return [
            "Udemy",
            "Coursera",
            "Satr",
        ]

    return ["Coursera", "Udemy"]


def build_platform_link(platform: str, skill: str) -> dict:
    """
    Generate a learning platform search link
    or an official platform homepage link.
    """

    platform_keys = {
        "Udemy": "udemy",
        "Coursera": "coursera",
        "Microsoft Learn": "microsoft",
        "Misk": "misk",
        "Satr": "satr",
    }

    key = platform_keys[platform]
    url_template = PLATFORMS[key]

    url = url_template.format(
        query=quote(skill.strip())
    )

    return {
        "platform": platform,
        "url": url,
        "type": (
            "search"
            if "{query}" in url_template
            else "platform"
        ),
    }


def find_certification(name: str):
    """
    Find a recognized certification by exact name or alias.

    Unknown certifications are not rejected.
    They simply do not receive an automatic link.
    """

    if not isinstance(name, str):
        return None

    normalized = name.strip().casefold()

    if not normalized:
        return None

    for certification in CERTIFICATION_CATALOG:
        accepted_names = [
            certification["name"],
            *certification["aliases"],
        ]

        if normalized in [
            accepted.casefold()
            for accepted in accepted_names
        ]:
            return certification

    return None


def find_certification_link(certification_name: str):
    """
    Return an official certification link when known.

    Never invent URLs for unknown certifications.
    """

    certification = find_certification(certification_name)

    if not certification:
        return None

    return {
        "name": certification["name"],
        "provider": certification["provider"],
        "url": certification["url"],
        "type": "official",
    }


def get_certification_options() -> list:
    """
    Return catalog names for compatibility.

    Gemini is not required to select from this list.
    """

    return [
        {
            "name": certification["name"],
            "provider": certification["provider"],
        }
        for certification in CERTIFICATION_CATALOG
    ]


def add_learning_links(recommendations: dict) -> dict:
    """
    Add learning links to Gemini-generated recommendations.

    Gemini controls:
    - Suggested certifications
    - Recommended courses
    - Practical projects
    - Career recommendations
    - Personalized learning roadmap

    This function only adds:
    - Course learning links
    - Official certification links when known
    - Roadmap phase learning links

    It does NOT remove, replace, or filter
    Gemini-generated certification names.
    """

    if not isinstance(recommendations, dict):
        raise ValueError(
            "Recommendations must be a dictionary"
        )

    # 1. Add learning links to recommended courses.
    courses = recommendations.get(
        "recommended_courses", []
    )

    if isinstance(courses, list):
        for course in courses:
            if not isinstance(course, dict):
                continue

            skill = (
                course.get("target_skill")
                or course.get("course_name")
            )

            if not isinstance(skill, str) or not skill.strip():
                continue

            platforms = select_platforms(skill)

            course["learning_links"] = [
                build_platform_link(platform, skill)
                for platform in platforms
            ]

    # 2. Add official links to recognized certifications.
    #
    # Do NOT filter suggested_certifications.
    # Gemini's original suggestions are preserved.
    certification_links = []
    seen_links = set()

    certifications = recommendations.get(
        "suggested_certifications", []
    )

    if isinstance(certifications, list):
        for certification in certifications:
            if isinstance(certification, str):
                name = certification

            elif isinstance(certification, dict):
                name = (
                    certification.get("name")
                    or certification.get("title")
                )

            else:
                continue

            link = find_certification_link(name)

            if not link:
                continue

            if link["url"] in seen_links:
                continue

            certification_links.append(link)
            seen_links.add(link["url"])

    recommendations["certification_links"] = (
        certification_links
    )

    # 3. Add learning links to each roadmap phase.
    roadmap = recommendations.get(
        "learning_roadmap", {}
    )

    if isinstance(roadmap, dict):
        phases = roadmap.get("phases", [])

        if isinstance(phases, list):
            for phase in phases:
                if not isinstance(phase, dict):
                    continue

                focus = phase.get("focus")

                if not isinstance(focus, str) or not focus.strip():
                    continue

                platforms = select_platforms(focus)

                phase["learning_links"] = [
                    build_platform_link(platform, focus)
                    for platform in platforms
                ]

    return recommendations
