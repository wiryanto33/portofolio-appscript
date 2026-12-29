import { Link } from 'react-router-dom';
import { SITE_CONFIG } from '../data/mock';
import styles from './Footer.module.css';

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className={styles.footer}>
      <div className={`container ${styles.inner}`}>
        <div className={styles.info}>
          <p className={styles.brand}>{SITE_CONFIG.brandName}</p>
          <p className={styles.tagline}>{SITE_CONFIG.tagline}</p>
        </div>

        <nav aria-label="Navigasi footer" className={styles.links}>
          <Link to="/karya" className={styles.link}>
            Karya
          </Link>
          <Link to="/jasa" className={styles.link}>
            Jasa
          </Link>
          <Link to="/produk" className={styles.link}>
            Produk
          </Link>
          <Link to="/kontak" className={styles.link}>
            Kontak
          </Link>
        </nav>

        <p className={styles.copy}>
          &copy; {year} {SITE_CONFIG.brandName}. Seluruh hak cipta dilindungi.
        </p>
      </div>
    </footer>
  );
}
