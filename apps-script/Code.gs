const CACHE_TTL_SECONDS = 300;
const ADMIN_SESSION_TTL_SECONDS = 7200;
const LOCK_TIMEOUT_MS = 10000;
const MAX_UPLOAD_BYTES = 3 * 1024 * 1024;
const PIPE_FIELDS = {
  includes: true,
  tech: true,
  images: true,
};
const BOOLEAN_FIELDS = {
  featured: true,
  active: true,
};
const ALLOWED_IMAGE_TYPES = {
  'image/webp': true,
  'image/jpeg': true,
  'image/png': true,
};

/**
 * Menangani permintaan GET publik: products, projects, dan settings.
 * @param {GoogleAppsScript.Events.DoGet} e
 * @returns {GoogleAppsScript.Content.TextOutput}
 */
function doGet(e) {
  try {
    const action = e && e.parameter ? String(e.parameter.action || '').trim() : '';

    if (action === 'products') {
      return jsonResponse_(true, getSheetRows_('products', true));
    }
    if (action === 'projects') {
      return jsonResponse_(true, getSheetRows_('projects', true));
    }
    if (action === 'settings') {
      return jsonResponse_(true, getSettingsMap_());
    }

    return jsonResponse_(false, null, 'Aksi tidak dikenal');
  } catch (err) {
    return jsonResponse_(false, null, err.message || 'Terjadi kesalahan server');
  }
}

/**
 * Menangani permintaan POST untuk lead publik dan operasi panel admin.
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

    if (action === 'lead') {
      return handleLead_(payload);
    }
    if (action === 'admin_login') {
      return handleAdminLogin_(payload);
    }
    if (action === 'admin_logout') {
      return handleAdminLogout_(payload);
    }

    // Semua aksi admin di bawah ini wajib memiliki token sesi yang valid.
    if (action.indexOf('admin_') === 0) {
      verifyAdminToken_(payload.token);

      if (action === 'admin_list') {
        return jsonResponse_(true, {
          products: getSheetRows_('products', false),
          projects: getSheetRows_('projects', false),
          settings: getSettingsMap_(),
        });
      }
      if (action === 'admin_save_product') {
        return jsonResponse_(true, saveRecord_('products', payload.item, 'prd'));
      }
      if (action === 'admin_delete_product') {
        return jsonResponse_(true, deleteRecord_('products', payload.id));
      }
      if (action === 'admin_save_project') {
        return jsonResponse_(true, saveRecord_('projects', payload.item, 'prj'));
      }
      if (action === 'admin_delete_project') {
        return jsonResponse_(true, deleteRecord_('projects', payload.id));
      }
      if (action === 'admin_save_settings') {
        return jsonResponse_(true, saveSettingsMap_(payload.settings || {}));
      }
      if (action === 'admin_upload_image') {
        return jsonResponse_(true, uploadImageToDrive_(payload));
      }
    }

    return jsonResponse_(false, null, 'Aksi tidak dikenal');
  } catch (err) {
    return jsonResponse_(false, null, err.message || 'Terjadi kesalahan server');
  }
}

/**
 * Mengambil baris dari sheet 'products' atau 'projects'.
 * @param {'products'|'projects'} sheetName
 * @param {boolean} onlyActive
 * @returns {Array<Object>}
 */
function getSheetRows_(sheetName, onlyActive) {
  const cache = CacheService.getScriptCache();
  const cacheKey = 'cache_' + sheetName;

  if (onlyActive) {
    const cached = cache.get(cacheKey);
    if (cached) {
      return JSON.parse(cached);
    }
  }

  const ss = getSpreadsheet_();
  const sheet = ss.getSheetByName(sheetName);
  if (!sheet) {
    throw new Error('Sheet "' + sheetName + '" tidak ditemukan');
  }

  const values = sheet.getDataRange().getValues();
  if (values.length < 2) {
    if (onlyActive) {
      cache.put(cacheKey, '[]', CACHE_TTL_SECONDS);
    }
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

    if (!onlyActive || item.active === true) {
      results.push(item);
    }
  }

  if (onlyActive) {
    cache.put(cacheKey, JSON.stringify(results), CACHE_TTL_SECONDS);
  }
  return results;
}

/**
 * Mengambil konfigurasi situs dari sheet 'settings' (opsional jika belum ada).
 * @returns {Object}
 */
