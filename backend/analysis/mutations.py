"""
Mutation detection module for specific genetic diseases.

Analyzes user-submitted sequences against known reference sequences
to detect disease-causing mutations with educational explanations.
"""

import re
from .sequences import (
    HBB_NORMAL, HBB_INFO, HBB_CODON_START, HBB_CODON_END,
    CFTR_NORMAL, CFTR_INFO, CFTR_DELETION_START, CFTR_DELETION_LENGTH,
    HTT_INFO,
    translate_codon, CODON_TABLE,
)
from .alignment import needleman_wunsch


def analyze_hbb(sequence: str) -> dict:
    """
    Analyze a sequence for the Sickle Cell Disease mutation (E6V in HBB).
    """
    sequence = clean_sequence(sequence)
    reference = HBB_NORMAL

    # Perform alignment
    alignment = needleman_wunsch(reference, sequence)

    # Check for the specific E6V mutation at codon 6
    # In the aligned sequences, find the codon 6 region
    mutation_found = False
    mutation_details = None

    # Direct codon check on the raw input (if similar length)
    if len(sequence) >= HBB_CODON_END:
        user_codon = sequence[HBB_CODON_START:HBB_CODON_END]
        ref_codon = reference[HBB_CODON_START:HBB_CODON_END]

        if user_codon != ref_codon:
            mutation_found = True
            is_sickle = user_codon.upper() == "GTG"
            mutation_details = {
                "detected": True,
                "is_sickle_cell_mutation": is_sickle,
                "position": HBB_INFO["codon_position"],
                "reference_codon": ref_codon,
                "query_codon": user_codon,
                "reference_amino_acid": translate_codon(ref_codon),
                "query_amino_acid": translate_codon(user_codon),
                "notation": HBB_INFO["mutation_notation"] if is_sickle else f"p.Glu6{translate_codon(user_codon)}",
                "interpretation": (
                    "Se detectó la mutación E6V característica de la Anemia Falciforme. "
                    "El codón GAG (Ácido Glutámico) ha sido sustituido por GTG (Valina) "
                    "en la posición 6 de la cadena beta de la hemoglobina."
                ) if is_sickle else (
                    f"Se detectó una variante en el codón 6: {ref_codon} → {user_codon}. "
                    f"Esto cambia el aminoácido de {translate_codon(ref_codon)} a {translate_codon(user_codon)}."
                ),
            }

    # Translate first 30 codons for comparison display
    ref_codons = extract_codons(reference[:90])
    query_codons = extract_codons(sequence[:90]) if len(sequence) >= 3 else []

    return {
        "disease_id": "sickle-cell",
        "gene_info": HBB_INFO,
        "alignment": alignment,
        "mutation_found": mutation_found,
        "mutation_details": mutation_details,
        "reference_codons": ref_codons,
        "query_codons": query_codons,
        "summary": build_hbb_summary(mutation_found, mutation_details, alignment),
    }


