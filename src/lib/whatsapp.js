import { SITE_CONFIG } from '../data/mock';

/**
 * Membersihkan nomor WhatsApp untuk tautan wa.me.
 * @param {string} message
 * @param {string} [waNumber]
 * @returns {string}
 */
export function buildWaUrl(message, waNumber) {
  const digits = String(waNumber || SITE_CONFIG.waNumber || '').replace(/\D/g, '');
  const number = digits || '[NOMOR]';
  const encoded = encodeURIComponent(message || '');
  return `https://wa.me/${number}?text=${encoded}`;
}

/**
 * Membentuk URL WhatsApp pemesanan produk sesuai SPEC.md.
 * @param {string} productName
 * @param {string} formattedPrice
 * @param {{ brandName?: string, waNumber?: string }} [site]
 * @returns {string}
 */
export function buildProductOrderWaUrl(productName, formattedPrice, site) {
  const brand = (site && site.brandName) || SITE_CONFIG.brandName;
  const waNum = site && site.waNumber;
  const text = `Halo ${brand}, saya ingin memesan ${productName} seharga ${formattedPrice}.`;
  return buildWaUrl(text, waNum);
}
