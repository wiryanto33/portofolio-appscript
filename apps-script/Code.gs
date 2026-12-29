const CACHE_TTL_SECONDS = 300;
const LOCK_TIMEOUT_MS = 10000;
const PIPE_FIELDS = {
  includes: true,
  tech: true,
  images: true,
};
const BOOLEAN_FIELDS = {
  featured: true,
  active: true,
};

/**
 * Menangani permintaan GET untuk mengambil daftar produk atau proyek aktif.
 * @param {GoogleAppsScript.Events.DoGet} e
 * @returns {GoogleAppsScript.Content.TextOutput}
 */
function doGet(e) {
  try {
    const action = e && e.parameter ? String(e.parameter.action || '').trim() : '';

    if (action === 'products') {
      return jsonResponse_(true, getPublicRows_('products'));
    }
    if (action === 'projects') {
      return jsonResponse_(true, getPublicRows_('projects'));
    }

    return jsonResponse_(false, null, 'Aksi tidak dikenal');
  } catch (err) {
    return jsonResponse_(false, null, err.message || 'Terjadi kesalahan server');
  }
}

/**
 * Menangani permintaan POST untuk menyimpan data form kontak (leads).
 * Mengirimkan JSON sebagai text/plain;charset=utf-8 dari frontend agar bebas preflight CORS.
 * @param {GoogleAppsScript.Events.DoPost} e
 * @returns {GoogleAppsScript.Content.TextOutput}
 */
function doPost(e) {
  try {
    const raw = e && e.postData && e.postData.contents ? e.postData.contents : '';
    if (!raw) {
      return jsonResponse_(false, null, 'Data permintaan kosong');
    }

    let payload;
    try {
      payload = JSON.parse(raw);
    } catch (_parseErr) {
      return jsonResponse_(false, null, 'Format JSON tidak valid');
    }

    const action = payload && payload.action ? String(payload.action).trim() : '';
    if (action !== 'lead') {
      return jsonResponse_(false, null, 'Aksi tidak dikenal');
    }

    return handleLead_(payload);
  } catch (err) {
    return jsonResponse_(false, null, err.message || 'Terjadi kesalahan server');
  }
}

/**
 * Mengambil baris aktif dari sheet 'products' atau 'projects' dengan cache 5 menit.
 * @param {'products'|'projects'} sheetName
 * @returns {Array<Object>}
 */
function getPublicRows_(sheetName) {
  const cache = CacheService.getScriptCache();
  const cacheKey = 'cache_' + sheetName;
  const cached = cache.get(cacheKey);
  if (cached) {
    return JSON.parse(cached);
  }

  const ss = getSpreadsheet_();
  const sheet = ss.getSheetByName(sheetName);
  if (!sheet) {
    throw new Error('Sheet "' + sheetName + '" tidak ditemukan');
  }

  const values = sheet.getDataRange().getValues();
  if (values.length < 2) {
    cache.put(cacheKey, '[]', CACHE_TTL_SECONDS);
    return [];
  }

  const headers = values[0].map((h) => String(h || '').trim());
  const results = [];

  for (let i = 1; i < values.length; i++) {
    const row = values[i];
    const item = {};

    for (let j = 0; j < headers.length; j++) {
      const key = headers[j];
      if (!key) continue;

      const cell = row[j];
      if (BOOLEAN_FIELDS[key]) {
        item[key] = isTruthy_(cell);
      } else if (PIPE_FIELDS[key]) {
        item[key] = splitPipe_(cell);
      } else if (key === 'price') {
        item[key] = Number(cell) || 0;
      } else {
        item[key] = cell === null || cell === undefined ? '' : String(cell).trim();
      }
    }

    if (item.active === true) {
      results.push(item);
    }
  }

  cache.put(cacheKey, JSON.stringify(results), CACHE_TTL_SECONDS);
  return results;
}

/**
 * Memvalidasi dan menyimpan lead ke sheet 'leads' dengan LockService.
 * @param {Object} payload
 * @returns {GoogleAppsScript.Content.TextOutput}
 */
