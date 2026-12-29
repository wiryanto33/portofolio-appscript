const API_URL = (import.meta.env.VITE_API_URL || '').trim();

function ensureApiUrl() {
  if (!API_URL) {
    throw new Error('VITE_API_URL belum diatur. Periksa konfigurasi environment Anda.');
  }
  return API_URL;
}

async function requestJson(url, options) {
  const response = await fetch(url, options);
  let payload;
  try {
    payload = await response.json();
  } catch {
    throw new Error('Respons server tidak valid.');
  }

  if (!payload || payload.ok !== true) {
    throw new Error((payload && payload.error) || 'Permintaan ke server gagal.');
  }

  return payload.data;
}

/**
 * Mengambil daftar produk aktif dari Google Apps Script.
 * @returns {Promise<Array<Object>>}
 */
export async function fetchProducts() {
  const baseUrl = ensureApiUrl();
  const sep = baseUrl.includes('?') ? '&' : '?';
  const data = await requestJson(`${baseUrl}${sep}action=products`);
  return Array.isArray(data) ? data : [];
}

/**
 * Mengambil daftar proyek aktif dari Google Apps Script.
 * @returns {Promise<Array<Object>>}
 */
export async function fetchProjects() {
  const baseUrl = ensureApiUrl();
  const sep = baseUrl.includes('?') ? '&' : '?';
  const data = await requestJson(`${baseUrl}${sep}action=projects`);
  return Array.isArray(data) ? data : [];
}

/**
 * Mengirim data form kontak (lead) ke Google Apps Script.
 * Menggunakan text/plain;charset=utf-8 agar tidak memicu preflight CORS.
 * @param {Object} leadPayload
 * @returns {Promise<Object>}
 */
export async function submitLead(leadPayload) {
  const baseUrl = ensureApiUrl();
  return requestJson(baseUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'text/plain;charset=utf-8',
    },
    body: JSON.stringify({
      ...leadPayload,
      action: 'lead',
    }),
  });
}
