import { IconUsersGroup } from '@tabler/icons-react'
import { NavLink } from 'react-router-dom'
import styles from './Sidebar.module.css'

export function Sidebar() {
  return (
    <aside className={styles.sidebar}>
      <NavLink to="/" className={styles.logo}>
        Client CRM
        <span className={styles.logoSub}>Dashboard</span>
      </NavLink>

      <nav className={styles.nav}>
        <NavLink
          to="/"
          end
          className={({ isActive }) =>
            [styles.navItem, isActive ? styles.active : ''].join(' ').trim()
          }
        >
          <IconUsersGroup className={styles.navIcon} size={18} stroke={1.8} aria-hidden="true" />
          Clients
        </NavLink>
      </nav>

      <div className={styles.footer}>CRM v1.0</div>
    </aside>
  )
}
