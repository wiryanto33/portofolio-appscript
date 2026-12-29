import { Link, useParams } from 'react-router-dom';
import Button from '../components/Button';
import StatusBlock from '../components/StatusBlock';
import { fetchProjects } from '../lib/api';
import { useSiteConfig } from '../lib/siteContext';
import { useApiData } from '../lib/useApiData';
import { usePageMeta } from '../lib/usePageMeta';
import { buildWaUrl } from '../lib/whatsapp';
import styles from './Detail.module.css';

export default function WorkDetail() {
  const { slug } = useParams();
  const { site } = useSiteConfig();
  const { data, loading, error, reload } = useApiData(fetchProjects);
  const project = data.find((p) => p.slug === slug);

  usePageMeta(
    project ? project.title : 'Studi Kasus',
    project ? project.summary : 'Detail studi kasus proyek website dan aplikasi mobile.'
  );

  if (loading || error) {
    return (
      <section className="section">
        <div className="container">
          <StatusBlock loading={loading} error={error} onRetry={reload} />
        </div>
      </section>
    );
  }

  if (!project) {
    return (
      <section className="section">
        <div className="container">
          <h1>Proyek tidak ditemukan</h1>
          <p className={styles.muted}>Studi kasus yang Anda cari tidak tersedia.</p>
          <div className={styles.actions}>
            <Button variant="outline" to="/karya">
              Kembali ke portofolio
            </Button>
          </div>
        </div>
      </section>
    );
  }

  const waUrl = buildWaUrl(
    `Halo ${site.brandName}, saya tertarik berdiskusi mengenai proyek serupa ${project.title}.`,
    site.waNumber
  );

  return (
    <section className="section">
      <div className="container">
        <Link to="/karya" className={styles.backLink}>
          &larr; Semua karya
        </Link>

        <div className={styles.header}>
          <p className={styles.meta}>
            {project.type} &middot; {project.client}
          </p>
          <h1>{project.title}</h1>
          <p className={styles.lead}>{project.summary}</p>
        </div>

        <div className={styles.gallery}>
          {project.images && project.images.length > 0 ? (
            project.images.map((src, idx) => (
              <div key={src} className={styles.galleryItem}>
                <img
                  src={src}
                  alt={`${project.title} tampilan ${idx + 1}`}
                  loading="lazy"
                  className={styles.galleryImage}
                />
              </div>
            ))
          ) : (
            <div className={styles.galleryPlaceholder}>Screenshot proyek</div>
          )}
        </div>

        <div className={styles.storyGrid}>
          <article className={styles.storyCard}>
            <h2>Masalah</h2>
            <p>{project.problem}</p>
          </article>
          <article className={styles.storyCard}>
            <h2>Solusi</h2>
            <p>{project.solution}</p>
          </article>
          <article className={styles.storyCard}>
            <h2>Hasil</h2>
            <p>{project.result}</p>
          </article>
        </div>

        {project.tech && project.tech.length > 0 && (
          <div className={styles.techSection}>
            <h3>Teknologi yang digunakan</h3>
            <ul className={styles.tagList}>
              {project.tech.map((item) => (
                <li key={item} className={styles.tag}>
                  {item}
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className={styles.ctaBox}>
          <div>
            <h2>Butuh solusi serupa?</h2>
            <p className={styles.muted}>Ceritakan kebutuhan usaha Anda untuk mendapatkan estimasi awal.</p>
          </div>
          <div className={styles.actions}>
            <Button to="/kontak">Konsultasi proyek</Button>
            <Button variant="outline" href={waUrl} target="_blank" rel="noopener noreferrer">
              Chat di WhatsApp
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
