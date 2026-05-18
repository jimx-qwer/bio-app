import { useState } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import DashboardLayout from '../components/DashboardLayout'
import SequenceInput from '../components/SequenceInput'
import SequenceViewer from '../components/SequenceViewer'
import AnalysisResults from '../components/AnalysisResults'
import { apiFetch } from '../services/api'
import { REFERENCE_SEQUENCES, analyzeLocally } from '../services/analysisLocal'
import '../components/Analysis.css'

const DISEASE_INFO: Record<string, { name: string; gene: string; description: string }> = {
  'sickle-cell': {
    name: 'Anemia Falciforme',
    gene: 'HBB',
    description: 'Analiza sustituciones puntuales en el gen de la beta-globina',
  },
  'cystic-fibrosis': {
    name: 'Fibrosis Quística',
    gene: 'CFTR',
    description: 'Detecta la deleción ΔF508 en el regulador de conductancia',
  },
  'huntington': {
    name: 'Enfermedad de Huntington',
    gene: 'HTT',
    description: 'Cuenta repeticiones CAG en el gen de la huntingtina',
  },
}

export default function AnalysisPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const diseaseId = searchParams.get('disease') || ''
  const disease = diseaseId ? DISEASE_INFO[diseaseId] : null

  const [sequence, setSequence] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [results, setResults] = useState<Record<string, unknown> | null>(null)

  const handleLoadExample = (type: string) => {
    const refs = REFERENCE_SEQUENCES[diseaseId]
    if (!refs) return

    if (type === 'normal') setSequence(refs.normal)
    else if (type === 'mutant') setSequence(refs.mutant)
    else if (type === 'mutant2' && refs.mutant2) setSequence(refs.mutant2)

    setResults(null)
    setError(null)
  }

  const handleAnalyze = async () => {
    if (!diseaseId || !sequence.trim()) return

    setLoading(true)
    setError(null)
    setResults(null)

    // Try backend first
    const { data, error: apiError } = await apiFetch<Record<string, unknown>>(
      '/api/analysis/analyze',
      {
        method: 'POST',
        body: { disease_id: diseaseId, sequence },
      }
    )

    if (data && !apiError) {
      setResults(data)
      setLoading(false)
      return
    }

    // Fallback: run analysis locally (demo mode)
    try {
      const localResult = analyzeLocally(diseaseId, sequence)
      setResults(localResult)
    } catch {
      setError('Error al procesar el análisis. Verifica la secuencia e intenta de nuevo.')
    }

    setLoading(false)
  }

  const handleSelectDisease = (id: string) => {
    setSearchParams({ disease: id })
    setSequence('')
    setResults(null)
    setError(null)
  }

  return (
    <DashboardLayout>
      <div className="page-header">
        <h1>Análisis de secuencias</h1>
        <p>Analiza secuencias educativas de ADN y detecta mutaciones genéticas</p>
      </div>

      {!disease ? (
        /* Disease selector */
        <div className="card">
          <div className="card-body">
            <h2 className="section-title" style={{ marginBottom: 'var(--space-5)' }}>
              Selecciona una enfermedad para analizar
            </h2>
            <div className="card-grid">
              {Object.entries(DISEASE_INFO).map(([id, info]) => (
                <button
                  key={id}
                  className="card card-interactive"
                  onClick={() => handleSelectDisease(id)}
                  style={{ cursor: 'pointer', textAlign: 'left', width: '100%' }}
                >
                  <div className="card-body">
                    <h3 style={{
                      fontSize: 'var(--font-size-md)',
                      fontWeight: 'var(--font-weight-semibold)',
                      color: 'var(--color-neutral-900)',
                      marginBottom: 4,
                    }}>
                      {info.name}
                    </h3>
                    <span className="badge badge-primary" style={{ marginBottom: 8, display: 'inline-flex' }}>
                      Gen {info.gene}
                    </span>
                    <p style={{
                      fontSize: 'var(--font-size-sm)',
                      color: 'var(--color-neutral-500)',
                      lineHeight: 'var(--line-height-relaxed)',
                    }}>
                      {info.description}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : (
        /* Analysis workspace */
        <div className="fade-in">
          {/* Disease context header */}
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 'var(--space-5)',
          }}>
            <div className="alert alert-info" style={{ flex: 1, marginRight: 'var(--space-3)' }}>
              <svg className="alert-icon" width="18" height="18" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a.75.75 0 000 1.5h.253a.25.25 0 01.244.304l-.459 2.066A1.75 1.75 0 0010.747 15H11a.75.75 0 000-1.5h-.253a.25.25 0 01-.244-.304l.459-2.066A1.75 1.75 0 009.253 9H9z" clipRule="evenodd" />
              </svg>
              <span>
                Analizando: <strong>{disease.name}</strong> — Gen <strong>{disease.gene}</strong>
              </span>
            </div>
            <button
              className="btn btn-ghost btn-sm"
              onClick={() => {
                setSearchParams({})
                setSequence('')
                setResults(null)
                setError(null)
              }}
            >
              Cambiar enfermedad
            </button>
          </div>

          {/* Sequence input */}
          <div className="card" style={{ marginBottom: 'var(--space-6)' }}>
            <div className="card-body">
              <h2 className="section-title">Secuencia de ADN</h2>
              <SequenceInput
                value={sequence}
                onChange={(s) => { setSequence(s); setResults(null); setError(null) }}
                onAnalyze={handleAnalyze}
                loading={loading}
                diseaseId={diseaseId}
                onLoadExample={handleLoadExample}
              />
            </div>
          </div>

          {/* Error */}
          {error && (
            <div className="alert alert-error" style={{ marginBottom: 'var(--space-5)' }}>
              <span>{error}</span>
            </div>
          )}

          {/* Results */}
          {results && (
            <>
              {/* Alignment viewer (for HBB and CFTR) */}
              {results.alignment && (
                <SequenceViewer
                  alignment={results.alignment as {
                    aligned_reference: string
                    aligned_query: string
                    comparison: string
                    identity_percent: number
                    matches: number
                    mismatches: number
                    gaps: number
                    total_length: number
                  }}
                  title={`Alineamiento: Referencia vs. Secuencia ingresada`}
                />
              )}

              {/* Results cards */}
              <AnalysisResults results={results} diseaseId={diseaseId} />
            </>
          )}

          {/* Warning */}
          <div className="edu-warning">
            <svg className="edu-warning-icon" width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M8.485 2.495c.673-1.167 2.357-1.167 3.03 0l6.28 10.875c.673 1.167-.168 2.625-1.516 2.625H3.72c-1.347 0-2.189-1.458-1.515-2.625L8.485 2.495zM10 6a.75.75 0 01.75.75v3.5a.75.75 0 01-1.5 0v-3.5A.75.75 0 0110 6zm0 9a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
            </svg>
            <span>Los resultados tienen fines educativos y no sustituyen un análisis clínico profesional.</span>
          </div>
        </div>
      )}

      {/* Back link */}
      <div style={{ marginTop: 'var(--space-6)' }}>
        <Link to="/dashboard" className="btn btn-ghost btn-sm">
          ← Volver al dashboard
        </Link>
      </div>
    </DashboardLayout>
  )
}
