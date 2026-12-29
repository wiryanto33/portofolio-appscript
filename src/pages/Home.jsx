import { SITE_CONFIG } from '../data/mock';

export default function Home() {
  return (
    <section className="container page-placeholder">
      <h1>{SITE_CONFIG.heroTitle}</h1>
      <p>{SITE_CONFIG.heroSubtitle}</p>
    </section>
  );
}
