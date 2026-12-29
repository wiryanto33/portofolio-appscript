/**
 * Memformat angka rupiah tanpa titik menjadi format tampilan Indonesia.
 * Jika nilai <= 0 atau belum diisi (placeholder), tampilkan "Rp [harga]".
 * @param {number|string} amount
 * @returns {string}
 */
export function formatRupiah(amount) {
  const num = Number(amount);
  if (!Number.isFinite(num) || num <= 0) {
    return 'Rp [harga]';
  }
  return 'Rp ' + new Intl.NumberFormat('id-ID').format(num);
}
