import ContactForm from '../components/ContactForm';
import { SERVICES_DATA } from '../data/mock';
import { usePageMeta } from '../lib/usePageMeta';
import styles from './Services.module.css';

export default function Services() {
  usePageMeta(
    'Jasa',
    'Layanan pembuatan website dan aplikasi mobile beserta cakupan kerja dan alur pengerjaan.'
  );
  return (
    <section className="section">
      <div className="container">
        <div className={styles.intro}>
          <h1>Jasa pembuatan website dan aplikasi mobile</h1>
          <p className={styles.lead}>
            Saya membantu pemilik usaha membangun sistem digital yang fokus pada kebutuhan operasional,
            mudah dirawat, dan siap dipakai.
          </p>
        </div>

        <div className={`grid-2 ${styles.servicesGrid}`}>
          {SERVICES_DATA.items.map((service) => (
            <article key={service.id} className={styles.card}>
              <h2>{service.title}</h2>
              <p className={styles.summary}>{service.summary}</p>
              <h3 className={styles.subhead}>Cakupan pekerjaan</h3>
              <ul className={styles.list}>
                {service.scope.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>

        <div className={styles.workflowSection}>
          <h2>Alur kerja</h2>
          <div className={styles.workflowGrid}>
            {SERVICES_DATA.workflow.map((item) => (
              <article key={item.step} className={styles.stepCard}>
                <span className={styles.stepNumber}>{item.step}</span>
                <h3>{item.title}</h3>
                <p className={styles.summary}>{item.description}</p>
              </article>
            ))}
          </div>
        </div>

        <div className={styles.formSection}>
          <div className={styles.formInfo}>
            <h2>Ceritakan kebutuhan Anda</h2>
            <p className={styles.summary}>
              Isi form di samping untuk menjadwalkan diskusi awal atau meminta perkiraan waktu dan biaya.
            </p>
          </div>
          <div className={styles.formCard}>
            <ContactForm source="/jasa" defaultNeed="Pembuatan Website" />
          </div>
        </div>
      </div>
    </section>
  );
}
