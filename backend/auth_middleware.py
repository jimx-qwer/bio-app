"""
Authentication middleware for Flask.
Verifies Supabase JWT tokens on protected routes.
"""

from functools import wraps
from flask import request, jsonify
import jwt
from config import Config


def require_auth(f):
    """Decorator that validates the Supabase access token."""

    @wraps(f)
    def decorated(*args, **kwargs):
        auth_header = request.headers.get("Authorization", "")

        if not auth_header.startswith("Bearer "):
            return jsonify({"error": "Autenticación requerida."}), 401

        token = auth_header.split("Bearer ")[1]

        if not Config.SUPABASE_JWT_SECRET:
            # If no secret is configured, reject all requests
            return jsonify({"error": "Configuración de autenticación incompleta."}), 500

        try:
            payload = jwt.decode(
                token,
                Config.SUPABASE_JWT_SECRET,
                algorithms=["HS256"],
                audience="authenticated",
            )
            # Attach user info to request
            request.user = payload  # type: ignore[attr-defined]

        except jwt.ExpiredSignatureError:
            return jsonify({"error": "Sesión expirada. Inicia sesión nuevamente."}), 401

        except jwt.InvalidTokenError:
            return jsonify({"error": "Sesión no válida."}), 401

        return f(*args, **kwargs)

    return decorated
