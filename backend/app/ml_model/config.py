# GradGuide ML Model Configuration
# These settings are copied from the original Weighted Weak Supervision notebook.

import re

# General model settings.
SEED = 42
TOP_K_PROFILES = 10
SBERT_MARGIN = 0.02
MAX_SKILLS_OUTPUT = 15
MAX_CERTS_OUTPUT = 8
SKILL_CONF_THRESHOLD = 0.40
CERT_CONF_THRESHOLD = 0.40
ABSTAIN = -1

# Sentence-BERT configuration.
SBERT_MODEL_NAME = "all-mpnet-base-v2"
MAX_SEQ_LENGTH = 256
EMBEDDING_BATCH_SIZE = 64

# Public dataset configuration.
PUBLIC_FILE = "GradGuide_Public_Certifications_Cleaned.xlsx"

# Career groups and their keyword dictionaries.
CAREER_KEYWORDS = {
    "Software Development": [
        "java", "spring", "spring boot", "hibernate", "maven", "junit", "jdbc",
        "c#", ".net", "c++", "kotlin", "android", "oop", "object-oriented",
        "object oriented", "microservices", "design patterns", "data structures",
        "algorithms", "swing", "javafx", "software engineer", "software developer",
        "python developer", "java developer", "software development"
    ],
    "Web Design & Development": [
        "html", "css", "react", "angular", "vue", "node.js", "nodejs", "express",
        "bootstrap", "tailwind", "php", "laravel", "wordpress", "figma", "ui/ux",
        "ux", "responsive", "typescript", "next.js", "sass", "front-end",
        "frontend", "front end", "web design", "web developer", "web designing",
        "photoshop", "adobe xd", "wireframe", "full-stack", "full stack"
    ],
    "Data Science & AI": [
        "pandas", "numpy", "scikit-learn", "sklearn", "tensorflow", "keras",
        "pytorch", "machine learning", "deep learning", "nlp", "tableau",
        "power bi", "statistics", "data analysis", "data visualization",
        "jupyter", "matplotlib", "seaborn", "spark", "hadoop", "regression",
        "classification", "computer vision", "data scientist", "big data",
        "data analyst", "ai-900", "neural network", "data mining", "etl",
        "data science", "artificial intelligence", "python developer"
    ],
    "Network & Cybersecurity": [
        "cisco", "ccna", "ccnp", "firewall", "routing", "switching", "tcp/ip",
        "vpn", "penetration testing", "pentest", "siem", "wireshark", "nmap",
        "kali", "security+", "cissp", "ceh", "vulnerability", "intrusion",
        "soc", "network security", "cybersecurity", "cyber security", "vlan",
        "ospf", "bgp", "dns", "dhcp", "forensic", "encryption", "iso 27001",
        "network administrator", "network engineer", "network security engineer",
        "ids", "ips"
    ]
}

CAREERS = list(CAREER_KEYWORDS.keys())
CAREER_TO_ID = {name: index for index, name in enumerate(CAREERS)}
N_CLASSES = len(CAREERS)

# Resume fields used by the original notebook.
SKILL_COLS = [
    "Skills",
    "Programming_Languages",
    "Frameworks_Libraries",
    "Databases",
    "Cloud_DevOps",
    "Data_AI_Tools",
    "OS_Version_Control",
    "Security_Networking"
]

CERT_COL = "Certifications"
CANONICAL_CERT_COL = "Canonical_Certifications"

TEXT_CANDIDATES = [
    "Raw_Text_Anonymized",
    "text",
    "Resume_Text",
    "CV_Text"
]

# Career-specific reference skills.
CAREER_SKILL_REFERENCE = {
    "Software Development": [
        "java", "spring boot", "oop", "data structures", "algorithms",
        "unit testing", "junit", "git", "rest api", "microservices",
        "sql", "docker", "system design"
    ],
    "Web Design & Development": [
        "html", "css", "javascript", "react", "node.js", "express",
        "responsive design", "typescript", "bootstrap", "rest api",
        "git", "figma", "ui/ux"
    ],
    "Data Science & AI": [
        "python", "statistics", "pandas", "numpy", "scikit-learn",
        "machine learning", "deep learning", "data visualization",
        "sql", "power bi", "tableau", "tensorflow", "pytorch"
    ],
    "Network & Cybersecurity": [
        "networking", "tcp/ip", "routing", "switching", "firewalls",
        "wireshark", "nmap", "siem", "incident response", "linux",
        "penetration testing", "vulnerability assessment", "cisco"
    ]
}

