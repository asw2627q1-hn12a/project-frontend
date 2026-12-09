import { NavLink } from 'react-router'
import { profileLists } from '../config/profileLists.js'
import './ProfileNav.css'

/*
 * Enllaços del perfil cap a les llistes de l'usuari (#138), com a Hacker News.
 * Les llistes públiques surten sempre; les privades (upvoted, upvoted comments i hidden) només
 * si l'usuari del selector és el del perfil (isOwner). NavLink marca la llista actual.
 * Ús: <ProfileNav userId={user.id} isOwner={isOwner} />
 */
export default function ProfileNav({ userId, isOwner }) {
  const lists = Object.entries(profileLists).filter(([, list]) => isOwner || !list.private)

  return (
    <nav className="profile-nav" aria-label="Profile lists">
      {lists.map(([name, list]) => (
        <NavLink key={name} to={`/users/${userId}/${name}`}>{list.label}</NavLink>
      ))}
    </nav>
  )
}
