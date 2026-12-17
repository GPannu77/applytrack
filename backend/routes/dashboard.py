"""Provide totals for the dashboard without applying list filters."""
import mysql.connector
from flask import Blueprint, current_app, jsonify

from db import get_connection
from validators import STATUSES

dashboard_bp = Blueprint("dashboard", __name__, url_prefix="/api/dashboard")


@dashboard_bp.get("")
def get_dashboard():
    connection = None
    cursor = None
    try:
        connection = get_connection()
        cursor = connection.cursor(dictionary=True)
        cursor.execute(
            "SELECT status, COUNT(*) AS application_count "
            "FROM applications GROUP BY status"
        )
        rows = cursor.fetchall()

        # GROUP BY leaves absent statuses out, so initialize all four to zero first.
        by_status = {status: 0 for status in STATUSES}
        for row in rows:
            by_status[row["status"]] = int(row["application_count"])

        return jsonify(total=sum(by_status.values()), by_status=by_status), 200
    except mysql.connector.Error as error:
        current_app.logger.error("Could not load dashboard counts: %s", error)
        return jsonify(error="Internal server error"), 500
    finally:
        if cursor is not None:
            cursor.close()
        if connection is not None:
            connection.close()
