const definitions = [
  ['pg', 'VITE_DEMO_PG_ID', 'VITE_DEMO_PG_KEY'],
  ['dhh', 'VITE_DEMO_DHH_ID', 'VITE_DEMO_DHH_KEY'],
  ['matz', 'VITE_DEMO_MATZ_ID', 'VITE_DEMO_MATZ_KEY'],
]

export function createDemoUsers(env = {}) {
  const missing = definitions.flatMap(([, idVariable, keyVariable]) => (
    [idVariable, keyVariable].filter((name) => (
      typeof env[name] !== 'string' || env[name].trim() === ''
    ))
  ))

  if (missing.length > 0) {
    throw new Error(`Falten variables de configuració: ${missing.join(', ')}`)
  }

  const invalidIds = definitions
    .map(([, idVariable]) => idVariable)
    .filter((name) => !Number.isSafeInteger(Number(env[name])) || Number(env[name]) <= 0)

  if (invalidIds.length > 0) {
    throw new Error(`Calen IDs enters positius vàlids: ${invalidIds.join(', ')}`)
  }

  const users = definitions.map(([username, idVariable, keyVariable]) => ({
    id: Number(env[idVariable]),
    username,
    apiKey: env[keyVariable].trim(),
  }))

  if (new Set(users.map((user) => user.id)).size !== users.length) {
    throw new Error('Els IDs de VITE_DEMO_PG_ID, VITE_DEMO_DHH_ID i VITE_DEMO_MATZ_ID han de ser diferents')
  }

  return users
}
