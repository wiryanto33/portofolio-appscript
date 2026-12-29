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

function postAction(body) {
  const baseUrl = ensureApiUrl();
  return requestJson(baseUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'text/plain;charset=utf-8',
    },
    body: JSON.stringify(body),
  });
}

export async function fetchProducts() {
  const baseUrl = ensureApiUrl();
  const sep = baseUrl.includes('?') ? '&' : '?';
  const data = await requestJson(`${baseUrl}${sep}action=products`);
  return Array.isArray(data) ? data : [];
}

export async function fetchProjects() {
  const baseUrl = ensureApiUrl();
  const sep = baseUrl.includes('?') ? '&' : '?';
  const data = await requestJson(`${baseUrl}${sep}action=projects`);
  return Array.isArray(data) ? data : [];
}

export async function fetchSettings() {
  if (!API_URL) return {};
  const sep = API_URL.includes('?') ? '&' : '?';
  const data = await requestJson(`${API_URL}${sep}action=settings`);
  return data && typeof data === 'object' ? data : {};
}

export function submitLead(leadPayload) {
  return postAction({
    ...leadPayload,
    action: 'lead',
  });
}

export function adminLogin(password) {
  return postAction({ action: 'admin_login', password });
}

export function adminLogout(token) {
  return postAction({ action: 'admin_logout', token });
}

export function adminFetchAll(token) {
  return postAction({ action: 'admin_list', token });
}

export function adminSaveProduct(token, item) {
  return postAction({ action: 'admin_save_product', token, item });
}

export function adminDeleteProduct(token, id) {
  return postAction({ action: 'admin_delete_product', token, id });
}

export function adminSaveProject(token, item) {
  return postAction({ action: 'admin_save_project', token, item });
}

export function adminDeleteProject(token, id) {
  return postAction({ action: 'admin_delete_project', token, id });
}

export function adminSaveSettings(token, settings) {
  return postAction({ action: 'admin_save_settings', token, settings });
}

export function adminUploadImage(token, filePayload) {
  return postAction({ action: 'admin_upload_image', token, ...filePayload });
}
