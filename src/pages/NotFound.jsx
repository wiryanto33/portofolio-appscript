import Button from '../components/Button';
import { usePageMeta } from '../lib/usePageMeta';

export default function NotFound() {
  usePageMeta('Halaman Tidak Ditemukan', 'Halaman yang Anda cari tidak tersedia.');
  return (
    <section className="section">
      <div className="container">
        <h1>Halaman tidak ditemukan</h1>
        <p style={{ color: 'var(--muted)', marginTop: '12px' }}>
          Tautan yang Anda buka tidak tersedia atau sudah dipindahkan.
        </p>
        <div style={{ marginTop: '24px' }}>
          <Button to="/">Kembali ke beranda</Button>
        </div>
      </div>
    </section>
  );
}
