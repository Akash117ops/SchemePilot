
import csv
import sys
from pathlib import Path

BACKEND_DIR = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(BACKEND_DIR))

from app.database import SessionLocal
from app.models.scheme import Scheme


CSV_FILE = BACKEND_DIR / "data" / "schemes.csv"

REQUIRED_COLUMNS = {"name", "description", "state"}

OPTIONAL_COLUMNS = {
    "benefits",
    "required_documents",
    "application_link",
    "official_website",
    "source_url",
    "category",
    "gender",
    "occupation",
    "min_age",
    "max_age",
    "income_limit",
    "eligibility_verified",
}

VALID_COLUMNS = REQUIRED_COLUMNS | OPTIONAL_COLUMNS


def clean_text(value):
    if value is None:
        return None

    value = value.strip()
    return value if value else None


def parse_integer(value, column, row_number):
    value = clean_text(value)

    if value is None:
        return None

    try:
        return int(value)
    except ValueError:
        raise ValueError(
            f"Row {row_number}: {column} must be a whole number."
        )


def parse_boolean(value, row_number):
    value = clean_text(value)

    if value is None:
        return False

    if value.casefold() in {"true", "yes", "1"}:
        return True

    if value.casefold() in {"false", "no", "0"}:
        return False

    raise ValueError(
        f"Row {row_number}: eligibility_verified must be true or false."
    )


def is_duplicate(name, state, existing_records):
    normalized_name = name.casefold()
    normalized_state = state.casefold()

    for existing_name, existing_state in existing_records:
        if existing_name != normalized_name:
            continue

        if (
            existing_state == normalized_state
            or existing_state == "any"
            or normalized_state == "any"
        ):
            return True

    return False


def import_schemes():
    if not CSV_FILE.exists():
        print(f"CSV file not found: {CSV_FILE}")
        return

    db = SessionLocal()

    imported = 0
    skipped = 0
    rejected = 0

    try:
        existing_records = {
            (name.strip().casefold(), state.strip().casefold())
            for name, state in db.query(Scheme.name, Scheme.state).all()
        }

        with CSV_FILE.open(
            "r",
            encoding="utf-8-sig",
            newline="",
        ) as file:

            reader = csv.DictReader(
                line for line in file if line.strip()
            )

            if not reader.fieldnames:
                print("CSV file is empty or has no header.")
                return

            columns = set(reader.fieldnames)

            missing_columns = REQUIRED_COLUMNS - columns
            unknown_columns = columns - VALID_COLUMNS

            if missing_columns:
                print(
                    "Missing required columns:",
                    ", ".join(sorted(missing_columns)),
                )
                return

            if unknown_columns:
                print(
                    "Unknown columns:",
                    ", ".join(sorted(unknown_columns)),
                )
                return

            for row_number, row in enumerate(reader, start=2):
                try:
                    name = clean_text(row.get("name"))
                    description = clean_text(row.get("description"))
                    state = clean_text(row.get("state"))

                    if not name or not description or not state:
                        raise ValueError(
                            f"Row {row_number}: name, description "
                            "and state are required."
                        )

                    min_age = parse_integer(
                        row.get("min_age"), "min_age", row_number
                    )
                    max_age = parse_integer(
                        row.get("max_age"), "max_age", row_number
                    )
                    income_limit = parse_integer(
                        row.get("income_limit"),
                        "income_limit",
                        row_number,
                    )

                    if min_age is not None and not 0 <= min_age <= 120:
                        raise ValueError(
                            f"Row {row_number}: min_age must be 0–120."
                        )

                    if max_age is not None and not 0 <= max_age <= 120:
                        raise ValueError(
                            f"Row {row_number}: max_age must be 0–120."
                        )

                    if (
                        min_age is not None
                        and max_age is not None
                        and min_age > max_age
                    ):
                        raise ValueError(
                            f"Row {row_number}: min_age cannot exceed max_age."
                        )

                    if income_limit is not None and income_limit < 0:
                        raise ValueError(
                            f"Row {row_number}: income_limit cannot be negative."
                        )

                    source_url = clean_text(row.get("source_url"))
                    eligibility_verified = parse_boolean(
                        row.get("eligibility_verified"),
                        row_number,
                    )

                    if eligibility_verified and not source_url:
                        raise ValueError(
                            f"Row {row_number}: verified schemes "
                            "must have a source_url."
                        )

                    if is_duplicate(name, state, existing_records):
                        print(f"SKIPPED duplicate: {name}")
                        skipped += 1
                        continue

                    scheme = Scheme(
                        name=name,
                        description=description,
                        state=state,
                        benefits=clean_text(row.get("benefits")),
                        required_documents=clean_text(
                            row.get("required_documents")
                        ),
                        application_link=clean_text(
                            row.get("application_link")
                        ),
                        official_website=clean_text(
                            row.get("official_website")
                        ),
                        source_url=source_url,
                        category=clean_text(row.get("category")),
                        gender=clean_text(row.get("gender")),
                        occupation=clean_text(row.get("occupation")),
                        min_age=min_age,
                        max_age=max_age,
                        income_limit=income_limit,
                        eligibility_verified=eligibility_verified,
                    )

                    db.add(scheme)

                    existing_records.add(
                        (name.casefold(), state.casefold())
                    )

                    imported += 1
                    print(f"READY: {name}")

                except ValueError as error:
                    rejected += 1
                    print(f"REJECTED: {error}")

        db.commit()

        print("\n========== IMPORT SUMMARY ==========")
        print(f"Imported: {imported}")
        print(f"Skipped:  {skipped}")
        print(f"Rejected: {rejected}")
        print("====================================")

    except Exception:
        db.rollback()
        print("Import failed. Database changes were rolled back.")
        raise

    finally:
        db.close()


if __name__ == "__main__":
    import_schemes()
