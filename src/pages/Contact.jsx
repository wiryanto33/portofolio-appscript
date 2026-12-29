import ContactForm from '../components/ContactForm';
import Button from '../components/Button';
import { SITE_CONFIG } from '../data/mock';
import { usePageMeta } from '../lib/usePageMeta';
import { buildWaUrl } from '../lib/whatsapp';
import styles from './Contact.module.css';

export default function Contact() {
  usePageMeta('Kontak', 'Hubungi melalui WhatsApp, email, atau kirim pesan kebutuhan proyek.');
  const waUrl = buildWaUrl(`Halo ${SITE_CONFIG.brandName}, saya ingin berkonsultasi.`);

  return (
    <section className="section">
      <div className="container">
        <div className={styles.grid}>
          <div>
            <h1>Kontak</h1>
            <p className={styles.lead}>
              Hubungi saya langsung lewat WhatsApp atau email, atau tinggalkan pesan melalui form.
            </p>

            <div className={styles.channels}>
              <div className={styles.channelCard}>
                <h3>WhatsApp</h3>
                <p className={styles.channelValue}>{SITE_CONFIG.waDisplay}</p>
                <Button href={waUrl} target="_blank" rel="noopener noreferrer">
                  Chat di WhatsApp
                </Button>
              </div>

              <div className={styles.channelCard}>
                <h3>Email</h3>
                <p className={styles.channelValue}>{SITE_CONFIG.email}</p>
              </div>
            </div>
          </div>

          <div className={styles.formCard}>
            <h2>Kirim pesan</h2>
            <p className={styles.formNote}>Semua pesan akan ditindaklanjuti pada jam kerja.</p>
            <ContactForm source="/kontak" />
          </div>
        </div>
      </div>
    </section>
  );
}
