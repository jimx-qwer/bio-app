/**
 * Local analysis engine — runs in the browser when the Flask backend is unavailable.
 * Implements the same algorithms as the backend for demo/testing purposes.
 */

/* ================================================================ */
/*  Reference Sequences                                              */
/* ================================================================ */

const HBB_NORMAL =
  'ATGGTGCATCTGACTCCTGAGGAGAAGTCTGCCGTTACTGCCCTGTGGGGCAAGGTG' +
  'AACGTGGATGAAGTTGGTGGTGAGGCCCTGGGCAG'

const HBB_MUTANT =
  'ATGGTGCATCTGACTCCTGTGGAGAAGTCTGCCGTTACTGCCCTGTGGGGCAAGGTG' +
  'AACGTGGATGAAGTTGGTGGTGAGGCCCTGGGCAG'

const CFTR_NORMAL =
  'ATCATCTTTGGTGTTTCCTATGATGAATATAGATACAGAAGCGTCATCAAAGCATGCC' +
  'AACTAGAAGAGGATACTTCAAAGCATTCAAACCTATATTGAAGGAAGATGGTTCTTAC'

const CFTR_MUTANT =
  'ATCATCTTTGGTGTTTCCTATGATGAATATAGATACAGAAGCGTCAAAGCATGCC' +
  'AACTAGAAGAGGATACTTCAAAGCATTCAAACCTATATTGAAGGAAGATGGTTCTTAC'

function generateHTT(repeats: number): string {
  const prefix = 'ATGGCGACCCTGGAAAAGCTGATGAAGGCCTTCGAGTCCCTCAAGTCCTTC'
  const suffix = 'CAACAGCCGCCACCGCCGCCGCCGCCGCCGCCGCCTCCTCAGCTTCCTCAG'
  return prefix + 'CAG'.repeat(repeats) + suffix
}

export const REFERENCE_SEQUENCES: Record<string, { normal: string; mutant: string; mutant2?: string }> = {
  'sickle-cell': { normal: HBB_NORMAL, mutant: HBB_MUTANT },
  'cystic-fibrosis': { normal: CFTR_NORMAL, mutant: CFTR_MUTANT },
  'huntington': {
    normal: generateHTT(18),
    mutant: generateHTT(30),
    mutant2: generateHTT(45),
  },
}

/* ================================================================ */
/*  Codon Table                                                      */
/* ================================================================ */

const CODON_TABLE: Record<string, string> = {
  TTT: 'Phe', TTC: 'Phe', TTA: 'Leu', TTG: 'Leu',
  CTT: 'Leu', CTC: 'Leu', CTA: 'Leu', CTG: 'Leu',
  ATT: 'Ile', ATC: 'Ile', ATA: 'Ile', ATG: 'Met',
  GTT: 'Val', GTC: 'Val', GTA: 'Val', GTG: 'Val',
  TCT: 'Ser', TCC: 'Ser', TCA: 'Ser', TCG: 'Ser',
  CCT: 'Pro', CCC: 'Pro', CCA: 'Pro', CCG: 'Pro',
  ACT: 'Thr', ACC: 'Thr', ACA: 'Thr', ACG: 'Thr',
  GCT: 'Ala', GCC: 'Ala', GCA: 'Ala', GCG: 'Ala',
  TAT: 'Tyr', TAC: 'Tyr', TAA: 'Stop', TAG: 'Stop',
  CAT: 'His', CAC: 'His', CAA: 'Gln', CAG: 'Gln',
  AAT: 'Asn', AAC: 'Asn', AAA: 'Lys', AAG: 'Lys',
  GAT: 'Asp', GAC: 'Asp', GAA: 'Glu', GAG: 'Glu',
  TGT: 'Cys', TGC: 'Cys', TGA: 'Stop', TGG: 'Trp',
  CGT: 'Arg', CGC: 'Arg', CGA: 'Arg', CGG: 'Arg',
  AGT: 'Ser', AGC: 'Ser', AGA: 'Arg', AGG: 'Arg',
  GGT: 'Gly', GGC: 'Gly', GGA: 'Gly', GGG: 'Gly',
}

function translateCodon(codon: string): string {
  return CODON_TABLE[codon.toUpperCase()] || '???'
}

/* ================================================================ */
/*  Sequence cleaning                                                */
/* ================================================================ */

function cleanSequence(seq: string): string {
  return seq
    .split('\n')
    .filter((line) => !line.startsWith('>'))
    .join('')
    .replace(/[^ATCGatcg]/g, '')
    .toUpperCase()
}

/* ================================================================ */
/*  Needleman-Wunsch alignment                                       */
/* ================================================================ */

