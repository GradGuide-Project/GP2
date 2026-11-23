def normalize_item(value):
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
    """Parse list-like fields and remove common missing-value/noise tokens."""
    if value is None or (isinstance(value, float) and np.isnan(value)):
        return []
    raw = str(value).strip()
    if not raw:
        return []

    parsed_values = None
    if raw.startswith(("[", "(", "{")):
        try:
            parsed = ast.literal_eval(raw)
            if isinstance(parsed, (list, tuple, set)):
                parsed_values = list(parsed)
        except (ValueError, SyntaxError):
            parsed_values = None

    parts = parsed_values if parsed_values is not None else re.split(r"[,;|\n•]+", raw)
    noise = {
        "", "-", "—", "nan", "none", "null", "n/a", "na", "not provided",
        "not specified", "not available", "no skills", "no skill", "no certification",
        "no certifications", "no certificates", "nil", "unknown"
    }
    cleaned = []
    for part in parts:
        item = normalize_item(part)
        item = re.sub(r"\s+", " ", item).strip(" .,:;|\t\r\n")
        if item in noise or len(item) > 100:
            continue
        # Reject sentence-like fragments accidentally stored in certification fields.
        if len(item.split()) > 12 or re.search(r"\b(experience|responsibilities|worked on|proficient in|years of)\b", item):
            continue
        if item and item not in cleaned:
            cleaned.append(item)
    return cleaned


def clone_model_function(fn, frame):

    isolated_globals = dict(fn.__globals__)
    isolated_globals["saudi_df"] = frame

    return types.FunctionType(
        fn.__code__,
        isolated_globals,
        fn.__name__,
        fn.__defaults__,
        fn.__closure__
    )


def filter_existing_skills(recommendations, text):

    missing = []
    excluded = []

    for item in recommendations:

        if skill_is_mentioned(item["item"], text):
            excluded.append(item["item"])
        else:
            missing.append(item)

    return missing, excluded


def detect_existing_skills(text, career):

    reference = CAREER_SKILL_REFERENCE.get(
        career, []
    )

    return sorted({
        str(skill).lower()
        for skill in reference
        if skill_is_mentioned(skill, text)
    })


def skill_is_mentioned(skill, text):
    name = normalize_item(skill)
    text = str(text)

    additional_aliases = {
        "scikit-learn": [
            "scikit-learn",
            "scikit learn",
            "sklearn"
        ],
        "data visualization": [
            "data visualization",
            "data visualisation",
            "power bi",
            "powerbi",
            "tableau"
        ],
        "machine learning": [
            "machine learning"
        ],
        "deep learning": [
            "deep learning"
        ]
    }

    aliases = list(SKILL_ALIASES.get(name, [name]))
    aliases.extend(additional_aliases.get(name, []))

    for alias in set(aliases):
        pattern = r"(?<!\w)" + re.escape(alias) + r"(?!\w)"

        if re.search(pattern, text, flags=re.IGNORECASE):
            return True

    return False

def extract_cv_text(pdf_bytes):

    if not isinstance(pdf_bytes, bytes):
        raise TypeError("PDF must be provided as bytes.")

    if not pdf_bytes.startswith(b"%PDF-"):
        raise ValueError("Invalid PDF file.")

    if len(pdf_bytes) > MAX_PDF_MB * 1024 * 1024:
        raise ValueError("PDF exceeds the size limit.")

    reader = PdfReader(BytesIO(pdf_bytes))

    if reader.is_encrypted:
        raise ValueError("Encrypted PDF is not supported.")

    if len(reader.pages) > MAX_PDF_PAGES:
        raise ValueError("PDF exceeds the page limit.")

    text = "\n".join(
        page.extract_text() or ""
        for page in reader.pages
    ).strip()

    if not text:
        raise ValueError(
            "No readable text found. "
            "Scanned PDFs may require OCR."
        )

    return text


