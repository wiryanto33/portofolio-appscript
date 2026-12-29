import Button from './Button';
import { formatRupiah } from '../lib/format';
import styles from './ProductCard.module.css';

export default function ProductCard({ product }) {
  const priceText = formatRupiah(product.price);

  return (
    <article className={styles.card}>
      <div className={styles.preview}>
        <div className={styles.frame}>
          {product.image ? (
            <img
              src={product.image}
              alt={`Pratinjau ${product.name}`}
              loading="lazy"
              className={styles.image}
            />
          ) : (
            <span className={styles.placeholder}>Screenshot</span>
          )}
        </div>
      </div>

      <div className={styles.body}>
        <h3 className={styles.title}>{product.name}</h3>
        <p className={styles.category}>{product.category}</p>

        <div className={styles.footer}>
          <span className={styles.price}>{priceText}</span>
          <Button variant="outline" to={`/produk/${product.slug}`} className={styles.detailButton}>
            Lihat detail
          </Button>
        </div>
      </div>
    </article>
  );
}