function handleLead_(payload) {
  // Honeypot: jika terisi oleh bot, kembalikan sukses tanpa menyimpan ke sheet.
  if (String(payload.honeypot || '').trim() !== '') {
    return jsonResponse_(true, { saved: true });
  }

  const name = String(payload.name || '').trim();
  const contact = String(payload.contact || '').trim();
  const message = String(payload.message || '').trim();
  const need = String(payload.need || '').trim().slice(0, 100);
  const source = String(payload.source || '').trim().slice(0, 100);

  if (!name) {
    return jsonResponse_(false, null, 'Nama wajib diisi');
  }
  if (name.length > 100) {
    return jsonResponse_(false, null, 'Nama maksimal 100 karakter');
  }
  if (!contact) {
    return jsonResponse_(false, null, 'Kontak wajib diisi');
  }
  if (contact.length > 100) {
    return jsonResponse_(false, null, 'Kontak maksimal 100 karakter');
  }
  if (!message) {
    return jsonResponse_(false, null, 'Pesan wajib diisi');
  }
  if (message.length > 2000) {
    return jsonResponse_(false, null, 'Pesan maksimal 2000 karakter');
  }

  const lock = LockService.getScriptLock();
  lock.waitLock(LOCK_TIMEOUT_MS);
  try {
    const ss = getSpreadsheet_();
    const sheet = ss.getSheetByName('leads');
    if (!sheet) {
      throw new Error('Sheet "leads" tidak ditemukan');
    }

    sheet.appendRow([
      new Date(),
      sanitizeCell_(name),
      sanitizeCell_(contact),
      sanitizeCell_(need),
      sanitizeCell_(message),
      sanitizeCell_(source),
    ]);
  } finally {
    lock.releaseLock();
  }

  return jsonResponse_(true, { saved: true });
}

/**
 * Mengambil instance Spreadsheet berdasarkan Script Property SPREADSHEET_ID.
 * @returns {GoogleAppsScript.Spreadsheet.Spreadsheet}
 */
function getSpreadsheet_() {
  const id = PropertiesService.getScriptProperties().getProperty('SPREADSHEET_ID');
  if (!id) {
    throw new Error('Script Property SPREADSHEET_ID belum diatur');
  }
  return SpreadsheetApp.openById(id);
}

/**
 * Mencegah formula injection pada Google Sheets.
 * @param {string} value
 * @returns {string}
 */
function sanitizeCell_(value) {
  const str = String(value || '');
  if (/^[=+\-@]/.test(str)) {
    return "'" + str;
  }
  return str;
}

/**
 * Memecah nilai yang dipisah karakter '|' menjadi array string rapi.
 * @param {*} value
 * @returns {Array<string>}
 */
function splitPipe_(value) {
  if (value === null || value === undefined || value === '') {
    return [];
  }
  return String(value)
    .split('|')
    .map((part) => part.trim())
    .filter((part) => part.length > 0);
}

/**
 * Mengonversi nilai sel spreadsheet menjadi boolean.
 * @param {*} value
 * @returns {boolean}
 */
function isTruthy_(value) {
  if (typeof value === 'boolean') return value;
  return String(value || '').trim().toUpperCase() === 'TRUE';
}

/**
 * Membentuk respons JSON seragam sesuai kontrak API.
 * @param {boolean} ok
 * @param {*} data
 * @param {string} [error]
 * @returns {GoogleAppsScript.Content.TextOutput}
 */
function jsonResponse_(ok, data, error) {
  const body = ok ? { ok: true, data: data } : { ok: false, error: error || 'Permintaan gagal' };
  return ContentService.createTextOutput(JSON.stringify(body)).setMimeType(
    ContentService.MimeType.JSON
  );
}

/**
 * Utilitas untuk menghapus cache produk & proyek secara manual dari editor Apps Script.
 */
function clearCache() {
  CacheService.getScriptCache().removeAll(['cache_products', 'cache_projects']);
}

/**
 * Utilitas satu kali jalan untuk membuat header sheet sesuai spesifikasi
 * jika sheet belum ada atau masih kosong.
 */
function initSheets() {
  const ss = getSpreadsheet_();
  const schemas = {
    products: [
      'id',
      'slug',
      'name',
      'category',
      'price',
      'summary',
      'description',
      'includes',
      'image',
      'demo_url',
      'featured',
      'active',
    ],
    projects: [
      'id',
      'slug',
      'title',
      'type',
      'client',
      'summary',
      'problem',
      'solution',
      'result',
      'tech',
      'images',
      'featured',
      'active',
    ],
    leads: ['created_at', 'name', 'contact', 'need', 'message', 'source'],
  };

  Object.keys(schemas).forEach((name) => {
    let sheet = ss.getSheetByName(name);
    if (!sheet) {
      sheet = ss.insertSheet(name);
    }
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(schemas[name]);
    }
  });
}
