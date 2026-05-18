"""
BioSeq Edu — Backend API
Flask server with Supabase JWT authentication and bioinformatics analysis.
"""

from flask import Flask, jsonify, request
from flask_cors import CORS
from config import Config
from auth_middleware import require_auth
from analysis.sequences import (
    HBB_NORMAL, HBB_MUTANT_SICKLE, HBB_INFO,
    CFTR_NORMAL, CFTR_MUTANT_DF508, CFTR_INFO,
    HTT_NORMAL, HTT_INTERMEDIATE, HTT_PATHOLOGICAL, HTT_INFO,
)
from analysis.mutations import analyze_hbb, analyze_cftr, count_cag_repeats

app = Flask(__name__)
CORS(app, origins=Config.ALLOWED_ORIGINS, supports_credentials=True)


# ── Public routes ────────────────────────────────────────────────

@app.route("/api/health", methods=["GET"])
def health():
    """Health check endpoint."""
    return jsonify({"status": "ok", "service": "bioseq-edu-api"})


# ── Protected routes ─────────────────────────────────────────────

@app.route("/api/analysis/diseases", methods=["GET"])
@require_auth
def get_diseases():
    """List available diseases with their reference sequences."""
    diseases = [
        {
            "id": "sickle-cell",
            "name": "Anemia Falciforme",
            "gene": HBB_INFO["gene"],
            "gene_name": HBB_INFO["gene_name"],
            "mutation_type": HBB_INFO["mutation_type"],
            "mutation_notation": HBB_INFO["mutation_notation"],
            "inheritance": HBB_INFO["inheritance"],
            "clinical_significance": HBB_INFO["clinical_significance"],
            "reference_length": len(HBB_NORMAL),
        },
        {
            "id": "cystic-fibrosis",
            "name": "Fibrosis Quística",
            "gene": CFTR_INFO["gene"],
            "gene_name": CFTR_INFO["gene_name"],
            "mutation_type": CFTR_INFO["mutation_type"],
            "mutation_notation": CFTR_INFO["mutation_notation"],
            "inheritance": CFTR_INFO["inheritance"],
            "clinical_significance": CFTR_INFO["clinical_significance"],
            "reference_length": len(CFTR_NORMAL),
        },
        {
            "id": "huntington",
            "name": "Enfermedad de Huntington",
            "gene": HTT_INFO["gene"],
            "gene_name": HTT_INFO["gene_name"],
            "mutation_type": HTT_INFO["mutation_type"],
            "inheritance": HTT_INFO["inheritance"],
            "clinical_significance": HTT_INFO["clinical_significance"],
            "reference_length": len(HTT_NORMAL),
        },
    ]
    return jsonify({"diseases": diseases})


@app.route("/api/analysis/reference/<disease_id>", methods=["GET"])
@require_auth
def get_reference(disease_id):
    """Get reference sequences (normal and mutant examples) for a disease."""
    refs = {
        "sickle-cell": {
            "disease_id": "sickle-cell",
            "normal": HBB_NORMAL,
            "mutant": HBB_MUTANT_SICKLE,
            "mutant_label": "Secuencia con mutación E6V (Anemia Falciforme)",
            "info": HBB_INFO,
        },
        "cystic-fibrosis": {
            "disease_id": "cystic-fibrosis",
            "normal": CFTR_NORMAL,
            "mutant": CFTR_MUTANT_DF508,
            "mutant_label": "Secuencia con deleción ΔF508",
            "info": CFTR_INFO,
        },
        "huntington": {
            "disease_id": "huntington",
            "normal": HTT_NORMAL,
            "mutant_intermediate": HTT_INTERMEDIATE,
            "mutant_pathological": HTT_PATHOLOGICAL,
            "info": HTT_INFO,
        },
    }

    if disease_id not in refs:
        return jsonify({"error": "Enfermedad no encontrada."}), 404

    return jsonify(refs[disease_id])


@app.route("/api/analysis/analyze", methods=["POST"])
@require_auth
def analyze_sequence():
    """
    Analyze a DNA sequence for disease-causing mutations.

    Expects JSON body:
    {
        "disease_id": "sickle-cell" | "cystic-fibrosis" | "huntington",
        "sequence": "ATGGTGCATCTG..."
    }
    """
    data = request.get_json()

    if not data:
        return jsonify({"error": "Se requiere un cuerpo JSON con la secuencia."}), 400

    disease_id = data.get("disease_id", "").strip()
    sequence = data.get("sequence", "").strip()

    if not disease_id:
        return jsonify({"error": "Se requiere el identificador de la enfermedad (disease_id)."}), 400

    if not sequence:
        return jsonify({"error": "Se requiere una secuencia de ADN para el análisis."}), 400

    if len(sequence) < 10:
        return jsonify({"error": "La secuencia es demasiado corta. Ingresa al menos 10 nucleótidos."}), 400

    # Dispatch to the appropriate analyzer
    try:
        if disease_id == "sickle-cell":
            result = analyze_hbb(sequence)
        elif disease_id == "cystic-fibrosis":
            result = analyze_cftr(sequence)
        elif disease_id == "huntington":
            result = count_cag_repeats(sequence)
        else:
            return jsonify({"error": f"Enfermedad '{disease_id}' no soportada."}), 400

        return jsonify(result)

    except Exception as e:
        # Log the real error server-side, return generic message to user
        app.logger.error(f"Analysis error for {disease_id}: {e}")
        return jsonify({"error": "Error al procesar el análisis. Verifica la secuencia e intenta de nuevo."}), 500


# ── Entry point ──────────────────────────────────────────────────

if __name__ == "__main__":
    app.run(
        host="0.0.0.0",
        port=Config.FLASK_PORT,
        debug=(Config.FLASK_ENV == "development"),
    )
