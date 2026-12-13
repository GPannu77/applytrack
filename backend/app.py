"""Flask application and database health check."""
from flask import Flask, jsonify
import db

app = Flask(__name__)


@app.get("/api/health")
def health_check():
    connection = None
    try:
        connection = db.get_connection()
        cursor = connection.cursor()
        try:
            cursor.execute("SELECT 1")
            cursor.fetchone()
        finally:
            cursor.close()
        return jsonify(status="ok", database="connected"), 200
    except Exception as error:
        # Log diagnostics on the server; never expose database details to clients.
        app.logger.error("Database health check failed: %s", error)
        return jsonify(status="error", database="unavailable"), 503
    finally:
        if connection is not None:
            connection.close()


@app.errorhandler(404)
def not_found(_error):
    return jsonify(error="Not found"), 404


@app.errorhandler(405)
def method_not_allowed(_error):
    return jsonify(error="Method not allowed"), 405


@app.errorhandler(500)
def internal_server_error(_error):
    return jsonify(error="Internal server error"), 500


if __name__ == "__main__":
    # Debug mode is for local development only and must be off in production.
    app.run(host="127.0.0.1", port=5000, debug=True)
