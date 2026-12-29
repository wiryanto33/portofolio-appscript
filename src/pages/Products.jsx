import { useMemo, useState } from 'react';
import ProductCard from '../components/ProductCard';
import StatusBlock from '../components/StatusBlock';
import { fetchProducts } from '../lib/api';
import { useApiData } from '../lib/useApiData';
import { usePageMeta } from '../lib/usePageMeta';
import styles from './Products.module.css';

const CATEGORIES = ['Semua', 'Template', 'Source code', 'E-book'];

export default function Products() {
  usePageMeta('Produk Digital', 'Katalog template, source code, dan e-book siap pakai.');
  const [selectedCategory, setSelectedCategory] = useState('Semua');
  const [query, setQuery] = useState('');
  const { data, loading, error, reload } = useApiData(fetchProducts);

  const products = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return data.filter((item) => {
      if (selectedCategory !== 'Semua' && item.category !== selectedCategory) return false;
      if (!normalizedQuery) return true;
      return (
        String(item.name || '').toLowerCase().includes(normalizedQuery) ||
        String(item.summary || '').toLowerCase().includes(normalizedQuery)
      );
    });
  }, [data, selectedCategory, query]);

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

        {loading || error || products.length === 0 ? (
          <StatusBlock
            loading={loading}
            error={error}
            onRetry={reload}
            empty={products.length === 0}
            emptyMessage="Tidak ada produk yang cocok dengan pencarian Anda."
          />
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
