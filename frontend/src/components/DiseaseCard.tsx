import { useNavigate } from 'react-router-dom'

interface DiseaseCardProps {
  id: string
  name: string
  gene: string
  mutation: string
  description: string
}

export default function DiseaseCard({ id, name, gene, mutation, description }: DiseaseCardProps) {
  const navigate = useNavigate()

  return (
    <button
      id={`disease-card-${id}`}
      className="card card-interactive"
      onClick={() => navigate(`/analysis?disease=${id}`)}
      style={{
        cursor: 'pointer',
        textAlign: 'left',
        width: '100%',
        border: '1px solid var(--color-neutral-200)',
        background: '#fff',
      }}
    >
      <div className="card-body">
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 'var(--space-3)' }}>
          <div>
            <h3 style={{
              fontSize: 'var(--font-size-md)',
              fontWeight: 'var(--font-weight-semibold)',
              color: 'var(--color-neutral-900)',
              marginBottom: 2,
            }}>
              {name}
            </h3>
            <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
              <span className="badge badge-primary">Gen {gene}</span>
            </div>
          </div>
          <svg width="20" height="20" viewBox="0 0 20 20" fill="var(--color-neutral-300)" style={{ flexShrink: 0, marginTop: 2 }}>
            <path fillRule="evenodd" d="M7.21 14.77a.75.75 0 01.02-1.06L11.168 10 7.23 6.29a.75.75 0 111.04-1.08l4.5 4.25a.75.75 0 010 1.08l-4.5 4.25a.75.75 0 01-1.06-.02z" clipRule="evenodd" />
          </svg>
        </div>
        <p style={{
          fontSize: 'var(--font-size-sm)',
          color: 'var(--color-neutral-600)',
          lineHeight: 'var(--line-height-relaxed)',
          marginBottom: 'var(--space-2)',
        }}>
          {description}
        </p>
        <span style={{
          fontSize: 'var(--font-size-xs)',
          color: 'var(--color-neutral-400)',
        }}>
          Mutación: {mutation}
        </span>
      </div>
    </button>
  )
}
