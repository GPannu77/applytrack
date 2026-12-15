"""List and create job applications through the API."""
import mysql.connector
from flask import Blueprint, current_app, jsonify, request

from db import get_connection
from validators import validate_application

applications_bp = Blueprint("applications", __name__, url_prefix="/api/applications")


def serialize_application(row):
    """Convert database date objects to stable ISO strings for JSON clients."""
    result = dict(row)
    for name in ("application_date", "follow_up_date"):
        value = result.get(name)
        result[name] = value.isoformat() if value is not None else None
    for name in ("created_at", "updated_at"):
        value = result.get(name)
        result[name] = value.isoformat() if value is not None else None
    return result


def fetch_application(cursor, application_id):
    """Fetch one row using the caller's dictionary cursor."""
    cursor.execute("SELECT * FROM applications WHERE id = %s", (application_id,))
    return cursor.fetchone()


@applications_bp.get("")
def list_applications():
    connection = None
    cursor = None
    try:
        connection = get_connection()
        cursor = connection.cursor(dictionary=True)
        cursor.execute("SELECT * FROM applications ORDER BY application_date DESC, id DESC")
        return jsonify([serialize_application(row) for row in cursor.fetchall()]), 200
    except mysql.connector.Error as error:
        current_app.logger.error("Could not list applications: %s", error)
        return jsonify(error="Internal server error"), 500
    finally:
        if cursor is not None:
            cursor.close()
        if connection is not None:
            connection.close()


@applications_bp.get("/<int:application_id>")
def get_application(application_id):
    connection = None
    cursor = None
    try:
        connection = get_connection()
        cursor = connection.cursor(dictionary=True)
        row = fetch_application(cursor, application_id)
        if row is None:
            return jsonify(error="Application not found"), 404
        return jsonify(serialize_application(row)), 200
    except mysql.connector.Error as error:
        current_app.logger.error("Could not fetch application: %s", error)
        return jsonify(error="Internal server error"), 500
    finally:
        if cursor is not None:
            cursor.close()
        if connection is not None:
            connection.close()


@applications_bp.put("/<int:application_id>")
def update_application(application_id):
    body = request.get_json(silent=True)
    if not isinstance(body, dict):
        return jsonify(error="Request body must be valid JSON"), 400

    cleaned, errors = validate_application(body, require_status=True)
    if errors:
        return jsonify(error="Validation failed", fields=errors), 400

    connection = None
    cursor = None
    try:
        connection = get_connection()
        cursor = connection.cursor(dictionary=True)
        # Check existence first because an unchanged update can have rowcount zero in MySQL.
        if fetch_application(cursor, application_id) is None:
            return jsonify(error="Application not found"), 404

        # PUT replaces every editable field; omitted optional values intentionally become NULL.
        cursor.execute(
            """UPDATE applications
               SET company_name = %s, job_title = %s, location = %s, job_url = %s,
                   application_date = %s, status = %s, notes = %s, follow_up_date = %s
               WHERE id = %s""",
            (
                cleaned["company_name"], cleaned["job_title"], cleaned["location"],
                cleaned["job_url"], cleaned["application_date"], cleaned["status"],
                cleaned["notes"], cleaned["follow_up_date"], application_id,
            ),
        )
        connection.commit()
        row = fetch_application(cursor, application_id)
        return jsonify(serialize_application(row)), 200
    except mysql.connector.Error as error:
        current_app.logger.error("Could not update application: %s", error)
        return jsonify(error="Internal server error"), 500
    finally:
        if cursor is not None:
            cursor.close()
        if connection is not None:
            connection.close()


@applications_bp.delete("/<int:application_id>")
def delete_application(application_id):
    connection = None
    cursor = None
    try:
        connection = get_connection()
        cursor = connection.cursor(dictionary=True)
        cursor.execute("DELETE FROM applications WHERE id = %s", (application_id,))
        if cursor.rowcount == 0:
            return jsonify(error="Application not found"), 404
        connection.commit()
        return "", 204
    except mysql.connector.Error as error:
        current_app.logger.error("Could not delete application: %s", error)
        return jsonify(error="Internal server error"), 500
    finally:
        if cursor is not None:
            cursor.close()
        if connection is not None:
            connection.close()


@applications_bp.post("")
def create_application():
    body = request.get_json(silent=True)
    if not isinstance(body, dict):
        return jsonify(error="Request body must be valid JSON"), 400

    cleaned, errors = validate_application(body)
    if errors:
        return jsonify(error="Validation failed", fields=errors), 400

    connection = None
    cursor = None
    try:
        connection = get_connection()
        cursor = connection.cursor(dictionary=True)
        cursor.execute(
            """INSERT INTO applications
               (company_name, job_title, location, job_url, application_date,
                status, notes, follow_up_date)
               VALUES (%s, %s, %s, %s, %s, %s, %s, %s)""",
            (
                cleaned["company_name"], cleaned["job_title"], cleaned["location"],
                cleaned["job_url"], cleaned["application_date"], cleaned["status"],
                cleaned["notes"], cleaned["follow_up_date"],
            ),
        )
        new_id = cursor.lastrowid
        connection.commit()
        cursor.execute("SELECT * FROM applications WHERE id = %s", (new_id,))
        return jsonify(serialize_application(cursor.fetchone())), 201
    except mysql.connector.Error as error:
        current_app.logger.error("Could not create application: %s", error)
        return jsonify(error="Internal server error"), 500
    finally:
        if cursor is not None:
            cursor.close()
        if connection is not None:
            connection.close()
