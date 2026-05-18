import { useState, useEffect, useRef } from 'react'
import './GeneticVisualizer.css'

interface GeneticVisualizerProps {
  diseaseId: string
  mutationFound: boolean
  mutationDetails?: Record<string, any> | null
  cagCount?: number
}

export default function GeneticVisualizer({
  diseaseId,
  mutationFound,
  mutationDetails,
  cagCount = 0,
}: GeneticVisualizerProps) {
  if (diseaseId === 'sickle-cell') {
    return <SickleCellHelix mutationFound={mutationFound} details={mutationDetails} />
  }

  if (diseaseId === 'cystic-fibrosis') {
    return <CysticFibrosisMembrane mutationFound={mutationFound} />
  }

  if (diseaseId === 'huntington') {
    return <HuntingtonPolyQ count={cagCount} />
  }

  return null
}

/* ======================================================================
   1. Sickle Cell (HBB) — Glowing Draggable/Rotatable 3D DNA Helix
   ====================================================================== */

function SickleCellHelix({ mutationFound, details }: { mutationFound: boolean; details: any }) {
  const isSickle = mutationFound && details?.is_sickle_cell_mutation

  // 3D Engine State
  const [rotY, setRotY] = useState(0.5) // Yaw rotation
  const [rotX, setRotX] = useState(0.2) // Pitch rotation
  const [zoom, setZoom] = useState(1.1) // Zoom factor
  const [autoRotate, setAutoRotate] = useState(true) // Auto spinning
  const [hoveredBase, setHoveredBase] = useState<number | null>(null) // Hover focus

  const isDragging = useRef(false)
  const lastMousePos = useRef({ x: 0, y: 0 })
  const svgRef = useRef<SVGSVGElement>(null)

  // Auto rotation loop
  useEffect(() => {
    if (!autoRotate) return
    let frameId: number

    const tick = () => {
      setRotY((prev) => (prev + 0.015) % (Math.PI * 2))
      frameId = requestAnimationFrame(tick)
    }

    frameId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frameId)
  }, [autoRotate])

  // Mouse / Touch handlers for 3D dragging
  const handleStart = (clientX: number, clientY: number) => {
    isDragging.current = true
    lastMousePos.current = { x: clientX, y: clientY }
    setAutoRotate(false) // Stop auto spin upon grab
  }

  const handleMove = (clientX: number, clientY: number) => {
    if (!isDragging.current) return

    const deltaX = clientX - lastMousePos.current.x
    const deltaY = clientY - lastMousePos.current.y

    setRotY((prev) => prev + deltaX * 0.008)
    setRotX((prev) => Math.max(-0.6, Math.min(0.6, prev + deltaY * 0.008))) // Cap pitch

    lastMousePos.current = { x: clientX, y: clientY }
  }

  const handleEnd = () => {
    isDragging.current = false
  }

  // Base Pair definitions (HBB Codon 5, 6, 7)
  const basesDef = [
    { left: 'C', right: 'G', label: 'Codón 5' },
    { left: 'C', right: 'G', label: '' },
    { left: 'T', right: 'A', label: '' },
    // Codon 6 starts here
    { left: 'G', right: 'C', label: 'Codón 6 (E6V)', highlight: false },
    { left: isSickle ? 'T' : 'A', right: isSickle ? 'A' : 'T', label: '', highlight: true }, // The single point mutation
    { left: 'G', right: 'C', label: '', highlight: false },
    // Codon 7 starts here
    { left: 'G', right: 'C', label: 'Codón 7' },
    { left: 'A', right: 'T', label: '' },
    { left: 'G', right: 'C', label: '' },
  ]

  // ====================================================================
  // 3D Projection Math Engine
  // ====================================================================
  const R = 60 // Radius of the helix cylinder
  const numBases = basesDef.length
  const heightMultiplier = 20

  interface ProjectedElement {
    type: 'rung' | 'bead' | 'backbone'
    zDepth: number // Depth value for painters algorithm sorting
    render: () => React.ReactElement
  }

  const projectedElements: ProjectedElement[] = []

  // Generate 3D coordinates, rotate, project, and store
  const rotatedPoints = basesDef.map((base, idx) => {
    const yVal = (idx - numBases / 2) * heightMultiplier
    const baseAngle = idx * 0.65 + rotY // Spiral angle

    // Base A (Left) unrotated 3D
    const xA = R * Math.cos(baseAngle)
    const zA = R * Math.sin(baseAngle)

    // Base B (Right) unrotated 3D (180 degree phase shift)
    const xB = -R * Math.cos(baseAngle)
    const zB = -R * Math.sin(baseAngle)

    // Apply Pitch (X-axis rotation) to both coordinates
    const cosX = Math.cos(rotX)
    const sinX = Math.sin(rotX)

    // Rotated A
    const yA_rot = yVal * cosX - zA * sinX
    const zA_rot = yVal * sinX + zA * cosX

    // Rotated B
    const yB_rot = yVal * cosX - zB * sinX
    const zB_rot = yVal * sinX + zB * cosX

    // Perspective Projection Factors
    const fov = 350
    const perspA = fov / (fov - zA_rot)
    const perspB = fov / (fov - zB_rot)

    // Projection onto 2D viewport (Centered at X: 160, Y: 150)
    const cx = 160
    const cy = 150
    const screenX_A = cx + xA * zoom * perspA
    const screenY_A = cy + yA_rot * zoom * perspA
    const screenX_B = cx + xB * zoom * perspB
    const screenY_B = cy + yB_rot * zoom * perspB

    return {
      idx,
      base,
      screenA: { x: screenX_A, y: screenY_A, z: zA_rot, size: 13 * perspA },
      screenB: { x: screenX_B, y: screenY_B, z: zB_rot, size: 13 * perspB },
    }
  })

  // 1. Generate Backbone Ribbon segments in 3D
  for (let i = 0; i < numBases - 1; i++) {
    const pt1 = rotatedPoints[i]
    const pt2 = rotatedPoints[i + 1]

    // Left Backbone Segment
    projectedElements.push({
      type: 'backbone',
      zDepth: (pt1.screenA.z + pt2.screenA.z) / 2,
      render: () => (
        <line
          key={`backbone-l-${i}`}
          x1={pt1.screenA.x}
          y1={pt1.screenA.y}
          x2={pt2.screenA.x}
          y2={pt2.screenA.y}
          className="backbone"
          style={{ strokeWidth: 3 }}
        />
      ),
    })

    // Right Backbone Segment
    projectedElements.push({
      type: 'backbone',
      zDepth: (pt1.screenB.z + pt2.screenB.z) / 2,
      render: () => (
        <line
          key={`backbone-r-${i}`}
          x1={pt1.screenB.x}
          y1={pt1.screenB.y}
          x2={pt2.screenB.x}
          y2={pt2.screenB.y}
          className="backbone"
          style={{ strokeWidth: 3 }}
        />
      ),
    })
  }

  // 2. Generate Base Rung Bars and Nucleotide Spheres
  rotatedPoints.forEach((pt) => {
    const { idx, base, screenA, screenB } = pt
    const isMutantBase = base.highlight && isSickle
    const isHovered = hoveredBase === idx

    // Determine colors
    const leftColor = isMutantBase ? '#e53e3e' : '#3182ce' // Red for mutant query base
    const rightColor = isMutantBase ? '#dd6b20' : '#805ad5' // Orange/Purple for complementary
    const leftStroke = isMutantBase ? '#fc8181' : '#4299e1'
    const rightStroke = isMutantBase ? '#f6ad55' : '#9f7aea'

    // Rung connection bridge
    projectedElements.push({
      type: 'rung',
      zDepth: (screenA.z + screenB.z) / 2 - 1, // Offset slightly to draw behind spheres
      render: () => (
        <line
          key={`rung-${idx}`}
          x1={screenA.x}
          y1={screenA.y}
          x2={screenB.x}
          y2={screenB.y}
          className={`rung ${isMutantBase ? 'mutant-rung' : ''}`}
          style={{
            stroke: isMutantBase ? '#e53e3e' : 'rgba(255,255,255,0.2)',
            strokeWidth: isMutantBase ? 3.5 : isHovered ? 2.5 : 1.5,
            strokeDasharray: isMutantBase ? 'none' : '2, 2',
          }}
        />
      ),
    })

    // Left Nucleotide Sphere
    projectedElements.push({
      type: 'bead',
      zDepth: screenA.z,
      render: () => (
        <g
          key={`sphere-l-${idx}`}
          style={{ cursor: 'pointer' }}
          onMouseEnter={() => setHoveredBase(idx)}
          onMouseLeave={() => setHoveredBase(null)}
        >
          <circle
            cx={screenA.x}
            cy={screenA.y}
            r={isHovered ? screenA.size * 1.25 : screenA.size}
            fill={leftColor}
            stroke={leftStroke}
            strokeWidth={isHovered ? 2.5 : 1.5}
            style={{
              filter: isMutantBase ? 'drop-shadow(0 0 6px rgba(229, 62, 62, 0.7))' : isHovered ? 'drop-shadow(0 0 4px rgba(49, 130, 206, 0.5))' : 'none',
              transition: 'r 0.1s ease, filter 0.1s ease',
            }}
          />
          <text
            x={screenA.x}
            y={screenA.y + 4}
            className="bead-text"
            style={{ fontSize: screenA.size * 0.75 }}
          >
            {base.left}
          </text>
        </g>
      ),
    })

    // Right Nucleotide Sphere
    projectedElements.push({
      type: 'bead',
      zDepth: screenB.z,
      render: () => (
        <g
          key={`sphere-r-${idx}`}
          style={{ cursor: 'pointer' }}
          onMouseEnter={() => setHoveredBase(idx)}
          onMouseLeave={() => setHoveredBase(null)}
        >
          <circle
            cx={screenB.x}
            cy={screenB.y}
            r={isHovered ? screenB.size * 1.25 : screenB.size}
            fill={rightColor}
            stroke={rightStroke}
            strokeWidth={isHovered ? 2.5 : 1.5}
            style={{
              filter: isMutantBase ? 'drop-shadow(0 0 6px rgba(221, 107, 32, 0.7))' : isHovered ? 'drop-shadow(0 0 4px rgba(128, 90, 213, 0.5))' : 'none',
              transition: 'r 0.1s ease, filter 0.1s ease',
            }}
          />
          <text
            x={screenB.x}
            y={screenB.y + 4}
            className="bead-text"
            style={{ fontSize: screenB.size * 0.75 }}
          >
            {base.right}
          </text>
        </g>
      ),
    })

    // Center hydrogen bond dot
    projectedElements.push({
      type: 'rung',
      zDepth: (screenA.z + screenB.z) / 2 + 1,
      render: () => (
        <circle
          key={`h-bond-${idx}`}
          cx={(screenA.x + screenB.x) / 2}
          cy={(screenA.y + screenB.y) / 2}
          r={isMutantBase ? 4.5 : 2.5}
          fill={isMutantBase ? '#e53e3e' : 'rgba(255, 255, 255, 0.4)'}
          style={{
            filter: isMutantBase ? 'drop-shadow(0 0 4px rgba(229, 62, 62, 0.8))' : 'none',
          }}
        />
      ),
    })

    // Text Codon Label in 3D Space
    if (base.label) {
      projectedElements.push({
        type: 'rung',
        zDepth: Math.max(screenA.z, screenB.z) + 2, // Keep label in front
        render: () => (
          <text
            key={`label-${idx}`}
            x={Math.max(screenA.x, screenB.x) + 24}
            y={(screenA.y + screenB.y) / 2 + 3}
            className="codon-label"
            style={{
              fill: isHovered || isMutantBase ? '#fff' : 'rgba(255,255,255,0.4)',
              fontWeight: isHovered || isMutantBase ? 700 : 500,
              fontSize: 9,
              transition: 'fill 0.2s, font-weight 0.2s',
            }}
          >
            {base.label}
          </text>
        ),
      })
    }
  })

  // 3. Painter's Algorithm: Sort by Z-depth (backwards to forwards)
  projectedElements.sort((a, b) => a.zDepth - b.zDepth)

  return (
    <div className="visualizer-card card-interactive">
      <h3 className="vis-title">Estructura del ADN en 3D (Codón 6)</h3>
      <p className="vis-desc">
        {isSickle
          ? 'Arrastra para rotar en 3D. Observa la mutación puntual en rojo neón.'
          : 'Arrastra para rotar en 3D. Estructura normal estable.'}
      </p>

      <div className="helix-container">
        {/* Interactive Mouse Instructions */}
        <span className="drag-instruction-overlay">🖱️ Arrastra para girar</span>

        {/* Dynamic 3D Controller Overlay */}
        <div className="helix-controls-overlay">
          <button
            className={`helix-btn ${autoRotate ? 'active' : ''}`}
            onClick={() => setAutoRotate(!autoRotate)}
            title="Giro automático"
          >
            🔄
          </button>
          <button
            className="helix-btn"
            onClick={() => {
              setRotX(0.2)
              setRotY(0.5)
              setZoom(1.1)
            }}
            title="Restaurar cámara"
          >
            🏠
          </button>
          <button className="helix-btn" onClick={() => setZoom((z) => Math.min(1.5, z + 0.1))} title="Acercar">
            ➕
          </button>
          <button className="helix-btn" onClick={() => setZoom((z) => Math.max(0.7, z - 0.1))} title="Alejar">
            ➖
          </button>
        </div>

        {/* 3D SVG Render Canvas */}
        <svg
          ref={svgRef}
          viewBox="0 0 320 310"
          className="dna-svg"
          onMouseDown={(e) => handleStart(e.clientX, e.clientY)}
          onMouseMove={(e) => handleMove(e.clientX, e.clientY)}
          onMouseUp={handleEnd}
          onMouseLeave={handleEnd}
          onTouchStart={(e) => {
            if (e.touches[0]) handleStart(e.touches[0].clientX, e.touches[0].clientY)
          }}
          onTouchMove={(e) => {
            if (e.touches[0]) handleMove(e.touches[0].clientX, e.touches[0].clientY)
          }}
          onTouchEnd={handleEnd}
        >
          {/* Render sorted elements */}
          {projectedElements.map((el) => el.render())}
        </svg>
      </div>
    </div>
  )
}

