# BioSeq Edu

**Plataforma educativa para análisis y visualización de secuencias de ADN**

Aplicación web diseñada para el aprendizaje de bioinformática, enfocada en el análisis de mutaciones genéticas asociadas a enfermedades hereditarias. Desarrollada como proyecto académico universitario.

> **Advertencia:** Esta plataforma tiene fines exclusivamente educativos y no debe utilizarse para diagnóstico clínico.

---

## Tecnologías

| Capa | Tecnología |
|------|-----------|
| Frontend | React 19, TypeScript, Vite |
| Autenticación | Supabase Auth |
| Base de datos | Supabase (PostgreSQL) |
| Backend API | Flask (Python) |
| Verificación JWT | PyJWT |

## Enfermedades genéticas incluidas

| Enfermedad | Gen | Tipo de mutación |
|-----------|-----|-----------------|
| Anemia Falciforme | HBB | Sustitución puntual E6V |
| Fibrosis Quística | CFTR | Deleción ΔF508 |
| Enfermedad de Huntington | HTT | Expansión de repeticiones CAG |

## Roles de usuario

| Rol | Permisos |
|-----|----------|
| Estudiante | Analizar secuencias, ver resultados |
| Docente | Gestionar casos educativos, revisar análisis |
| Administrador | Gestionar usuarios, enfermedades y secuencias |

El rol por defecto al registrarse es **estudiante**.

---

## Instalación

### Requisitos previos

- Node.js 18+
- Python 3.10+
- Cuenta en [Supabase](https://supabase.com)

### 1. Configurar Supabase

1. Crea un nuevo proyecto en [Supabase Dashboard](https://supabase.com/dashboard).
2. Ve al **SQL Editor** y ejecuta el contenido de `supabase/migrations/001_profiles.sql`.
3. En **Settings > API Keys**, copia:
   - **Project URL** (ej: `https://xxxx.supabase.co`)
   - **Anon / Publishable key** (clave pública, empieza con `eyJ...` o `sb_publishable_...`)
4. En **Settings > API Keys**, copia también el **JWT Secret** (sección de configuración avanzada o Legacy keys).

### 2. Frontend

```bash
cd frontend
cp .env.example .env.local
# Edita .env.local con tus credenciales de Supabase
npm install
npm run dev
```

El frontend estará disponible en `http://localhost:5173`.

Variables de entorno requeridas en `.env.local`:
```
VITE_SUPABASE_URL=https://tu-proyecto.supabase.co
VITE_SUPABASE_ANON_KEY=tu-clave-publica
VITE_API_URL=http://localhost:5000
```

### 3. Backend

```bash
cd backend
cp .env.example .env
# Edita .env con tu JWT Secret de Supabase
pip install -r requirements.txt
python app.py
```

El backend estará disponible en `http://localhost:5000`.

Variables de entorno requeridas en `.env`:
```
SUPABASE_JWT_SECRET=tu-jwt-secret
FLASK_ENV=development
FLASK_PORT=5000
ALLOWED_ORIGINS=http://localhost:5173
```

---

## Estructura del proyecto

```
proyecto/
├── frontend/                  # React + Vite + TypeScript
│   └── src/
│       ├── auth/              # Supabase client, AuthProvider, ProtectedRoute
│       ├── components/        # UI components reutilizables
│       ├── pages/             # Páginas de la aplicación
│       ├── services/          # authService, API client
│       └── utils/             # Validadores
├── backend/                   # Flask API
│   ├── app.py                 # Servidor principal
│   ├── auth_middleware.py     # Verificación JWT
│   └── config.py              # Configuración
├── supabase/
│   └── migrations/            # SQL para configurar la base de datos
└── README.md
```

## Seguridad

- La autenticación es manejada por Supabase Auth (no casera).
- Las contraseñas nunca se almacenan manualmente.
- El `service_role_key` de Supabase **nunca** se expone en el frontend.
- Solo se usa la clave pública (`anon key`) en el frontend.
- Las variables sensibles se guardan en archivos `.env` (excluidos de Git).
- Row Level Security (RLS) está activado en la tabla `profiles`.
- El backend Flask verifica el JWT de Supabase antes de procesar solicitudes protegidas.
- Los mensajes de error no exponen detalles técnicos internos.

## Licencia

Proyecto académico — Universidad 2026.
