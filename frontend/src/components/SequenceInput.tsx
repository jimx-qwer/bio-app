import { useState, useRef, type ChangeEvent, type DragEvent } from 'react'

interface SequenceInputProps {
  value: string
  onChange: (sequence: string) => void
  onAnalyze: () => void
  loading: boolean
  diseaseId: string
  onLoadExample: (type: string) => void
}

export default function SequenceInput({
  value,
  onChange,
  onAnalyze,
  loading,
  diseaseId,
  onLoadExample,
}: SequenceInputProps) {
  const [mode, setMode] = useState<'paste' | 'file'>('paste')
  const [dragOver, setDragOver] = useState(false)
  const [fileName, setFileName] = useState<string | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  const handleFileRead = (file: File) => {
    const reader = new FileReader()
    reader.onload = (e) => {
      const text = e.target?.result as string
      if (text) {
        onChange(text)
        setFileName(file.name)
      }
    }
    reader.readAsText(file)
  }

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) handleFileRead(file)
  }

  const handleDrop = (e: DragEvent) => {
    e.preventDefault()
    setDragOver(false)
    const file = e.dataTransfer.files?.[0]
    if (file) handleFileRead(file)
  }

  const seqLength = value.replace(/[^ATCGatcg]/g, '').length

  const exampleLabels: Record<string, { normal: string; mutant: string; mutant2?: string }> = {
    'sickle-cell': {
      normal: 'HBB Normal',
      mutant: 'HBB Mutante (E6V)',
    },
    'cystic-fibrosis': {
      normal: 'CFTR Normal',
      mutant: 'CFTR Mutante (ΔF508)',
    },
    'huntington': {
      normal: 'HTT Normal (18 CAG)',
      mutant: 'HTT Intermedio (30 CAG)',
      mutant2: 'HTT Patológico (45 CAG)',
    },
  }

  const examples = exampleLabels[diseaseId]

  return (
    <div className="seq-input-section">
      <div className="seq-tabs">
        <button
          className={`seq-tab ${mode === 'paste' ? 'active' : ''}`}
          onClick={() => setMode('paste')}
        >
          Pegar secuencia
        </button>
        <button
          className={`seq-tab ${mode === 'file' ? 'active' : ''}`}
          onClick={() => setMode('file')}
        >
          Cargar archivo
        </button>
      </div>

      {mode === 'paste' ? (
        <textarea
          id="sequence-input"
          className="seq-textarea"
          value={value}
          onChange={(e) => {
            onChange(e.target.value)
            setFileName(null)
          }}
          placeholder={
            ">secuencia_ejemplo\nATGGTGCATCTGACTCCTGAGGAGAAGTCTGCC..."
          }
          spellCheck={false}
        />
      ) : (
        <div
          className={`seq-file-drop ${dragOver ? 'dragover' : ''}`}
          onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
          onClick={() => fileRef.current?.click()}
        >
          <input
            ref={fileRef}
            type="file"
            accept=".fasta,.fa,.txt,.seq"
            onChange={handleFileChange}
          />
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" style={{ margin: '0 auto 12px' }}>
            <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" strokeLinecap="round" strokeLinejoin="round" />
            <polyline points="17 8 12 3 7 8" strokeLinecap="round" strokeLinejoin="round" />
            <line x1="12" y1="3" x2="12" y2="15" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <div style={{ fontSize: 'var(--font-size-sm)', marginBottom: 4 }}>
            {fileName ? (
              <span style={{ color: 'var(--color-primary-600)', fontWeight: 500 }}>{fileName}</span>
            ) : (
              'Arrastra un archivo FASTA o haz clic para seleccionar'
            )}
          </div>
          <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-neutral-400)' }}>
            Formatos aceptados: .fasta, .fa, .txt, .seq
          </div>
        </div>
      )}

      {/* Quick-load examples */}
      {examples && (
        <div className="quick-load">
          <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-neutral-500)', lineHeight: '24px' }}>
            Cargar ejemplo:
          </span>
          <button className="quick-load-btn" onClick={() => onLoadExample('normal')}>
            {examples.normal}
          </button>
          <button className="quick-load-btn" onClick={() => onLoadExample('mutant')}>
            {examples.mutant}
          </button>
          {examples.mutant2 && (
            <button className="quick-load-btn" onClick={() => onLoadExample('mutant2')}>
              {examples.mutant2}
            </button>
          )}
        </div>
      )}

      {/* Actions */}
      <div className="seq-actions">
        <button
          id="analyze-button"
          className="btn btn-primary"
          onClick={onAnalyze}
          disabled={loading || seqLength < 10}
        >
          {loading ? (
            <>
              <span className="spinner spinner-sm" />
              Analizando…
            </>
          ) : (
            'Analizar secuencia'
          )}
        </button>
        <button
          className="btn btn-ghost btn-sm"
          onClick={() => { onChange(''); setFileName(null) }}
          disabled={!value}
        >
          Limpiar
        </button>
        {seqLength > 0 && (
          <span className="seq-length">{seqLength} nucleótidos</span>
        )}
      </div>
    </div>
  )
}