function needlemanWunsch(seq1: string, seq2: string) {
  const MATCH = 2, MISMATCH = -1, GAP = -2
  const n = seq1.length, m = seq2.length

  // Scoring matrix
  const S: number[][] = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0))
  for (let i = 0; i <= n; i++) S[i][0] = i * GAP
  for (let j = 0; j <= m; j++) S[0][j] = j * GAP

  for (let i = 1; i <= n; i++) {
    for (let j = 1; j <= m; j++) {
      const diag = S[i - 1][j - 1] + (seq1[i - 1] === seq2[j - 1] ? MATCH : MISMATCH)
      const up = S[i - 1][j] + GAP
      const left = S[i][j - 1] + GAP
      S[i][j] = Math.max(diag, up, left)
    }
  }

  // Traceback
  const a1: string[] = [], a2: string[] = []
  let i = n, j = m

  while (i > 0 || j > 0) {
    if (i > 0 && j > 0) {
      const s = seq1[i - 1] === seq2[j - 1] ? MATCH : MISMATCH
      if (S[i][j] === S[i - 1][j - 1] + s) {
        a1.push(seq1[i - 1]); a2.push(seq2[j - 1])
        i--; j--; continue
      }
    }
    if (i > 0 && S[i][j] === S[i - 1][j] + GAP) {
      a1.push(seq1[i - 1]); a2.push('-')
      i--
    } else {
      a1.push('-'); a2.push(seq2[j - 1])
      j--
    }
  }

  a1.reverse(); a2.reverse()
  const alignedRef = a1.join(''), alignedQuery = a2.join('')

  // Comparison
  const comparison: string[] = []
  const differences: Array<{
    position: number; type: string; reference: string; query: string; description: string
  }> = []

  for (let k = 0; k < alignedRef.length; k++) {
    const r = alignedRef[k], q = alignedQuery[k]
    if (r === q) {
      comparison.push('|')
    } else if (r === '-') {
      comparison.push(' ')
      differences.push({
        position: k, type: 'inserción', reference: '-', query: q,
        description: `Inserción de '${q}' en posición ${k + 1}`,
      })
    } else if (q === '-') {
      comparison.push(' ')
      differences.push({
        position: k, type: 'deleción', reference: r, query: '-',
        description: `Deleción de '${r}' en posición ${k + 1}`,
      })
    } else {
      comparison.push('X')
      differences.push({
        position: k, type: 'sustitución', reference: r, query: q,
        description: `Sustitución ${r}→${q} en posición ${k + 1}`,
      })
    }
  }

  const compStr = comparison.join('')
  const matches = compStr.split('|').length - 1
  const total = compStr.length

  return {
    aligned_reference: alignedRef,
    aligned_query: alignedQuery,
    comparison: compStr,
    score: S[n][m],
    identity_percent: total > 0 ? Math.round((matches / total) * 10000) / 100 : 0,
    total_length: total,
    matches,
    mismatches: compStr.split('X').length - 1,
    gaps: compStr.split(' ').length - 1,
    differences,
  }
}

/* ================================================================ */
/*  Disease-specific analyzers                                       */
/* ================================================================ */

function analyzeHBB(sequence: string) {
  const seq = cleanSequence(sequence)
  const ref = HBB_NORMAL
  const alignment = needlemanWunsch(ref, seq)

  let mutationFound = false
  let mutationDetails: Record<string, unknown> | null = null

  // Check codon 7 in reading frame = "codon 6" in mature beta-globin protein
  // The GAG→GTG change is at nucleotide positions 18-20 (0-indexed)
  if (seq.length >= 21) {
    const userCodon = seq.substring(18, 21)
    const refCodon = ref.substring(18, 21)

    if (userCodon !== refCodon) {
      mutationFound = true
      const isSickle = userCodon === 'GTG'
      mutationDetails = {
        detected: true,
        is_sickle_cell_mutation: isSickle,
        position: 6,
        reference_codon: refCodon,
        query_codon: userCodon,
        reference_amino_acid: translateCodon(refCodon),
        query_amino_acid: translateCodon(userCodon),
        notation: isSickle ? 'c.20A>T (p.Glu6Val / E6V)' : `p.Glu6${translateCodon(userCodon)}`,
        interpretation: isSickle
          ? 'Se detectó la mutación E6V característica de la Anemia Falciforme. ' +
            'El codón GAG (Ácido Glutámico) ha sido sustituido por GTG (Valina) ' +
            'en la posición 6 de la cadena beta de la hemoglobina.'
          : `Se detectó una variante en el codón 6: ${refCodon} → ${userCodon}.`,
      }
    }
  }

  return {
    disease_id: 'sickle-cell',
    gene_info: {
      gene: 'HBB', gene_name: 'Beta-globina',
      disease: 'Anemia Falciforme',
      mutation_type: 'Sustitución puntual',
      inheritance: 'Autosómica recesiva',
    },
    alignment,
    mutation_found: mutationFound,
    mutation_details: mutationDetails,
    summary: mutationFound && mutationDetails?.is_sickle_cell_mutation
      ? { status: 'mutacion_detectada', title: 'Mutación de Anemia Falciforme detectada', message: String(mutationDetails.interpretation) }
      : mutationFound
        ? { status: 'variante', title: 'Variante detectada', message: String(mutationDetails?.interpretation || '') }
        : { status: 'normal', title: 'Secuencia normal', message: `No se detectó la mutación E6V. Identidad: ${alignment.identity_percent}%.` },
  }
}

