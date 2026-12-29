import { Link } from 'react-router-dom';
import Button from '../components/Button';
import ProjectCard from '../components/ProjectCard';
import ProductCard from '../components/ProductCard';
import StatusBlock from '../components/StatusBlock';
import { SERVICES_DATA } from '../data/mock';
import { fetchProducts, fetchProjects } from '../lib/api';
import { useSiteConfig } from '../lib/siteContext';
import { useApiData } from '../lib/useApiData';
import { usePageMeta } from '../lib/usePageMeta';
import { buildWaUrl } from '../lib/whatsapp';
import styles from './Home.module.css';

export default function Home() {
  const { site } = useSiteConfig();
  usePageMeta(
    'Beranda',
    'Saya merancang dan membangun website serta aplikasi mobile dari ide sampai siap dipakai. Tersedia juga produk digital siap pakai.'
  );
  const projectsState = useApiData(fetchProjects);
  const productsState = useApiData(fetchProducts);

  const featuredProjects = projectsState.data.filter((p) => p.featured).slice(0, 3);
  const featuredProducts = productsState.data.filter((p) => p.featured).slice(0, 3);
  const waConsultUrl = buildWaUrl(
    `Halo ${site.brandName}, saya ingin mendiskusikan kebutuhan aplikasi.`,
    site.waNumber
  );

  return (
    <>
      <section className={styles.hero}>
        <div className={`container ${styles.heroGrid}`}>
          <div>
            <h1>{site.heroTitle}</h1>
            <p className={styles.heroSubtitle}>{site.heroSubtitle}</p>
            <div className={styles.heroActions}>
              <Button to="/kontak">Diskusikan proyek</Button>
              <Button variant="outline" to="/produk">
                Lihat produk
              </Button>
            </div>
          </div>

          <div className={styles.heroVisual} aria-hidden="true">
            <div className={styles.previewWeb}>Screenshot web</div>
            <div className={styles.previewMobile}>Mobile</div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-header">
            <h2>Karya pilihan</h2>
            <Link to="/karya" className="section-link">
              Lihat semua karya
            </Link>
          </div>

          {projectsState.loading || projectsState.error || featuredProjects.length === 0 ? (
            <StatusBlock
              loading={projectsState.loading}
              error={projectsState.error}
              onRetry={projectsState.reload}
              empty={featuredProjects.length === 0}
              emptyMessage="Belum ada karya pilihan yang ditampilkan."
            />
          ) : (
            <div className="grid-3">
              {featuredProjects.map((project, index) => (
                <ProjectCard key={project.id} project={project} index={index} />
              ))}
            </div>
          )}
        </div>
      </section>

      <section className={`section ${styles.servicesSection}`}>
        <div className="container">
          <div className="section-header">
            <h2>Layanan</h2>
            <Link to="/jasa" className="section-link">
              Pelajari alur kerja
            </Link>
          </div>

          <div className="grid-2">
            {SERVICES_DATA.items.map((service) => (
              <article key={service.id} className={styles.serviceCard}>
                <h3>{service.title}</h3>
                <p className={styles.serviceSummary}>{service.summary}</p>
                <ul className={styles.serviceList}>
                  {service.scope.slice(0, 3).map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-header">
            <h2>Produk unggulan</h2>
            <Link to="/produk" className="section-link">
              Lihat semua produk
            </Link>
          </div>

          {productsState.loading || productsState.error || featuredProducts.length === 0 ? (
            <StatusBlock
              loading={productsState.loading}
              error={productsState.error}
              onRetry={productsState.reload}
              empty={featuredProducts.length === 0}
              emptyMessage="Belum ada produk unggulan yang ditampilkan."
            />
          ) : (
            <div className="grid-3">
              {featuredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      <section className={styles.ctaSection}>
        <div className={`container ${styles.ctaBox}`}>
          <div>
            <h2 className={styles.ctaTitle}>Punya kebutuhan aplikasi?</h2>
            <p className={styles.ctaSubtitle}>
              Ceritakan lewat WhatsApp: {site.waDisplay}
            </p>
          </div>
          <Button href={waConsultUrl} target="_blank" rel="noopener noreferrer">
            Chat di WhatsApp
          </Button>
        </div>
      </section>
    </>
  );
}
