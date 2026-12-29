import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useSiteConfig } from '../lib/siteContext';
import styles from './Header.module.css';

const NAV_ITEMS = [
  { to: '/karya', label: 'Karya' },
  { to: '/jasa', label: 'Jasa' },
  { to: '/produk', label: 'Produk' },
];

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { site } = useSiteConfig();

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className={styles.header}>
      <div className={`container ${styles.inner}`}>
        <Link to="/" className={styles.brand} onClick={closeMenu}>
          {site.brandName}
        </Link>

        <button
          type="button"
          className={styles.menuButton}
          aria-expanded={menuOpen}
          aria-controls="primary-navigation"
          aria-label={menuOpen ? 'Tutup menu' : 'Buka menu'}
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          {menuOpen ? 'Tutup' : 'Menu'}
        </button>

        <nav
          id="primary-navigation"
          aria-label="Navigasi utama"
          className={`${styles.nav} ${menuOpen ? styles.navOpen : ''}`}
        >
          <ul className={styles.navList}>
            {NAV_ITEMS.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  onClick={closeMenu}
                  className={({ isActive }) =>
                    `${styles.navLink} ${isActive ? styles.navLinkActive : ''}`
                  }
                >
                  {item.label}
                </NavLink>
              </li>
            ))}
            <li>
              <Link to="/kontak" onClick={closeMenu} className={styles.ctaButton}>
                Konsultasi
              </Link>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  );
}
