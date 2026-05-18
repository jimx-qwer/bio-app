import GeneticVisualizer from './GeneticVisualizer'

interface AnalysisResultsProps {
  results: Record<string, unknown>
  diseaseId: string
}

export default function AnalysisResults({ results, diseaseId }: AnalysisResultsProps) {
  const summary = results.summary as Record<string, string> | undefined

  if (diseaseId === 'huntington') {
    return <HuntingtonResults results={results} />
  }

  // HBB or CFTR results
  const mutationFound = results.mutation_found as boolean
  const mutationDetails = results.mutation_details as Record<string, unknown> | null
  const alignment = results.alignment as Record<string, unknown> | undefined

  const statusColor = !mutationFound
    ? 'success'
    : summary?.status === 'mutacion_detectada'
      ? 'error'
      : 'warning'

  return (
    <div className="results-panel fade-in">
      {/* Main result card */}
      <div className="result-card result-card-full">
        <div className="result-header">
          <div className={`result-icon ${statusColor}`}>
            {statusColor === 'success' ? (
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6L9 17l-5-5" /></svg>
            ) : statusColor === 'error' ? (
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><line x1="15" y1="9" x2="9" y2="15" /><line x1="9" y1="9" x2="15" y2="15" /></svg>
            ) : (
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" /><line x1="12" y1="9" x2="12" y2="13" /><line x1="12" y1="17" x2="12.01" y2="17" /></svg>
            )}
          </div>
          <div>
            <div className="result-title">{summary?.title || 'Resultado del análisis'}</div>
            <div className="result-subtitle">{(results.gene_info as Record<string, string>)?.gene} — {(results.gene_info as Record<string, string>)?.disease}</div>
          </div>
        </div>
        <div className="result-body">
          <p>{summary?.message}</p>
        </div>
      </div>

      {/* Alignment stats */}
      {alignment && (
        <div className="result-card">
          <div className="result-header">
            <div className="result-icon info">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 3v18h18" /><path d="M7 16l4-8 4 5 4-10" /></svg>
            </div>
            <div className="result-title">Estadísticas del alineamiento</div>
          </div>
          <div>
            <div className="stat-row">
              <span className="stat-label">Identidad</span>
              <span className="stat-value">{String(alignment.identity_percent)}%</span>
            </div>
            <div className="stat-row">
              <span className="stat-label">Coincidencias</span>
              <span className="stat-value">{String(alignment.matches)}</span>
            </div>
            <div className="stat-row">
              <span className="stat-label">Sustituciones</span>
              <span className="stat-value">{String(alignment.mismatches)}</span>
            </div>
            <div className="stat-row">
              <span className="stat-label">Gaps</span>
              <span className="stat-value">{String(alignment.gaps)}</span>
            </div>
            <div className="stat-row">
              <span className="stat-label">Longitud del alineamiento</span>
              <span className="stat-value">{String(alignment.total_length)} nt</span>
            </div>
          </div>
        </div>
      )}

      {/* Mutation details */}
      {mutationDetails && (
        <div className="result-card">
          <div className="result-header">
            <div className={`result-icon ${mutationFound ? 'error' : 'success'}`}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8" /><path d="M21 21l-4.35-4.35" /><path d="M11 8v6" /><path d="M8 11h6" /></svg>
            </div>
            <div className="result-title">Detalles de la mutación</div>
          </div>
          <div>
            {(mutationDetails.reference_codon as string) && (
              <>
                <div className="stat-row">
                  <span className="stat-label">Codón de referencia</span>
                  <span className="stat-value" style={{ fontFamily: "'Courier New', monospace" }}>
                    {String(mutationDetails.reference_codon)} ({String(mutationDetails.reference_amino_acid)})
                  </span>
                </div>
                <div className="stat-row">
                  <span className="stat-label">Codón encontrado</span>
                  <span className="stat-value" style={{ fontFamily: "'Courier New', monospace", color: 'var(--color-error-600)' }}>
                    {String(mutationDetails.query_codon)} ({String(mutationDetails.query_amino_acid)})
                  </span>
                </div>
              </>
            )}
            {(mutationDetails.notation as string) && (
              <div className="stat-row">
                <span className="stat-label">Notación</span>
                <span className="stat-value">{String(mutationDetails.notation)}</span>
              </div>
            )}
            {(mutationDetails.deletion_length as number) && (
              <>
                <div className="stat-row">
                  <span className="stat-label">Tipo</span>
                  <span className="stat-value">Deleción de {String(mutationDetails.deletion_length)} nucleótidos</span>
                </div>
                <div className="stat-row">
                  <span className="stat-label">Nucleótidos eliminados</span>
                  <span className="stat-value" style={{ fontFamily: "'Courier New', monospace", color: 'var(--color-error-600)' }}>
                    {String(mutationDetails.deleted_nucleotides)}
                  </span>
                </div>
                <div className="stat-row">
                  <span className="stat-label">Aminoácido perdido</span>
                  <span className="stat-value">{String(mutationDetails.amino_acid_lost)}</span>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* Graphical Mutation Visualization */}
      <div className="result-card result-card-full">
        <GeneticVisualizer
          diseaseId={diseaseId}
          mutationFound={mutationFound}
          mutationDetails={mutationDetails}
        />
      </div>
    </div>
  )
}


/* ======== Huntington-specific results with CAG gauge ======== */

function HuntingtonResults({ results }: { results: Record<string, unknown> }) {
  const cagCount = results.cag_count as number
  const classification = results.classification as Record<string, string>
  const summary = results.summary as Record<string, string>
  const allTracts = results.all_tracts as Array<Record<string, unknown>> | undefined

  // Map count to bar width (max 60 for gauge display)
  const maxDisplay = 60
  const barPercent = Math.min((cagCount / maxDisplay) * 100, 100)

  return (
    <div className="results-panel fade-in">
      {/* Main CAG result */}
      <div className="result-card result-card-full">
        <div className="result-header">
          <div className={`result-icon ${classification.risk_level === 'bajo' ? 'success' : classification.risk_level === 'moderado' ? 'warning' : 'error'}`}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 3v18h18" /><path d="M7 16l4-8 4 5 4-10" />
            </svg>
          </div>
          <div>
            <div className="result-title">{summary.title}</div>
            <div className="result-subtitle">Gen HTT — Enfermedad de Huntington</div>
          </div>
        </div>

        {/* CAG count display */}
        <div className="cag-count-display">
          <div className="cag-count-number" style={{ color: classification.color }}>
            {cagCount}
          </div>
          <div className="cag-count-label">repeticiones CAG detectadas</div>
        </div>

        {/* CAG gauge bar */}
        <div className="cag-gauge">
          <div className="cag-bar-container">
            <div
              className="cag-bar-fill"
              style={{ width: `${barPercent}%`, background: classification.color }}
            >
              {cagCount}
            </div>
          </div>
          <div className="cag-thresholds">
            <span>0</span>
            <span style={{ position: 'absolute', left: `${(26/maxDisplay)*100}%` }}>26</span>
            <span style={{ position: 'absolute', left: `${(35/maxDisplay)*100}%` }}>35</span>
            <span style={{ position: 'absolute', left: `${(40/maxDisplay)*100}%` }}>40</span>
            <span>{maxDisplay}+</span>
          </div>
        </div>

        <div className="result-body" style={{ marginTop: 'var(--space-4)' }}>
          <p>{summary.message}</p>
        </div>
      </div>

      {/* Classification reference */}
      <div className="result-card">
        <div className="result-header">
          <div className="result-icon info">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><line x1="12" y1="16" x2="12" y2="12" /><line x1="12" y1="8" x2="12.01" y2="8" /></svg>
          </div>
          <div className="result-title">Clasificación de repeticiones CAG</div>
        </div>
        <div>
          <div className="stat-row">
            <span className="stat-label" style={{ color: '#38a169' }}>Normal</span>
            <span className="stat-value">≤ 26 repeticiones</span>
          </div>
          <div className="stat-row">
            <span className="stat-label" style={{ color: '#d69e2e' }}>Intermedio</span>
            <span className="stat-value">27 — 35 repeticiones</span>
          </div>
          <div className="stat-row">
            <span className="stat-label" style={{ color: '#dd6b20' }}>Penetrancia reducida</span>
            <span className="stat-value">36 — 39 repeticiones</span>
          </div>
          <div className="stat-row">
            <span className="stat-label" style={{ color: '#e53e3e' }}>Patológico</span>
            <span className="stat-value">≥ 40 repeticiones</span>
          </div>
        </div>
      </div>

      {/* Tracts details */}
      {allTracts && allTracts.length > 0 && (
        <div className="result-card">
          <div className="result-header">
            <div className="result-icon info">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" /><path d="M3 9h18" /><path d="M9 21V9" /></svg>
            </div>
            <div className="result-title">Tractos CAG encontrados</div>
          </div>
          <div>
            {allTracts.map((tract, i) => (
              <div className="stat-row" key={i}>
                <span className="stat-label">Posición {Number(tract.start) + 1}–{Number(tract.end)}</span>
                <span className="stat-value">{Number(tract.count)} repeticiones</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Graphical PolyQ glutamine chain visualizer */}
      <div className="result-card result-card-full">
        <GeneticVisualizer
          diseaseId="huntington"
          mutationFound={cagCount >= 40}
          cagCount={cagCount}
        />
      </div>
    </div>
  )
}
