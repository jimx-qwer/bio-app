"""
Sequence alignment module for educational bioinformatics analysis.

Implements a simplified Needleman-Wunsch global alignment algorithm
suitable for comparing student-submitted sequences against reference
sequences to identify mutations.
"""


def needleman_wunsch(seq1: str, seq2: str, match=2, mismatch=-1, gap=-2):
    """
    Perform global sequence alignment using the Needleman-Wunsch algorithm.

    Args:
        seq1: First sequence (typically the reference / normal).
        seq2: Second sequence (typically the query / student input).
        match: Score for matching nucleotides.
        mismatch: Penalty for mismatching nucleotides.
        gap: Penalty for introducing a gap.

    Returns:
        Dictionary with aligned sequences, score, and alignment details.
    """
    seq1 = seq1.upper().strip()
    seq2 = seq2.upper().strip()

    n = len(seq1)
    m = len(seq2)

    # Initialize scoring matrix
    score_matrix = [[0] * (m + 1) for _ in range(n + 1)]
    for i in range(n + 1):
        score_matrix[i][0] = i * gap
    for j in range(m + 1):
        score_matrix[0][j] = j * gap

    # Fill scoring matrix
    for i in range(1, n + 1):
        for j in range(1, m + 1):
            diag = score_matrix[i - 1][j - 1] + (
                match if seq1[i - 1] == seq2[j - 1] else mismatch
            )
            up = score_matrix[i - 1][j] + gap
            left = score_matrix[i][j - 1] + gap
            score_matrix[i][j] = max(diag, up, left)

    # Traceback
    aligned1 = []
    aligned2 = []
    i, j = n, m

    while i > 0 or j > 0:
        if i > 0 and j > 0:
            current = score_matrix[i][j]
            diag = score_matrix[i - 1][j - 1]
            s = match if seq1[i - 1] == seq2[j - 1] else mismatch

            if current == diag + s:
                aligned1.append(seq1[i - 1])
                aligned2.append(seq2[j - 1])
                i -= 1
                j -= 1
                continue

        if i > 0 and score_matrix[i][j] == score_matrix[i - 1][j] + gap:
            aligned1.append(seq1[i - 1])
            aligned2.append("-")
            i -= 1
        else:
            aligned1.append("-")
            aligned2.append(seq2[j - 1])
            j -= 1

    aligned1.reverse()
    aligned2.reverse()

    aligned_ref = "".join(aligned1)
    aligned_query = "".join(aligned2)

    # Build comparison string and collect differences
    comparison = []
    differences = []

    for idx in range(len(aligned_ref)):
        r = aligned_ref[idx]
        q = aligned_query[idx]

        if r == q:
            comparison.append("|")
        elif r == "-":
            comparison.append(" ")
            differences.append({
                "position": idx,
                "type": "inserción",
                "reference": "-",
                "query": q,
                "description": f"Inserción de '{q}' en posición {idx + 1}",
            })
        elif q == "-":
            comparison.append(" ")
            differences.append({
                "position": idx,
                "type": "deleción",
                "reference": r,
                "query": "-",
                "description": f"Deleción de '{r}' en posición {idx + 1}",
            })
        else:
            comparison.append("X")
            differences.append({
                "position": idx,
                "type": "sustitución",
                "reference": r,
                "query": q,
                "description": f"Sustitución {r}→{q} en posición {idx + 1}",
            })

    comparison_str = "".join(comparison)

    # Calculate statistics
    matches = comparison_str.count("|")
    total = len(comparison_str)
    identity = round((matches / total) * 100, 2) if total > 0 else 0

    return {
        "aligned_reference": aligned_ref,
        "aligned_query": aligned_query,
        "comparison": comparison_str,
        "score": score_matrix[n][m],
        "identity_percent": identity,
        "total_length": total,
        "matches": matches,
        "mismatches": comparison_str.count("X"),
        "gaps": comparison_str.count(" "),
        "differences": differences,
    }


def quick_compare(seq1: str, seq2: str):
    """
    Quick comparison without full alignment — for sequences of similar length.
    Compares position by position after trimming to the shorter length.

    Returns a list of differences found.
    """
    seq1 = seq1.upper().strip()
    seq2 = seq2.upper().strip()

    min_len = min(len(seq1), len(seq2))
    differences = []

    for i in range(min_len):
        if seq1[i] != seq2[i]:
            differences.append({
                "position": i,
                "type": "sustitución",
                "reference": seq1[i],
                "query": seq2[i],
            })

    # Handle length differences
    if len(seq1) > len(seq2):
        for i in range(min_len, len(seq1)):
            differences.append({
                "position": i,
                "type": "deleción",
                "reference": seq1[i],
                "query": "-",
            })
    elif len(seq2) > len(seq1):
        for i in range(min_len, len(seq2)):
            differences.append({
                "position": i,
                "type": "inserción",
                "reference": "-",
                "query": seq2[i],
            })

    return differences
