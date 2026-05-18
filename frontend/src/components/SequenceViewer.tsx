import './SequenceViewer.css'

interface AlignmentData {
  aligned_reference: string
  aligned_query: string
  comparison: string
  identity_percent: number
  matches: number
  mismatches: number
  gaps: number
  total_length: number
}

interface SequenceViewerProps {
  alignment: AlignmentData
  title?: string
}

export default function SequenceViewer({ alignment, title }: SequenceViewerProps) {
  const refBases = alignment.aligned_reference.split('')
  const queryBases = alignment.aligned_query.split('')
  const compSymbols = alignment.comparison.split('')

  return (
    <div className="seq-viewer fade-in">
      <div className="seq-viewer-header">
        <span className="seq-viewer-title">{title || 'Visor de Alineamiento Genómico'}</span>
        <div className="seq-viewer-stats">
          <span>Identidad: {alignment.identity_percent}%</span>
          <span>Coincidencias: {alignment.matches}</span>
          {alignment.mismatches > 0 && <span>Sustituciones: {alignment.mismatches}</span>}
          {alignment.gaps > 0 && <span>Gaps: {alignment.gaps}</span>}
        </div>
      </div>

      {/* Horizontal Alignment Interactive Track */}
      <div className="alignment-track-container">
        <div className="alignment-grid">
          {refBases.map((refBase, idx) => {
            const queryBase = queryBases[idx]
            const compSymbol = compSymbols[idx]

            // Classification of connection
            let colType = 'match'
            if (compSymbol === 'X') colType = 'mismatch'
            else if (refBase === '-' || queryBase === '-') colType = 'gap'

            // Position markers (every 5 nucleotides)
            const showTick = (idx + 1) % 5 === 0 || idx === 0

            return (
              <div key={idx} className={`alignment-column ${colType}`}>
                {/* 1. Coordinate number */}
                <div className="tick-number">{showTick ? idx + 1 : ''}</div>

                {/* 2. Reference base pill */}
                <div
                  className={`nt-pill ${refBase === '-' ? 'gap' : refBase}`}
                  title={`Referencia: ${refBase} en pos ${idx + 1}`}
                >
                  {refBase}
                </div>

                {/* 3. Bridge connection */}
                <div className="bridge-line" />

                {/* 4. Query base pill */}
                <div
                  className={`nt-pill ${queryBase === '-' ? 'gap' : queryBase}`}
                  title={`Secuencia ingresada: ${queryBase} en pos ${idx + 1}`}
                >
                  {queryBase}
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Interactive Track Legends */}
      <div className="seq-legend">
        <div className="legend-item">
          <span className="legend-dot A" />
          <span>Adenina (A)</span>
        </div>
        <div className="legend-item">
          <span className="legend-dot T" />
          <span>Timina (T)</span>
        </div>
        <div className="legend-item">
          <span className="legend-dot C" />
          <span>Citocina (C)</span>
        </div>
        <div className="legend-item">
          <span className="legend-dot G" />
          <span>Guanina (G)</span>
        </div>
        <div className="legend-item">
          <span className="legend-dot gap" />
          <span>Deleción / Gap (-)</span>
        </div>
        <div className="legend-item">
          <span className="legend-dot match" />
          <span>Coincidencia</span>
        </div>
        <div className="legend-item">
          <span className="legend-dot mismatch" />
          <span>Sustitución</span>
        </div>
      </div>
    </div>
  )
}
