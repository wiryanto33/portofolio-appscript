import { useMemo, useState } from 'react';
import ProductCard from '../components/ProductCard';
import { MOCK_PRODUCTS } from '../data/mock';
import styles from './Products.module.css';

const CATEGORIES = ['Semua', 'Template', 'Source code', 'E-book'];

export default function Products() {
  const [selectedCategory, setSelectedCategory] = useState('Semua');
  const [query, setQuery] = useState('');

  const products = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return MOCK_PRODUCTS.filter((item) => {
      if (!item.active) return false;
      if (selectedCategory !== 'Semua' && item.category !== selectedCategory) return false;
      if (!normalizedQuery) return true;
      return (
        item.name.toLowerCase().includes(normalizedQuery) ||
        item.summary.toLowerCase().includes(normalizedQuery)
      );
    });
  }, [selectedCategory, query]);

  return (
    <section className="section">
      <div className="container">
        <div className="section-header">
          <h1>Produk digital</h1>
        </div>

        <div className="filter-bar">
          <div className="pill-group" role="group" aria-label="Filter kategori produk">
            {CATEGORIES.map((category) => (
              <button
                key={category}
                type="button"
                className={`pill ${selectedCategory === category ? 'pill-active' : ''}`}
                aria-pressed={selectedCategory === category}
                onClick={() => setSelectedCategory(category)}
              >
                {category}
              </button>
            ))}
          </div>

          <div className={styles.searchWrap}>
            <label htmlFor="search-product" className="visually-hidden">
              Cari produk
            </label>
            <input
              id="search-product"
              type="search"
              placeholder="Cari produk"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className={styles.searchInput}
            />
          </div>
        </div>

        {products.length === 0 ? (
          <div className="empty-state">
            <p>Tidak ada produk yang cocok dengan pencarian Anda.</p>
          </div>
        ) : (
          <div className="grid-3">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