function analyzeCFTR(sequence: string) {
  const seq = cleanSequence(sequence)
  const ref = CFTR_NORMAL
  const alignment = needlemanWunsch(ref, seq)

  let mutationFound = false
  let mutationDetails: Record<string, unknown> | null = null
  const lenDiff = ref.length - seq.length
  const hasDeletion = lenDiff >= 3 && alignment.gaps >= 3

  if (hasDeletion) {
    mutationFound = true
    mutationDetails = {
      detected: true,
      is_df508: true,
      deletion_position: 51,
      deleted_nucleotides: 'ATC',
      deletion_length: 3,
      amino_acid_lost: 'Fenilalanina (Phe, F)',
      notation: 'c.1521_1523delCTT (p.Phe508del / ΔF508)',
      interpretation:
        'Se detectó la deleción ΔF508, la mutación más común en Fibrosis Quística. ' +
        'La pérdida de 3 nucleótidos elimina la fenilalanina en la posición 508 ' +
        'de la proteína CFTR, causando un plegamiento incorrecto.',
    }
  } else if (alignment.mismatches > 0) {
    mutationFound = true
    mutationDetails = {
      detected: true,
      is_df508: false,
      other_variants: alignment.mismatches,
      interpretation: `Se encontraron ${alignment.mismatches} variante(s) respecto a la referencia.`,
    }
  }

  return {
    disease_id: 'cystic-fibrosis',
    gene_info: {
      gene: 'CFTR',
      gene_name: 'Regulador de Conductancia Transmembrana de Fibrosis Quística',
      disease: 'Fibrosis Quística',
      mutation_type: 'Deleción',
      inheritance: 'Autosómica recesiva',
    },
    alignment,
    mutation_found: mutationFound,
    mutation_details: mutationDetails,
    summary: mutationFound && mutationDetails?.is_df508
      ? { status: 'mutacion_detectada', title: 'Deleción ΔF508 detectada', message: String(mutationDetails.interpretation) }
      : mutationFound
        ? { status: 'variante', title: 'Variante detectada', message: String(mutationDetails?.interpretation || '') }
        : { status: 'normal', title: 'Secuencia normal', message: `No se detectó la deleción ΔF508. Identidad: ${alignment.identity_percent}%.` },
  }
}

function analyzeHTT(sequence: string) {
  const seq = cleanSequence(sequence)

  // Count CAG repeats
  const matches = [...seq.matchAll(/(CAG)+/g)]
  let longestCount = 0
  const allTracts: Array<{ start: number; end: number; count: number }> = []

  for (const m of matches) {
    const count = m[0].length / 3
    const start = m.index ?? 0
    allTracts.push({ start, end: start + m[0].length, count })
    if (count > longestCount) longestCount = count
  }

  // Classify
  let category: string, label: string, riskLevel: string, color: string, description: string

  if (longestCount <= 26) {
    category = 'normal'; label = 'Normal'; riskLevel = 'bajo'; color = '#38a169'
    description = `Se detectaron ${longestCount} repeticiones CAG. Este número está dentro del rango normal (≤26). No se asocia con la Enfermedad de Huntington.`
  } else if (longestCount <= 35) {
    category = 'intermedio'; label = 'Intermedio'; riskLevel = 'moderado'; color = '#d69e2e'
    description = `Se detectaron ${longestCount} repeticiones CAG. Rango intermedio (27-35). La persona no desarrollará la enfermedad, pero las repeticiones podrían expandirse en la siguiente generación.`
  } else if (longestCount <= 39) {
    category = 'penetrancia_reducida'; label = 'Penetrancia reducida'; riskLevel = 'alto'; color = '#dd6b20'
    description = `Se detectaron ${longestCount} repeticiones CAG. Rango de penetrancia reducida (36-39). Existe riesgo de desarrollar la enfermedad.`
  } else {
    category = 'patologico'; label = 'Patológico'; riskLevel = 'muy alto'; color = '#e53e3e'
    description = `Se detectaron ${longestCount} repeticiones CAG. Rango patológico (≥40). Se asocia con el desarrollo de la Enfermedad de Huntington.`
  }

  return {
    disease_id: 'huntington',
    gene_info: {
      gene: 'HTT', gene_name: 'Huntingtina',
      disease: 'Enfermedad de Huntington',
      mutation_type: 'Expansión de repeticiones de trinucleótidos',
      inheritance: 'Autosómica dominante',
    },
    cag_count: longestCount,
    classification: { category, label, risk_level: riskLevel, color, description },
    all_tracts: allTracts,
    longest_tract: allTracts.find((t) => t.count === longestCount) || null,
    sequence_length: seq.length,
    summary: { status: category, title: `Resultado: ${label}`, message: description, cag_count: longestCount, risk_level: riskLevel },
  }
}

/* ================================================================ */
/*  Public API                                                       */
/* ================================================================ */

export function analyzeLocally(diseaseId: string, sequence: string): Record<string, unknown> {
  switch (diseaseId) {
    case 'sickle-cell': return analyzeHBB(sequence)
    case 'cystic-fibrosis': return analyzeCFTR(sequence)
    case 'huntington': return analyzeHTT(sequence)
    default: throw new Error(`Enfermedad no soportada: ${diseaseId}`)
  }
}
