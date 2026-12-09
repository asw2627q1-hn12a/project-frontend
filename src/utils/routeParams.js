// Helpers per llegir els paràmetres de les rutes (useParams).

/*
 * Converteix l'id d'una ruta com /submissions/:id en un enter positiu, o undefined si no és vàlid.
 * Només s'accepten dígits sense zeros inicials ("7"), no "0", "-1", "7a", "1e3" ni " 7".
 * Així les pàgines de detall mostren el 404 sense fer cap petició a l'API.
 */
export function parseId(value) {
  if (typeof value !== 'string' || !/^[1-9]\d*$/.test(value)) return undefined

  const id = Number(value)
  return Number.isSafeInteger(id) ? id : undefined
}