def analyze_cftr(sequence: str) -> dict:
    """
    Analyze a sequence for the Cystic Fibrosis ΔF508 mutation in CFTR.
    """
    sequence = clean_sequence(sequence)
    reference = CFTR_NORMAL

    # Perform alignment
    alignment = needleman_wunsch(reference, sequence)

    # Check for the ΔF508 deletion
    mutation_found = False
    mutation_details = None

    # The ΔF508 is a 3bp deletion — check if the sequence is 3bp shorter
    len_diff = len(reference) - len(sequence)

    # Look for the specific deletion region
    has_deletion = False
    deletion_pos = -1

    if len_diff >= 3:
        # Check if the gap occurs around the expected deletion site
        for diff in alignment["differences"]:
            if diff["type"] == "deleción" and abs(diff["position"] - CFTR_DELETION_START) < 10:
                has_deletion = True
                deletion_pos = diff["position"]
                break

    # Also do a direct substring comparison
    if not has_deletion and len_diff >= 3:
        # Compare regions before and after the expected deletion
        before = reference[:CFTR_DELETION_START]
        after = reference[CFTR_DELETION_START + CFTR_DELETION_LENGTH:]

        if sequence.startswith(before[:30]) and after[:20] in sequence:
            has_deletion = True
            deletion_pos = CFTR_DELETION_START

    if has_deletion:
        mutation_found = True
        mutation_details = {
            "detected": True,
            "is_df508": True,
            "deletion_position": deletion_pos,
            "deleted_nucleotides": reference[CFTR_DELETION_START:CFTR_DELETION_START + 3],
            "deletion_length": 3,
            "amino_acid_lost": CFTR_INFO["deleted_amino_acid"],
            "notation": CFTR_INFO["mutation_notation"],
            "interpretation": (
                "Se detectó la deleción ΔF508, la mutación más común en Fibrosis Quística. "
                "La pérdida de 3 nucleótidos elimina la fenilalanina en la posición 508 "
                "de la proteína CFTR, causando un plegamiento incorrecto que impide "
                "su función como canal de cloro en la membrana celular."
            ),
        }
    else:
        # Check for other differences
        other_mutations = [d for d in alignment["differences"] if d["type"] != "deleción"]
        if other_mutations:
            mutation_found = True
            mutation_details = {
                "detected": True,
                "is_df508": False,
                "other_variants": len(other_mutations),
                "interpretation": (
                    f"Se encontraron {len(other_mutations)} variante(s) respecto a la "
                    "secuencia de referencia, pero no corresponden a la deleción ΔF508 clásica."
                ),
            }

    return {
        "disease_id": "cystic-fibrosis",
        "gene_info": CFTR_INFO,
        "alignment": alignment,
        "mutation_found": mutation_found,
        "mutation_details": mutation_details,
        "summary": build_cftr_summary(mutation_found, mutation_details, alignment),
    }


def count_cag_repeats(sequence: str) -> dict:
    """
    Count CAG trinucleotide repeats in a sequence (for Huntington Disease analysis).
    """
    sequence = clean_sequence(sequence)

    # Find all CAG repeat tracts
    pattern = r"(CAG)+"
    matches = list(re.finditer(pattern, sequence.upper()))

    # Find the longest tract
    longest_tract = None
    longest_count = 0

    tracts = []
    for m in matches:
        count = (m.end() - m.start()) // 3
        tract_info = {
            "start": m.start(),
            "end": m.end(),
            "count": count,
            "sequence_fragment": m.group(),
        }
        tracts.append(tract_info)
        if count > longest_count:
            longest_count = count
            longest_tract = tract_info

    # Classify the result
    classification = classify_cag_count(longest_count)

    return {
        "disease_id": "huntington",
        "gene_info": HTT_INFO,
        "cag_count": longest_count,
        "classification": classification,
        "all_tracts": tracts,
        "longest_tract": longest_tract,
        "sequence_length": len(sequence),
        "summary": build_htt_summary(longest_count, classification),
    }


