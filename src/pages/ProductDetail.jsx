import { Link, useParams } from 'react-router-dom';

export default function ProductDetail() {
  const { slug } = useParams();

  return (
    <section className="container page-placeholder">
      <h1>Detail Produk: {slug}</h1>
      <p>Gambar, deskripsi, isi paket, harga, demo, dan tombol pesan WhatsApp akan ditampilkan di sini.</p>
      <p>
        <Link to="/produk">Kembali ke katalog produk</Link>
      </p>
    </section>
  );
}
