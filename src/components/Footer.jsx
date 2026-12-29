import { Link } from 'react-router-dom';
import { useSiteConfig } from '../lib/siteContext';
import styles from './Footer.module.css';

export default function Footer() {
  const year = new Date().getFullYear();
  const { site } = useSiteConfig();

  return (
    <footer className={styles.footer}>
      <div className={`container ${styles.inner}`}>
        <div className={styles.info}>
          <p className={styles.brand}>{site.brandName}</p>
          <p className={styles.tagline}>{site.tagline}</p>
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
          &copy; {year} {site.brandName}. Seluruh hak cipta dilindungi.
        </p>
      </div>
    </footer>
  );
}
