import { SITE_CONFIG } from '../data/mock';

export default function Contact() {
  return (
    <section className="container page-placeholder">
      <h1>Kontak</h1>
      <p>
        Hubungi {SITE_CONFIG.brandName} melalui WhatsApp ({SITE_CONFIG.waNumber}), email ({SITE_CONFIG.email}),
        atau kirim pesan lewat form.
      </p>
    </section>
  );
}