def classify_cag_count(count: int) -> dict:
    """Classify a CAG repeat count according to clinical thresholds."""
    thresholds = HTT_INFO["thresholds"]

    if count <= thresholds["normal"]["max"]:
        return {
            "category": "normal",
            "label": thresholds["normal"]["label"],
            "risk_level": "bajo",
            "color": "#38a169",
            "description": (
                f"Se detectaron {count} repeticiones CAG. "
                "Este número está dentro del rango normal (≤26). "
                "No se asocia con la Enfermedad de Huntington."
            ),
        }
    elif count <= thresholds["intermedio"]["max"]:
        return {
            "category": "intermedio",
            "label": thresholds["intermedio"]["label"],
            "risk_level": "moderado",
            "color": "#d69e2e",
            "description": (
                f"Se detectaron {count} repeticiones CAG. "
                "Este número está en el rango intermedio (27-35). "
                "La persona no desarrollará la enfermedad, pero "
                "las repeticiones podrían expandirse en la siguiente generación."
            ),
        }
    elif count <= thresholds["penetrancia_reducida"]["max"]:
        return {
            "category": "penetrancia_reducida",
            "label": thresholds["penetrancia_reducida"]["label"],
            "risk_level": "alto",
            "color": "#dd6b20",
            "description": (
                f"Se detectaron {count} repeticiones CAG. "
                "Este número está en el rango de penetrancia reducida (36-39). "
                "Existe riesgo de desarrollar la enfermedad, pero no todas "
                "las personas con este número de repeticiones la manifiestan."
            ),
        }
    else:
        return {
            "category": "patologico",
            "label": thresholds["patologico"]["label"],
            "risk_level": "muy alto",
            "color": "#e53e3e",
            "description": (
                f"Se detectaron {count} repeticiones CAG. "
                "Este número está en el rango patológico (≥40). "
                "Se asocia con el desarrollo de la Enfermedad de Huntington."
            ),
        }


# ======================================================================
# Helper functions
# ======================================================================

def clean_sequence(seq: str) -> str:
    """Remove whitespace, newlines, numbers, and FASTA headers from a sequence."""
    lines = seq.strip().split("\n")
    cleaned_lines = []
    for line in lines:
        line = line.strip()
        if line.startswith(">"):
            continue  # Skip FASTA header
        # Remove non-nucleotide characters
        cleaned = re.sub(r"[^ATCGatcg]", "", line)
        cleaned_lines.append(cleaned)
    return "".join(cleaned_lines).upper()


def extract_codons(sequence: str) -> list:
    """Split a sequence into codons (groups of 3) with translation."""
    codons = []
    for i in range(0, len(sequence) - 2, 3):
        codon = sequence[i:i + 3]
        codons.append({
            "index": i // 3,
            "nucleotides": codon,
            "amino_acid": translate_codon(codon),
            "position_start": i,
        })
    return codons


def build_hbb_summary(mutation_found, mutation_details, alignment):
    """Build a human-readable summary for HBB analysis."""
    if not mutation_found:
        return {
            "status": "normal",
            "title": "Secuencia normal",
            "message": (
                "No se detectó la mutación E6V en el gen HBB. "
                "La secuencia analizada coincide con la secuencia de referencia normal "
                f"con un {alignment['identity_percent']}% de identidad."
            ),
        }

    if mutation_details and mutation_details.get("is_sickle_cell_mutation"):
        return {
            "status": "mutacion_detectada",
            "title": "Mutación de Anemia Falciforme detectada",
            "message": mutation_details["interpretation"],
        }

    return {
        "status": "variante",
        "title": "Variante detectada",
        "message": mutation_details["interpretation"] if mutation_details else "Variante sin clasificar.",
    }


def build_cftr_summary(mutation_found, mutation_details, alignment):
    """Build a human-readable summary for CFTR analysis."""
    if not mutation_found:
        return {
            "status": "normal",
            "title": "Secuencia normal",
            "message": (
                "No se detectó la deleción ΔF508 en el gen CFTR. "
                f"Identidad con la referencia: {alignment['identity_percent']}%."
            ),
        }

    if mutation_details and mutation_details.get("is_df508"):
        return {
            "status": "mutacion_detectada",
            "title": "Deleción ΔF508 detectada",
            "message": mutation_details["interpretation"],
        }

    return {
        "status": "variante",
        "title": "Variante detectada",
        "message": mutation_details["interpretation"] if mutation_details else "Variante sin clasificar.",
    }


def build_htt_summary(cag_count, classification):
    """Build a human-readable summary for HTT analysis."""
    return {
        "status": classification["category"],
        "title": f"Resultado: {classification['label']}",
        "message": classification["description"],
        "cag_count": cag_count,
        "risk_level": classification["risk_level"],
    }
