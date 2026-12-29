/**
 * Mengubah dan mengompresi file gambar di browser menjadi WebP (maksimal lebar 1200px)
 * agar ringan saat diunggah ke Google Apps Script & Google Drive.
 * @param {File} file
 * @param {{ maxWidth?: number, quality?: number }} [options]
 * @returns {Promise<{ filename: string, mimeType: string, base64: string }>}
 */
export function prepareImageForUpload(file, options = {}) {
  const maxWidth = options.maxWidth || 1200;
  const quality = options.quality || 0.82;

  return new Promise((resolve, reject) => {
    if (!file || !file.type.startsWith('image/')) {
      reject(new Error('Pilih file gambar (JPG, PNG, atau WebP).'));
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('File gambar tidak dapat diproses.'));
      img.onload = () => {
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const width = Math.round(img.width * scale);
        const height = Math.round(img.height * scale);

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);

        const dataUrl = canvas.toDataURL('image/webp', quality);
        const base64 = dataUrl.split(',')[1] || '';
        const baseName = file.name.replace(/\.[^.]+$/, '') || 'thumbnail';

        resolve({
          filename: `${baseName}.webp`,
          mimeType: 'image/webp',
          base64,
        });
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}
