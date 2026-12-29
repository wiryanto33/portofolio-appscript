import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <section className="container page-placeholder">
      <h1>Halaman tidak ditemukan</h1>
      <p>Tautan yang Anda buka tidak tersedia atau sudah dipindahkan.</p>
      <p>
        <Link to="/">Kembali ke beranda</Link>
      </p>
    </section>
  );
}
