import { useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthProvider'
import DashboardLayout from '../components/DashboardLayout'
import DiseaseCard from '../components/DiseaseCard'

const DISEASES = [
  {
    id: 'sickle-cell',
    name: 'Anemia Falciforme',
    gene: 'HBB',
    mutation: 'Sustitución E6V (GAG → GTG)',
    description:
      'Enfermedad hereditaria causada por una mutación puntual en el gen de la beta-globina que altera la forma de los glóbulos rojos.',
  },
  {
    id: 'cystic-fibrosis',
    name: 'Fibrosis Quística',
    gene: 'CFTR',
    mutation: 'Deleción ΔF508',
    description:
      'Trastorno genético que afecta los pulmones y el sistema digestivo, causado por la pérdida de un aminoácido en la proteína CFTR.',
  },
  {
    id: 'huntington',
    name: 'Enfermedad de Huntington',
    gene: 'HTT',
    mutation: 'Expansión de repeticiones CAG',
    description:
      'Enfermedad neurodegenerativa progresiva asociada a la expansión anormal de tripletes CAG en el gen huntingtina.',
  },
]

const TOOLS = [
  {
    title: 'Comparación de secuencias',
    description: 'Alinea y compara secuencias de ADN normales y mutadas.',
    path: '/analysis?disease=sickle-cell',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M16 3h5v5" /><path d="M8 3H3v5" /><path d="M12 22v-8.3a4 4 0 00-1.172-2.872L3 3" /><path d="M15 9l6-6" />
      </svg>
    ),
  },
  {
    title: 'Detección de mutaciones',
    description: 'Identifica cambios puntuales, deleciones e inserciones.',
    path: '/analysis?disease=cystic-fibrosis',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="11" cy="11" r="8" /><path d="M21 21l-4.35-4.35" /><path d="M11 8v6" /><path d="M8 11h6" />
      </svg>
    ),
  },
  {
    title: 'Conteo de repeticiones CAG',
    description: 'Cuantifica repeticiones de tripletes en secuencias genéticas.',
    path: '/analysis?disease=huntington',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 3v18h18" /><path d="M7 16l4-8 4 5 4-10" />
      </svg>
    ),
  },
  {
    title: 'Visualización de resultados',
    description: 'Gráficos y tablas con los hallazgos del análisis.',
    path: '/analysis?disease=sickle-cell',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="3" width="18" height="18" rx="2" /><path d="M3 9h18" /><path d="M9 21V9" />
      </svg>
    ),
  },
]

export default function DashboardPage() {
  const { profile } = useAuth()
  const navigate = useNavigate()

  const greeting = profile?.full_name
    ? `Bienvenido/a, ${profile.full_name.split(' ')[0]}`
    : 'Bienvenido/a'

  return (
    <DashboardLayout>
      {/* Header */}
      <div className="page-header">
        <h1>{greeting}</h1>
        <p>Selecciona una enfermedad genética para comenzar el análisis</p>
      </div>

      {/* Disease cards */}
      <section>
        <h2 className="section-title">Enfermedades genéticas</h2>
        <div className="card-grid">
          {DISEASES.map((d) => (
            <DiseaseCard key={d.id} {...d} />
          ))}
        </div>
      </section>

      {/* Tools */}
      <section style={{ marginTop: 'var(--space-10)' }}>
        <h2 className="section-title">Herramientas disponibles</h2>
        <div className="card-grid-4">
          {TOOLS.map((tool) => (
            <div
              key={tool.title}
              className="card tool-card-interactive"
              onClick={() => navigate(tool.path)}
              style={{ cursor: 'pointer', transition: 'transform 0.2s, box-shadow 0.2s' }}
            >
              <div className="card-body" style={{ display: 'flex', gap: 'var(--space-3)' }}>
                <div style={{
                  width: 40,
                  height: 40,
                  borderRadius: 'var(--radius-lg)',
                  background: 'var(--color-primary-50)',
                  color: 'var(--color-primary-600)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}>
                  {tool.icon}
                </div>
                <div>
                  <h3 style={{
                    fontSize: 'var(--font-size-sm)',
                    fontWeight: 'var(--font-weight-semibold)',
                    color: 'var(--color-neutral-800)',
                    marginBottom: 2,
                  }}>
                    {tool.title}
                  </h3>
                  <p style={{
                    fontSize: 'var(--font-size-xs)',
                    color: 'var(--color-neutral-500)',
                    lineHeight: 'var(--line-height-relaxed)',
                  }}>
                    {tool.description}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Educational warning */}
      <div className="edu-warning">
        <svg className="edu-warning-icon" width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
          <path fillRule="evenodd" d="M8.485 2.495c.673-1.167 2.357-1.167 3.03 0l6.28 10.875c.673 1.167-.168 2.625-1.516 2.625H3.72c-1.347 0-2.189-1.458-1.515-2.625L8.485 2.495zM10 6a.75.75 0 01.75.75v3.5a.75.75 0 01-1.5 0v-3.5A.75.75 0 0110 6zm0 9a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
        </svg>
        <span>
          Esta plataforma tiene fines exclusivamente educativos y no debe utilizarse para diagnóstico clínico.
          Los resultados son ilustrativos y están diseñados para el aprendizaje de bioinformática.
        </span>
      </div>
    </DashboardLayout>
  )
}

