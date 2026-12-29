import { Link, useParams } from 'react-router-dom';

export default function WorkDetail() {
  const { slug } = useParams();

  return (
    <section className="container page-placeholder">
      <h1>Studi Kasus: {slug}</h1>
      <p>Detail masalah, solusi, hasil, teknologi, dan galeri proyek akan ditampilkan di sini.</p>
      <p>
        <Link to="/karya">Kembali ke daftar karya</Link>
      </p>
    </section>
  );
}
