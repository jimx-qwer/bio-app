export function validateEmail(email: string): string | null {
  if (!email.trim()) return 'El correo electrónico es obligatorio.'
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!re.test(email)) return 'Ingresa un correo electrónico válido.'
  return null
}

export function validatePassword(password: string): string | null {
  if (!password) return 'La contraseña es obligatoria.'
  if (password.length < 8) return 'La contraseña debe tener al menos 8 caracteres.'
  if (!/[A-Z]/.test(password)) return 'Debe incluir al menos una letra mayúscula.'
  if (!/[0-9]/.test(password)) return 'Debe incluir al menos un número.'
  return null
}

export function validateName(name: string): string | null {
  if (!name.trim()) return 'El nombre es obligatorio.'
  if (name.trim().length > 100) return 'El nombre no puede exceder 100 caracteres.'
  return null
}

export function validatePasswordMatch(password: string, confirm: string): string | null {
  if (password !== confirm) return 'Las contraseñas no coinciden.'
  return null
}

export function getPasswordStrength(password: string): number {
  let score = 0
  if (password.length >= 8) score++
  if (password.length >= 12) score++
  if (/[A-Z]/.test(password)) score++
  if (/[0-9]/.test(password)) score++
  if (/[^A-Za-z0-9]/.test(password)) score++
  return score // 0-5
}