function getSettingsMap_() {
  const cache = CacheService.getScriptCache();
  const cached = cache.get('cache_settings');
  if (cached) {
    return JSON.parse(cached);
  }

  const ss = getSpreadsheet_();
  const sheet = ss.getSheetByName('settings');
  if (!sheet) {
    return {};
  }

  const values = sheet.getDataRange().getValues();
  const map = {};
  for (let i = 1; i < values.length; i++) {
    const key = String(values[i][0] || '').trim();
    if (!key) continue;
    map[key] = values[i][1] === null || values[i][1] === undefined ? '' : String(values[i][1]);
  }

  cache.put('cache_settings', JSON.stringify(map), CACHE_TTL_SECONDS);
  return map;
}

/**
 * Memvalidasi dan menyimpan lead ke sheet 'leads' dengan LockService.
 * @param {Object} payload
 * @returns {GoogleAppsScript.Content.TextOutput}
 */
function handleLead_(payload) {
  if (String(payload.honeypot || '').trim() !== '') {
    return jsonResponse_(true, { saved: true });
  }

  const name = String(payload.name || '').trim();
  const contact = String(payload.contact || '').trim();
  const message = String(payload.message || '').trim();
  const need = String(payload.need || '').trim().slice(0, 100);
  const source = String(payload.source || '').trim().slice(0, 100);

  if (!name) return jsonResponse_(false, null, 'Nama wajib diisi');
  if (name.length > 100) return jsonResponse_(false, null, 'Nama maksimal 100 karakter');
  if (!contact) return jsonResponse_(false, null, 'Kontak wajib diisi');
  if (contact.length > 100) return jsonResponse_(false, null, 'Kontak maksimal 100 karakter');
  if (!message) return jsonResponse_(false, null, 'Pesan wajib diisi');
  if (message.length > 2000) return jsonResponse_(false, null, 'Pesan maksimal 2000 karakter');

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
 * Autentikasi admin menggunakan Script Property ADMIN_PASSWORD.
 */
function handleAdminLogin_(payload) {
  const expected = PropertiesService.getScriptProperties().getProperty('ADMIN_PASSWORD');
  if (!expected) {
    return jsonResponse_(false, null, 'Script Property ADMIN_PASSWORD belum diatur');
  }

  const password = String((payload && payload.password) || '');
  if (!password || password !== expected) {
    return jsonResponse_(false, null, 'Kata sandi admin salah');
  }

  const token = Utilities.getUuid();
  CacheService.getScriptCache().put('admin_token_' + token, '1', ADMIN_SESSION_TTL_SECONDS);
  return jsonResponse_(true, { token: token, expiresIn: ADMIN_SESSION_TTL_SECONDS });
}

function handleAdminLogout_(payload) {
  const token = String((payload && payload.token) || '').trim();
  if (token) {
    CacheService.getScriptCache().remove('admin_token_' + token);
  }
  return jsonResponse_(true, { loggedOut: true });
}

function verifyAdminToken_(token) {
  const clean = String(token || '').trim();
  if (!clean) {
    throw new Error('Sesi admin tidak valid atau sudah berakhir');
  }
  const valid = CacheService.getScriptCache().get('admin_token_' + clean);
  if (!valid) {
    throw new Error('Sesi admin tidak valid atau sudah berakhir');
  }
}

/**
 * Menambah atau memperbarui baris di sheet 'products' atau 'projects'.
 */
function saveRecord_(sheetName, item, idPrefix) {
  if (!item || typeof item !== 'object') {
    throw new Error('Data tidak valid');
  }

  const lock = LockService.getScriptLock();
  lock.waitLock(LOCK_TIMEOUT_MS);
  try {
    const ss = getSpreadsheet_();
    const sheet = ss.getSheetByName(sheetName);
    if (!sheet) {
      throw new Error('Sheet "' + sheetName + '" tidak ditemukan');
    }

    const values = sheet.getDataRange().getValues();
    if (values.length < 1) {
      throw new Error('Header sheet "' + sheetName + '" kosong');
    }

    const headers = values[0].map((h) => String(h || '').trim());
    const idCol = headers.indexOf('id');
    if (idCol === -1) {
      throw new Error('Kolom "id" tidak ditemukan');
    }

    const recordId = String(item.id || '').trim() || idPrefix + '-' + Date.now();
    const rowData = headers.map((key) => {
      if (key === 'id') return recordId;
      const val = item[key];
      if (BOOLEAN_FIELDS[key]) return Boolean(val);
      if (PIPE_FIELDS[key]) {
        return Array.isArray(val) ? val.map((v) => String(v).trim()).filter(Boolean).join('|') : String(val || '');
      }
      if (key === 'price') return Number(val) || 0;
      return sanitizeCell_(String(val === undefined || val === null ? '' : val).trim());
    });

    let targetRow = -1;
    for (let i = 1; i < values.length; i++) {
      if (String(values[i][idCol] || '').trim() === recordId) {
        targetRow = i + 1;
        break;
      }
    }

    if (targetRow > 0) {
      sheet.getRange(targetRow, 1, 1, headers.length).setValues([rowData]);
    } else {
      sheet.appendRow(rowData);
    }

    clearCache();
    return { id: recordId, saved: true };
  } finally {
    lock.releaseLock();
  }
}

/**
 * Menghapus baris berdasarkan id di sheet 'products' atau 'projects'.
 */
function deleteRecord_(sheetName, id) {
  const targetId = String(id || '').trim();
  if (!targetId) {
    throw new Error('ID wajib diisi');
  }

  const lock = LockService.getScriptLock();
  lock.waitLock(LOCK_TIMEOUT_MS);
  try {
    const ss = getSpreadsheet_();
    const sheet = ss.getSheetByName(sheetName);
    if (!sheet) {
      throw new Error('Sheet "' + sheetName + '" tidak ditemukan');
    }

    const values = sheet.getDataRange().getValues();
    const headers = values[0].map((h) => String(h || '').trim());
    const idCol = headers.indexOf('id');

    for (let i = 1; i < values.length; i++) {
      if (String(values[i][idCol] || '').trim() === targetId) {
        sheet.deleteRow(i + 1);
        clearCache();
        return { id: targetId, deleted: true };
      }
    }

    throw new Error('Data tidak ditemukan');
  } finally {
    lock.releaseLock();
  }
}

/**
 * Menyimpan konfigurasi profil/kontak ke sheet 'settings'.
 */
function saveSettingsMap_(settings) {
  const lock = LockService.getScriptLock();
  lock.waitLock(LOCK_TIMEOUT_MS);
  try {
    const ss = getSpreadsheet_();
    let sheet = ss.getSheetByName('settings');
    if (!sheet) {
      sheet = ss.insertSheet('settings');
    }

    sheet.clearContents();
    const rows = [['key', 'value']];
    Object.keys(settings).forEach((k) => {
      rows.push([String(k), sanitizeCell_(String(settings[k] || ''))]);
    });
    sheet.getRange(1, 1, rows.length, 2).setValues(rows);

    clearCache();
    return { saved: true };
  } finally {
    lock.releaseLock();
  }
}

/**
 * Mengunggah gambar Base64 ke folder Google Drive (DRIVE_FOLDER_ID) dan mengatur izin baca publik.
 */
function uploadImageToDrive_(payload) {
  const folderId = PropertiesService.getScriptProperties().getProperty('DRIVE_FOLDER_ID');
  if (!folderId) {
    throw new Error('Script Property DRIVE_FOLDER_ID belum diatur');
  }

  const mimeType = String(payload.mimeType || '').trim();
  if (!ALLOWED_IMAGE_TYPES[mimeType]) {
    throw new Error('Format gambar harus WebP, JPEG, atau PNG');
  }

  const base64 = String(payload.base64 || '').trim();
  if (!base64) {
    throw new Error('Data gambar kosong');
  }

  const bytes = Utilities.base64Decode(base64);
  if (bytes.length > MAX_UPLOAD_BYTES) {
    throw new Error('Ukuran gambar melebihi batas 3 MB');
  }

  const safeName = String(payload.filename || 'thumbnail.webp').replace(/[^a-zA-Z0-9._-]/g, '_');
  const blob = Utilities.newBlob(bytes, mimeType, safeName);
  const folder = DriveApp.getFolderById(folderId);
  const file = folder.createFile(blob);
  file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);

  const fileId = file.getId();
  return {
    fileId: fileId,
    url: 'https://lh3.googleusercontent.com/d/' + fileId,
  };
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
 * Utilitas untuk menghapus seluruh cache publik secara manual.
 */
function clearCache() {
  CacheService.getScriptCache().removeAll(['cache_products', 'cache_projects', 'cache_settings']);
}

/**
 * Jalankan fungsi ini satu kali di editor Apps Script untuk memicu
 * persetujuan izin Google Sheets dan Google Drive.
 */
function testPermissions() {
  getSpreadsheet_();
  const folderId = PropertiesService.getScriptProperties().getProperty('DRIVE_FOLDER_ID');
  if (folderId) {
    DriveApp.getFolderById(folderId).getName();
  } else {
    DriveApp.getRootFolder().getName();
  }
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
    settings: ['key', 'value'],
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