/* ======================================================================
   2. Cystic Fibrosis (CFTR) — Interactive folding & cellular traffic
   ====================================================================== */

function CysticFibrosisMembrane({ mutationFound }: { mutationFound: boolean }) {
  return (
    <div className="visualizer-card card-interactive">
      <h3 className="vis-title">Plegamiento de CFTR y tráfico celular</h3>
      <p className="vis-desc">
        {mutationFound
          ? 'La deleción ΔF508 genera una proteína inestable que es destruida en el proteasoma.'
          : 'Proteína CFTR con plegamiento correcto integrada en la membrana plasmática.'}
      </p>

      <div className="traffic-container">
        <svg viewBox="0 0 450 300" className="membrane-svg">
          {/* Plasmic Membrane */}
          <rect x="0" y="40" width="450" height="24" className="membrane-bar" />
          <text x="20" y="30" className="membrane-label">Membrana Plasmática</text>

          {/* Endoplasmic reticulum boundary */}
          <path d="M 0 220 Q 225 200 450 220" className="er-boundary" />
          <text x="20" y="250" className="membrane-label">Retículo Endoplásmico (RE)</text>

          {mutationFound ? (
            /* MUTANT ΔF508 FLOW */
            <>
              {/* Protein synthesized in ER but misfolded */}
              <g className="protein misfolded-protein">
                <circle cx="225" cy="230" r="18" className="protein-core error" />
                <path d="M 215 225 Q 225 215 235 225 T 225 240 Z" fill="none" stroke="#fff" strokeWidth="2" />
                <text x="225" y="270" className="protein-tag">CFTR ΔF508 (Plegamiento incorrecto)</text>
              </g>

              {/* Redirection to Proteasome */}
              <path d="M 225 210 Q 150 180 120 150" className="traffic-arrow error" strokeDasharray="5,5" />
              
              {/* Proteasome destruction chamber */}
              <g className="proteasome">
                <rect x="70" y="100" width="80" height="60" rx="10" className="proteasome-body" />
                <text x="110" y="130" className="proteasome-text">Proteasoma</text>
                <text x="110" y="148" className="proteasome-subtext">Degradación</text>
              </g>

              {/* Degradation debris */}
              <circle cx="110" cy="80" r="3" className="debris" />
              <circle cx="95" cy="70" r="2" className="debris" />
              <circle cx="120" cy="75" r="4" className="debris" />

              {/* Empty membrane warning */}
              <circle cx="225" cy="52" r="12" className="membrane-status error" />
              <line x1="219" y1="46" x2="231" y2="58" stroke="#fff" strokeWidth="2.5" />
              <line x1="231" y1="46" x2="219" y2="58" stroke="#fff" strokeWidth="2.5" />
              <text x="250" y="56" className="status-desc error">Canal de cloro ausente</text>
            </>
          ) : (
            /* NORMAL FLOW */
            <>
              {/* Protein properly folded in ER */}
              <g className="protein normal-protein">
                <circle cx="120" cy="230" r="18" className="protein-core success" />
                <circle cx="120" cy="230" r="10" fill="none" stroke="#fff" strokeWidth="2" />
                <text x="120" y="270" className="protein-tag">CFTR Plegado</text>
              </g>

              {/* Successful traffic path */}
              <path d="M 120 210 Q 160 140 220 70" className="traffic-arrow success" />

              {/* Channel incorporated in Membrane */}
              <g className="cftr-channel success">
                <rect x="210" y="32" width="30" height="40" rx="4" className="channel-block" />
                {/* Gate open */}
                <line x1="225" y1="32" x2="225" y2="72" className="channel-pore" />
                <text x="225" y="15" className="protein-tag">Canal Activo</text>
              </g>

              {/* Chlorine ions flowing through */}
              <g className="chlorine-ions">
                <circle cx="225" cy="85" r="5" className="cl-ion" />
                <circle cx="225" cy="60" r="5" className="cl-ion" />
                <circle cx="225" cy="35" r="5" className="cl-ion" />
                <circle cx="225" cy="10" r="5" className="cl-ion" />
              </g>
              <text x="250" y="90" className="status-desc success">Iones de Cloro (Cl⁻)</text>
            </>
          )}
        </svg>
      </div>
    </div>
  )
}

