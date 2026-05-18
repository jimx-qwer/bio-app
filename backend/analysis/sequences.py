"""
Reference sequences for educational genetic disease analysis.

These are simplified, representative fragments of real human gene sequences,
designed for educational purposes. They contain the key regions where
disease-causing mutations occur.

IMPORTANT: These sequences are for educational use only and should NOT
be used for clinical diagnosis.
"""

# ======================================================================
# HBB — Beta-globin gene (Sickle Cell Disease)
# Region: Exon 1, codons 1-30 (90 nucleotides)
# The E6V mutation occurs at codon 6: GAG (Glu) → GTG (Val)
# ======================================================================

HBB_NORMAL = (
    "ATGGTGCATCTGACTCCTGAGGAGAAGTCTGCCGTTACTGCCCTGTGGGGCAAGGTG"
    "AACGTGGATGAAGTTGGTGGTGAGGCCCTGGGCAG"
)

HBB_MUTANT_SICKLE = (
    "ATGGTGCATCTGACTCCTGTGGAGAAGTCTGCCGTTACTGCCCTGTGGGGCAAGGTG"
    "AACGTGGATGAAGTTGGTGGTGAGGCCCTGGGCAG"
)
#                            ^^ Position 20: GAG→GTG (codon 6, E6V)

HBB_MUTATION_POSITION = 19  # 0-indexed position of the A→T change
HBB_CODON_START = 18        # Start of codon 6 (0-indexed)
HBB_CODON_END = 21          # End of codon 6 (exclusive)

HBB_INFO = {
    "gene": "HBB",
    "gene_name": "Beta-globina",
    "disease": "Anemia Falciforme",
    "mutation_type": "Sustitución puntual",
    "mutation_notation": "c.20A>T (p.Glu6Val / E6V)",
    "normal_codon": "GAG",
    "mutant_codon": "GTG",
    "normal_amino_acid": "Ácido Glutámico (Glu, E)",
    "mutant_amino_acid": "Valina (Val, V)",
    "codon_position": 6,
    "clinical_significance": (
        "La sustitución de ácido glutámico por valina en la posición 6 "
        "de la cadena beta de la hemoglobina causa la polimerización de "
        "la hemoglobina S en condiciones de baja oxigenación, deformando "
        "los glóbulos rojos en forma de hoz."
    ),
    "inheritance": "Autosómica recesiva",
}


# ======================================================================
# CFTR — Cystic Fibrosis Transmembrane Conductance Regulator
# Region: Exon 10, around position 507-508
# The ΔF508 mutation is a 3-nucleotide deletion (CTT) removing Phe508
# ======================================================================

CFTR_NORMAL = (
    "ATCATCTTTGGTGTTTCCTATGATGAATATAGATACAGAAGCGTCATCAAAGCATGCC"
    "AACTAGAAGAGGATACTTCAAAGCATTCAAACCTATATTGAAGGAAGATGGTTCTTAC"
)

CFTR_MUTANT_DF508 = (
    "ATCATCTTTGGTGTTTCCTATGATGAATATAGATACAGAAGCGTCAAAGCATGCC"
    "AACTAGAAGAGGATACTTCAAAGCATTCAAACCTATATTGAAGGAAGATGGTTCTTAC"
)
# The deletion removes "ATC" at position 51-53 (representing the CTT/ATC
# on coding strand that encodes Phe508)

CFTR_DELETION_START = 51    # 0-indexed start of deletion in normal seq
CFTR_DELETION_LENGTH = 3    # 3 nucleotides deleted

CFTR_INFO = {
    "gene": "CFTR",
    "gene_name": "Regulador de Conductancia Transmembrana de Fibrosis Quística",
    "disease": "Fibrosis Quística",
    "mutation_type": "Deleción",
    "mutation_notation": "c.1521_1523delCTT (p.Phe508del / ΔF508)",
    "deleted_nucleotides": "ATC",
    "deleted_amino_acid": "Fenilalanina (Phe, F)",
    "amino_acid_position": 508,
    "clinical_significance": (
        "La deleción de 3 nucleótidos elimina la fenilalanina en la "
        "posición 508 de la proteína CFTR. Esto causa un plegamiento "
        "incorrecto de la proteína, que es degradada antes de llegar "
        "a la membrana celular, afectando el transporte de cloro y "
        "generando secreciones mucosas espesas."
    ),
    "inheritance": "Autosómica recesiva",
    "prevalence": "Mutación más común en Fibrosis Quística (~70% de los casos)",
}