# Skill recommendation evidence weights.
SKILL_LF_WEIGHTS = {
    "similar_profile_support": 0.30,
    "similarity_weighted_support": 0.30,
    "career_reference": 0.15,
    "public_prevalence": 0.25
}

# Career-specific certification catalog.
CAREER_CERT_REFERENCE = {
    "Software Development": [
        "oracle certified professional java se developer",
        "aws certified developer associate",
        "microsoft azure developer associate",
        "github foundations"
    ],
    "Web Design & Development": [
        "meta front-end developer professional certificate",
        "aws certified developer associate",
        "microsoft azure developer associate",
        "google ux design professional certificate"
    ],
    "Data Science & AI": [
        "ibm data science professional certificate",
        "google advanced data analytics professional certificate",
        "microsoft certified power bi data analyst associate",
        "aws certified machine learning engineer associate"
    ],
    "Network & Cybersecurity": [
        "comptia security+",
        "certified ethical hacker ceh",
        "cisco ccna",
        "cisco ccnp security",
        "certified information systems security professional cissp"
    ]
}

# Certification-to-skill relationships.
CERT_SKILL_MAP = {
    "comptia security+": [
        "networking", "security", "siem", "incident response", "risk"
    ],
    "certified ethical hacker ceh": [
        "penetration testing", "nmap", "wireshark", "vulnerability assessment"
    ],
    "cisco ccna": [
        "networking", "routing", "switching", "tcp/ip"
    ],
    "cisco ccnp security": [
        "firewalls", "network security", "vpn", "routing"
    ],
    "certified information systems security professional cissp": [
        "security", "risk", "governance", "incident response"
    ],
    "ibm data science professional certificate": [
        "python", "pandas", "statistics", "machine learning"
    ],
    "google advanced data analytics professional certificate": [
        "statistics", "python", "data analysis", "regression"
    ],
    "microsoft certified power bi data analyst associate": [
        "power bi", "data visualization", "data analysis"
    ],
    "aws certified machine learning engineer associate": [
        "machine learning", "aws", "python", "mlops"
    ],
    "oracle certified professional java se developer": [
        "java", "oop", "algorithms", "spring", "unit testing"
    ],
    "aws certified developer associate": [
        "aws", "cloud", "rest api", "microservices", "deployment"
    ],
    "microsoft azure developer associate": [
        "azure", "cloud", "rest api", "microservices", "deployment"
    ],
    "github foundations": [
        "git", "github", "version control", "collaboration"
    ],
    "github actions certification": [
        "git", "github actions", "ci/cd", "automation"
    ],
    "oracle java foundations": [
        "java", "oop", "programming fundamentals"
    ],
    "meta front-end developer professional certificate": [
        "html", "css", "javascript", "react"
    ],
    "google ux design professional certificate": [
        "figma", "ui/ux", "wireframing", "user experience"
    ]
}

# Certification recommendation evidence weights.
CERT_LF_WEIGHTS = {
    "missing_skill_relevance": 0.40,
    "similar_profile_support": 0.20,
    "similarity_weighted_support": 0.20,
    "career_prevalence": 0.10,
    "catalog_skill_coverage": 0.10
}

# Career keyword patterns are compiled when the model engine initializes.
def build_career_patterns(career_to_id):
    patterns = {}

    for career, keywords in CAREER_KEYWORDS.items():
        if career not in career_to_id:
            continue

        alternatives = "|".join(
            r"(?<![a-z0-9])" + re.escape(keyword.lower()) + r"(?![a-z0-9])"
            for keyword in keywords
        )

        patterns[career_to_id[career]] = re.compile(alternatives)

    return patterns