/* ======================================================================
   3. Huntington (HTT) — Interactive Polyglutamine bead chain
   ====================================================================== */

function HuntingtonPolyQ({ count }: { count: number }) {
  const isPatological = count >= 40
  const isIntermediate = count > 26 && count < 40
  const statusColor = isPatological ? 'error' : isIntermediate ? 'warning' : 'success'
  const statusLabel = isPatological ? 'Patológico (Inestable)' : isIntermediate ? 'Rango Intermedio' : 'Normal (Estable)'

  // Generate an array of beads to render based on counts
  const maxBeadsToRender = Math.min(count, 35) // Cap visual rendering to avoid overflow
  const beads = Array.from({ length: maxBeadsToRender })

  return (
    <div className="visualizer-card card-interactive">
      <h3 className="vis-title">Tracto de poliglutamina (PolyQ)</h3>
      <p className="vis-desc">
        Visualización de la cadena de aminoácidos de glutamina (Q) codificada por las repeticiones CAG.
      </p>

      <div className={`polyq-container ${statusColor}`}>
        <div className="polyq-header">
          <span className="polyq-count" style={{ color: `var(--color-${statusColor}-600)` }}>
            {count} Qs
          </span>
          <span className={`polyq-badge ${statusColor}`}>{statusLabel}</span>
        </div>

        {/* Chain loop display */}
        <div className="bead-chain">
          {beads.map((_, idx) => {
            // Distribute color from normal green to mutant red
            const beadColorClass = isPatological ? 'bead-patological' : isIntermediate ? 'bead-intermediate' : 'bead-normal'
            const animationDelay = `${idx * 0.05}s`

            return (
              <div
                key={idx}
                className={`glutamine-bead ${beadColorClass}`}
                style={{ animationDelay }}
                title={`Glutamina residuo #${idx + 1}`}
              >
                Q
              </div>
            )
          })}
          {count > maxBeadsToRender && (
            <div className="glutamine-bead extra">+{count - maxBeadsToRender}</div>
          )}
        </div>

        {isPatological && (
          <div className="aggregation-warning alert alert-error">
            <svg width="18" height="18" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a.75.75 0 000 1.5h.253a.25.25 0 01.244.304l-.459 2.066A1.75 1.75 0 0010.747 15H11a.75.75 0 000-1.5h-.253a.25.25 0 01-.244-.304l.459-2.066A1.75 1.75 0 009.253 9H9z" clipRule="evenodd" />
            </svg>
            <span>
              <strong>Riesgo de agregación:</strong> La cadena de poliglutamina es demasiado larga y propensa al plegamiento anormal y aglomeración tóxica en el citoplasma neuronal.
            </span>
          </div>
        )}
      </div>
    </div>
  )
}