# ======================================================================
# HTT — Huntingtin gene (Huntington Disease)
# Region: Exon 1, CAG repeat tract
# Normal: 10-35 CAG repeats / Pathological: 36+ repeats
# ======================================================================

def generate_htt_sequence(cag_repeats: int) -> str:
    """Generate a simplified HTT exon 1 sequence with a given CAG repeat count."""
    prefix = "ATGGCGACCCTGGAAAAGCTGATGAAGGCCTTCGAGTCCCTCAAGTCCTTC"
    suffix = "CAACAGCCGCCACCGCCGCCGCCGCCGCCGCCGCCTCCTCAGCTTCCTCAG"
    return prefix + ("CAG" * cag_repeats) + suffix


HTT_NORMAL = generate_htt_sequence(18)       # 18 repeats — normal
HTT_INTERMEDIATE = generate_htt_sequence(30) # 30 repeats — intermediate
HTT_PATHOLOGICAL = generate_htt_sequence(45) # 45 repeats — pathological

HTT_INFO = {
    "gene": "HTT",
    "gene_name": "Huntingtina",
    "disease": "Enfermedad de Huntington",
    "mutation_type": "Expansión de repeticiones de trinucleótidos",
    "trinucleotide": "CAG",
    "amino_acid_encoded": "Glutamina (Gln, Q)",
    "thresholds": {
        "normal": {"min": 0, "max": 26, "label": "Normal"},
        "intermedio": {"min": 27, "max": 35, "label": "Intermedio"},
        "penetrancia_reducida": {"min": 36, "max": 39, "label": "Penetrancia reducida"},
        "patologico": {"min": 40, "max": 999, "label": "Patológico"},
    },
    "clinical_significance": (
        "La expansión anormal de repeticiones CAG en el gen HTT produce "
        "una proteína huntingtina con un tracto de poliglutamina extendido. "
        "Esto causa la acumulación de agregados proteicos tóxicos en las "
        "neuronas, provocando neurodegeneración progresiva que afecta "
        "el movimiento, la cognición y el comportamiento."
    ),
    "inheritance": "Autosómica dominante",
    "anticipation": (
        "Las repeticiones CAG tienden a expandirse en generaciones "
        "sucesivas (anticipación genética), especialmente en la "
        "transmisión paterna."
    ),
}


# ======================================================================
# Codon table (standard genetic code) for translation
# ======================================================================

CODON_TABLE = {
    "TTT": "Phe", "TTC": "Phe", "TTA": "Leu", "TTG": "Leu",
    "CTT": "Leu", "CTC": "Leu", "CTA": "Leu", "CTG": "Leu",
    "ATT": "Ile", "ATC": "Ile", "ATA": "Ile", "ATG": "Met",
    "GTT": "Val", "GTC": "Val", "GTA": "Val", "GTG": "Val",
    "TCT": "Ser", "TCC": "Ser", "TCA": "Ser", "TCG": "Ser",
    "CCT": "Pro", "CCC": "Pro", "CCA": "Pro", "CCG": "Pro",
    "ACT": "Thr", "ACC": "Thr", "ACA": "Thr", "ACG": "Thr",
    "GCT": "Ala", "GCC": "Ala", "GCA": "Ala", "GCG": "Ala",
    "TAT": "Tyr", "TAC": "Tyr", "TAA": "Stop", "TAG": "Stop",
    "CAT": "His", "CAC": "His", "CAA": "Gln", "CAG": "Gln",
    "AAT": "Asn", "AAC": "Asn", "AAA": "Lys", "AAG": "Lys",
    "GAT": "Asp", "GAC": "Asp", "GAA": "Glu", "GAG": "Glu",
    "TGT": "Cys", "TGC": "Cys", "TGA": "Stop", "TGG": "Trp",
    "CGT": "Arg", "CGC": "Arg", "CGA": "Arg", "CGG": "Arg",
    "AGT": "Ser", "AGC": "Ser", "AGA": "Arg", "AGG": "Arg",
    "GGT": "Gly", "GGC": "Gly", "GGA": "Gly", "GGG": "Gly",
}


def translate_codon(codon: str) -> str:
    """Translate a 3-nucleotide codon to its amino acid abbreviation."""
    return CODON_TABLE.get(codon.upper(), "???")
