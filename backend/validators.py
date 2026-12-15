"""Validate and normalize application input without depending on Flask or MySQL."""
import re
from datetime import date
from urllib.parse import urlparse

# Named limits keep API rules easy to review and reuse.
ALLOWED_STATUSES = ("Applied", "Interview", "Offer", "Rejected")
COMPANY_NAME_MAX_LENGTH = 150
JOB_TITLE_MAX_LENGTH = 150
LOCATION_MAX_LENGTH = 150
JOB_URL_MAX_LENGTH = 2048
NOTES_MAX_LENGTH = 5000
DATE_PATTERN = re.compile(r"^\d{4}-\d{2}-\d{2}$")


def validate_application(data, require_status=False):
    """Return normalized fields and field errors for an incoming JSON value."""
    fields = (
        "company_name", "job_title", "location", "job_url",
        "application_date", "status", "notes", "follow_up_date",
    )
    cleaned = {name: None for name in fields}
    errors = {}

    if not isinstance(data, dict):
        return cleaned, {"_": "Request body must be a JSON object"}

    # Ignore all other keys so clients cannot set database-managed columns.
    for name in fields:
        value = data.get(name)
        if value is None:
            continue
        if not isinstance(value, str):
            errors[name] = "Must be text"
            continue
        value = value.strip()
        cleaned[name] = value if value else None

    for name, label, limit, required in (
        ("company_name", "Company name", COMPANY_NAME_MAX_LENGTH, True),
        ("job_title", "Job title", JOB_TITLE_MAX_LENGTH, True),
        ("location", "Location", LOCATION_MAX_LENGTH, False),
        ("job_url", "Job URL", JOB_URL_MAX_LENGTH, False),
        ("notes", "Notes", NOTES_MAX_LENGTH, False),
    ):
        value = cleaned[name]
        if name in errors:
            continue
        if value is None:
            if required:
                errors[name] = f"{label} is required"
        elif len(value) > limit:
            errors[name] = f"{label} must be {limit} characters or fewer"

    if "status" not in errors:
        if cleaned["status"] is None:
            if require_status:
                # PUT replaces the whole record, so missing status must not silently reset it.
                errors["status"] = "Status is required"
            else:
                cleaned["status"] = "Applied"
        elif cleaned["status"] not in ALLOWED_STATUSES:
            errors["status"] = "Status must be Applied, Interview, Offer, or Rejected"

    if "job_url" not in errors and cleaned["job_url"] is not None:
        try:
            parsed_url = urlparse(cleaned["job_url"])
            valid_url = parsed_url.scheme in ("http", "https") and bool(parsed_url.hostname)
        except ValueError:
            valid_url = False
        if not valid_url:
            errors["job_url"] = "Job URL must be a valid http or https URL"

    # A regex enforces the exact shape; datetime catches impossible calendar dates.
    for name, label, required in (
        ("application_date", "Application date", True),
        ("follow_up_date", "Follow-up date", False),
    ):
        value = cleaned[name]
        if name in errors:
            continue
        if value is None:
            if required:
                errors[name] = f"{label} is required"
            continue
        valid_date = bool(DATE_PATTERN.fullmatch(value))
        if valid_date:
            try:
                parsed_date = date.fromisoformat(value)
                valid_date = 1900 <= parsed_date.year <= 2100
            except ValueError:
                valid_date = False
        if not valid_date:
            errors[name] = f"{label} must be a real date in YYYY-MM-DD format (1900-2100)"

    return cleaned, errors
