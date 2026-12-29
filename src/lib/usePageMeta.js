import { useEffect } from 'react';
import { SITE_CONFIG } from '../data/mock';

/**
 * Mengatur judul tab browser dan meta description per halaman.
 * @param {string} title
 * @param {string} description
 */
export function usePageMeta(title, description) {
  useEffect(() => {
    document.title = title ? `${title} — ${SITE_CONFIG.brandName}` : SITE_CONFIG.brandName;

    if (description) {
      let meta = document.querySelector('meta[name="description"]');
      if (!meta) {
        meta = document.createElement('meta');
        meta.setAttribute('name', 'description');
        document.head.appendChild(meta);
      }
      meta.setAttribute('content', description);
    }
  }, [title, description]);
}
