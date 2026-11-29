export const patientIdentifier = email => {
  let hash = 0
  for (const character of (email || '').trim().toLowerCase()) hash = (hash * 31 + character.charCodeAt(0)) >>> 0
  return `PT-${hash.toString(36).toUpperCase().padStart(6, '0').slice(-6)}`
}
