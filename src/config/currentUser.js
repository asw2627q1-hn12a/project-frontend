export function findUserById(users, value) {
  const id = Number(value)

  if (!Number.isSafeInteger(id) || id <= 0) return undefined

  return users.find((user) => user.id === id)
}

export function getInitialUser(users, readSavedId = () => localStorage.getItem('hn.currentUserId')) {
  try {
    return findUserById(users, readSavedId()) ?? users[0]
  } catch {
    // Inclou errors en accedir a localStorage o en llegir-ne el valor.
    return users[0]
  }
}
