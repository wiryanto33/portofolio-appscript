import { SITE_CONFIG } from '../data/mock';

/**
 * Membersihkan nomor WhatsApp untuk tautan wa.me.
 * Jika masih placeholder, kembalikan "#kontak-whatsapp" atau wa.me placeholder aman.
 * @param {string} message
 * @returns {string}
 */
export function buildWaUrl(message) {
  const digits = String(SITE_CONFIG.waNumber || '').replace(/\D/g, '');
  const number = digits || '[NOMOR]';
  const encoded = encodeURIComponent(message || '');
  return `https://wa.me/${number}?text=${encoded}`;
}

/**
 * Membentuk URL WhatsApp pemesanan produk sesuai SPEC.md:
 * "Halo [NAMA], saya ingin memesan {nama produk} seharga {harga}."
 * @param {string} productName
 * @param {string} formattedPrice
 * @returns {string}
 */
export function buildProductOrderWaUrl(productName, formattedPrice) {
  const text = `Halo ${SITE_CONFIG.brandName}, saya ingin memesan ${productName} seharga ${formattedPrice}.`;
  return buildWaUrl(text);
}
