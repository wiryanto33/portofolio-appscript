import { useEffect } from 'react';
import { useSiteConfig } from './siteContext';

/**
 * Mengatur judul tab browser, meta description, dan robots (opsional) per halaman.
 * @param {string} title
 * @param {string} description
 * @param {{ noindex?: boolean }} [options]
 */
export function usePageMeta(title, description, options = {}) {
  const { site } = useSiteConfig();

  useEffect(() => {
    document.title = title ? `${title} — ${site.brandName}` : site.brandName;

    if (description) {
      let meta = document.querySelector('meta[name="description"]');
      if (!meta) {
        meta = document.createElement('meta');
        meta.setAttribute('name', 'description');
        document.head.appendChild(meta);
      }
      meta.setAttribute('content', description);
    }

    let robots = document.querySelector('meta[name="robots"]');
    if (options.noindex) {
      if (!robots) {
        robots = document.createElement('meta');
        robots.setAttribute('name', 'robots');
        document.head.appendChild(robots);
      }
      robots.setAttribute('content', 'noindex, nofollow');
    } else if (robots) {
      robots.remove();
    }
  }, [title, description, options.noindex, site.brandName]);
}
