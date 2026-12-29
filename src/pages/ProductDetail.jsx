import { Link, useParams } from 'react-router-dom';
import Button from '../components/Button';
import { MOCK_PRODUCTS } from '../data/mock';
import { formatRupiah } from '../lib/format';
import { buildProductOrderWaUrl } from '../lib/whatsapp';
import styles from './Detail.module.css';

export default function ProductDetail() {
  const { slug } = useParams();
  const product = MOCK_PRODUCTS.find((p) => p.active && p.slug === slug);

  if (!product) {
    return (
      <section className="section">
        <div className="container">
          <h1>Produk tidak ditemukan</h1>
          <p className={styles.muted}>Produk yang Anda cari tidak tersedia.</p>
          <div className={styles.actions}>
            <Button variant="outline" to="/produk">
              Kembali ke katalog
            </Button>
          </div>
        </div>
      </section>
    );
  }

  const priceText = formatRupiah(product.price);
  const waOrderUrl = buildProductOrderWaUrl(product.name, priceText);

  return (
    <section className="section">
      <div className="container">
        <Link to="/produk" className={styles.backLink}>
          &larr; Katalog produk
        </Link>

        <div className={styles.productLayout}>
          <div className={styles.productPreview}>
            {product.image ? (
              <img
                src={product.image}
                alt={`Pratinjau ${product.name}`}
                loading="lazy"
                className={styles.galleryImage}
              />
            ) : (
              <div className={styles.galleryPlaceholder}>Screenshot</div>
            )}
          </div>

          <div>
            <p className={styles.meta}>{product.category}</p>
            <h1>{product.name}</h1>
            <p className={styles.price}>{priceText}</p>
            <p className={styles.lead}>{product.description}</p>

            {product.includes && product.includes.length > 0 && (
              <div className={styles.includesBox}>
                <h3>Isi paket</h3>
                <ul className={styles.includesList}>
                  {product.includes.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            )}

            <div className={styles.actions}>
              <Button href={waOrderUrl} target="_blank" rel="noopener noreferrer">
                Pesan via WhatsApp
              </Button>
              {product.demo_url && (
                <Button
                  variant="outline"
                  href={product.demo_url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Lihat demo
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
