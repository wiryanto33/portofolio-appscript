import { useCallback, useEffect, useState } from 'react';
import Button from '../components/Button';
import { SITE_CONFIG } from '../data/mock';
import {
  adminDeleteProduct,
  adminDeleteProject,
  adminFetchAll,
  adminLogin,
  adminLogout,
  adminSaveProduct,
  adminSaveProject,
  adminSaveSettings,
  adminUploadImage,
} from '../lib/api';
import { prepareImageForUpload } from '../lib/imageUpload';
import { useSiteConfig } from '../lib/siteContext';
import { usePageMeta } from '../lib/usePageMeta';
import styles from './Admin.module.css';

const TOKEN_KEY = 'portfolio_admin_token';

const EMPTY_PRODUCT = {
  id: '',
  slug: '',
  name: '',
  category: 'Template',
  price: 0,
  summary: '',
  description: '',
  includesText: '',
  image: '',
  demo_url: '',
  featured: false,
  active: true,
};

const EMPTY_PROJECT = {
  id: '',
  slug: '',
  title: '',
  type: 'Web',
  client: '',
  summary: '',
  problem: '',
  solution: '',
  result: '',
  techText: '',
  images: [],
  featured: false,
  active: true,
};

function toSlug(text) {
  return String(text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

export default function Admin() {
  usePageMeta('Panel Admin', 'Kelola portofolio, produk digital, dan profil situs.', {
    noindex: true,
  });

  const { refreshSite } = useSiteConfig();
  const [token, setToken] = useState(() => sessionStorage.getItem(TOKEN_KEY) || '');
  const [password, setPassword] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  const [tab, setTab] = useState('products'); // products | projects | settings
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [notice, setNotice] = useState({ type: '', text: '' });

  const [products, setProducts] = useState([]);
  const [projects, setProjects] = useState([]);
  const [settings, setSettings] = useState({ ...SITE_CONFIG });

  const [productForm, setProductForm] = useState(null);
  const [projectForm, setProjectForm] = useState(null);

  const handleAuthError = useCallback((err) => {
    const msg = err?.message || 'Terjadi kesalahan.';
    if (msg.toLowerCase().includes('sesi admin')) {
      sessionStorage.removeItem(TOKEN_KEY);
      setToken('');
    }
    setNotice({ type: 'error', text: msg });
  }, []);

  const loadAll = useCallback(
    async (activeToken) => {
      if (!activeToken) return;
      setLoading(true);
      setNotice({ type: '', text: '' });
      try {
        const res = await adminFetchAll(activeToken);
        setProducts(Array.isArray(res.products) ? res.products : []);
        setProjects(Array.isArray(res.projects) ? res.projects : []);
        setSettings({ ...SITE_CONFIG, ...(res.settings || {}) });
      } catch (err) {
        handleAuthError(err);
      } finally {
        setLoading(false);
      }
    },
    [handleAuthError]
  );

  useEffect(() => {
    if (token) {
      loadAll(token);
    }
  }, [token, loadAll]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setNotice({ type: '', text: '' });
    setAuthLoading(true);
    try {
      const res = await adminLogin(password);
      sessionStorage.setItem(TOKEN_KEY, res.token);
      setToken(res.token);
      setPassword('');
    } catch (err) {
      setNotice({ type: 'error', text: err?.message || 'Login gagal.' });
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      if (token) await adminLogout(token);
    } catch {
      // Abaikan error logout
    }
    sessionStorage.removeItem(TOKEN_KEY);
    setToken('');
    setProductForm(null);
    setProjectForm(null);
  };

  const handleUploadFile = async (file, onSuccess) => {
    setUploading(true);
    setNotice({ type: '', text: '' });
    try {
      const prepared = await prepareImageForUpload(file);
      const res = await adminUploadImage(token, prepared);
      onSuccess(res.url);
      setNotice({ type: 'success', text: 'Gambar berhasil diunggah ke Google Drive.' });
    } catch (err) {
      handleAuthError(err);
    } finally {
      setUploading(false);
    }
  };

  const openEditProduct = (item) => {
    setProductForm({
      ...EMPTY_PRODUCT,
      ...item,
      includesText: Array.isArray(item.includes) ? item.includes.join(' | ') : '',
    });
    setNotice({ type: '', text: '' });
  };

  const saveProduct = async (e) => {
    e.preventDefault();
    setSaving(true);
    setNotice({ type: '', text: '' });
    try {
      const payload = {
        ...productForm,
        slug: productForm.slug.trim() || toSlug(productForm.name),
        price: Number(productForm.price) || 0,
        includes: productForm.includesText
          .split('|')
          .map((s) => s.trim())
          .filter(Boolean),
      };
      await adminSaveProduct(token, payload);
      setProductForm(null);
      await loadAll(token);
      setNotice({ type: 'success', text: 'Produk berhasil disimpan.' });
    } catch (err) {
      handleAuthError(err);
    } finally {
      setSaving(false);
    }
  };

  const removeProduct = async (id, name) => {
    if (!window.confirm(`Hapus produk "${name}"?`)) return;
    setSaving(true);
    try {
      await adminDeleteProduct(token, id);
      await loadAll(token);
      setNotice({ type: 'success', text: 'Produk dihapus.' });
    } catch (err) {
      handleAuthError(err);
    } finally {
      setSaving(false);
    }
  };

  const openEditProject = (item) => {
    setProjectForm({
      ...EMPTY_PROJECT,
      ...item,
      techText: Array.isArray(item.tech) ? item.tech.join(' | ') : '',
      images: Array.isArray(item.images) ? item.images : [],
    });
    setNotice({ type: '', text: '' });
  };

  const saveProject = async (e) => {
    e.preventDefault();
    setSaving(true);
    setNotice({ type: '', text: '' });
    try {
      const payload = {
        ...projectForm,
        slug: projectForm.slug.trim() || toSlug(projectForm.title),
        tech: projectForm.techText
          .split('|')
          .map((s) => s.trim())
          .filter(Boolean),
      };
      await adminSaveProject(token, payload);
      setProjectForm(null);
      await loadAll(token);
      setNotice({ type: 'success', text: 'Proyek berhasil disimpan.' });
    } catch (err) {
      handleAuthError(err);
    } finally {
      setSaving(false);
    }
  };

  const removeProject = async (id, title) => {
    if (!window.confirm(`Hapus proyek "${title}"?`)) return;
    setSaving(true);
    try {
      await adminDeleteProject(token, id);
      await loadAll(token);
      setNotice({ type: 'success', text: 'Proyek dihapus.' });
    } catch (err) {
      handleAuthError(err);
    } finally {
      setSaving(false);
    }
  };

  const saveSettings = async (e) => {
    e.preventDefault();
    setSaving(true);
    setNotice({ type: '', text: '' });
    try {
      await adminSaveSettings(token, settings);
      await refreshSite();
      setNotice({ type: 'success', text: 'Profil dan pengaturan situs berhasil disimpan.' });
    } catch (err) {
      handleAuthError(err);
    } finally {
      setSaving(false);
    }
  };

  if (!token) {
    return (
      <section className="section">
        <div className="container">
          <div className={styles.loginBox}>
            <h1>Panel Admin</h1>
            <p className={styles.muted}>Masuk untuk mengelola karya, produk, dan thumbnail Google Drive.</p>

            <form onSubmit={handleLogin} className={styles.form}>
              <div className={styles.field}>
                <label htmlFor="admin-password" className={styles.label}>
                  Kata sandi admin
                </label>
                <input
                  id="admin-password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={styles.input}
                  placeholder="Masukkan kata sandi"
                />
              </div>

              {notice.text && (
                <p role="alert" className={styles.error}>
                  {notice.text}
                </p>
              )}

              <Button type="submit" disabled={authLoading}>
                {authLoading ? 'Memeriksa...' : 'Masuk'}
              </Button>
            </form>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="section">
      <div className="container">
        <div className={styles.topBar}>
          <div>
            <h1>Panel Admin</h1>
            <p className={styles.muted}>Data tersimpan di Google Sheets dan gambar di Google Drive.</p>
          </div>
          <Button variant="outline" onClick={handleLogout}>
            Keluar
          </Button>
        </div>

        <div className={styles.tabs} role="tablist" aria-label="Menu admin">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'products'}
            className={`pill ${tab === 'products' ? 'pill-active' : ''}`}
            onClick={() => {
              setTab('products');
              setProductForm(null);
            }}
          >
            Produk ({products.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'projects'}
            className={`pill ${tab === 'projects' ? 'pill-active' : ''}`}
            onClick={() => {
              setTab('projects');
              setProjectForm(null);
            }}
          >
            Proyek ({projects.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'settings'}
            className={`pill ${tab === 'settings' ? 'pill-active' : ''}`}
            onClick={() => setTab('settings')}
          >
            Profil &amp; Kontak
          </button>
        </div>

        {notice.text && (
          <p
            role={notice.type === 'error' ? 'alert' : 'status'}
            className={notice.type === 'error' ? styles.error : styles.success}
          >
            {notice.text}
          </p>
        )}

        {loading ? (
          <div className="empty-state">Memuat data admin...</div>
        ) : (
          <>
            {tab === 'products' && !productForm && (
              <div>
                <div className={styles.listHeader}>
                  <h2>Daftar Produk</h2>
                  <Button onClick={() => openEditProduct(EMPTY_PRODUCT)}>+ Tambah produk</Button>
                </div>
                {products.length === 0 ? (
                  <div className="empty-state">Belum ada produk di sheet.</div>
                ) : (
                  <div className={styles.itemList}>
                    {products.map((item) => (
                      <article key={item.id} className={styles.itemRow}>
                        <div className={styles.itemInfo}>
                          {item.image && (
                            <img src={item.image} alt="" className={styles.thumbSmall} />
                          )}
                          <div>
                            <strong>{item.name}</strong>
                            <p className={styles.mutedSmall}>
                              {item.category} &middot; Rp {Number(item.price || 0).toLocaleString('id-ID')} &middot;{' '}
                              {item.active ? 'Aktif' : 'Nonaktif'}
                            </p>
                          </div>
                        </div>
                        <div className={styles.rowActions}>
                          <Button variant="outline" onClick={() => openEditProduct(item)}>
                            Edit
                          </Button>
                          <button
                            type="button"
                            className={styles.deleteBtn}
                            onClick={() => removeProduct(item.id, item.name)}
                            disabled={saving}
                          >
                            Hapus
                          </button>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </div>
            )}

            {tab === 'products' && productForm && (
              <form onSubmit={saveProduct} className={styles.editorCard}>
                <div className={styles.listHeader}>
                  <h2>{productForm.id ? 'Edit Produk' : 'Tambah Produk'}</h2>
                  <Button variant="outline" onClick={() => setProductForm(null)}>
                    Batal
                  </Button>
                </div>

                <div className={styles.formGrid}>
                  <div className={styles.field}>
                    <label className={styles.label}>Nama produk</label>
                    <input
                      required
                      className={styles.input}
                      value={productForm.name}
                      onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                    />
                  </div>
                  <div className={styles.field}>
                    <label className={styles.label}>Slug URL (opsional)</label>
                    <input
                      className={styles.input}
                      placeholder="otomatis dari nama"
                      value={productForm.slug}
                      onChange={(e) => setProductForm({ ...productForm, slug: e.target.value })}
                    />
                  </div>
                  <div className={styles.field}>
                    <label className={styles.label}>Kategori</label>
                    <select
                      className={styles.input}
                      value={productForm.category}
                      onChange={(e) => setProductForm({ ...productForm, category: e.target.value })}
                    >
                      <option value="Template">Template</option>
                      <option value="Source code">Source code</option>
                      <option value="E-book">E-book</option>
                    </select>
                  </div>
                  <div className={styles.field}>
                    <label className={styles.label}>Harga (angka rupiah)</label>
                    <input
                      type="number"
                      min="0"
                      className={styles.input}
                      value={productForm.price}
                      onChange={(e) => setProductForm({ ...productForm, price: e.target.value })}
                    />
                  </div>
                </div>

                <div className={styles.field}>
                  <label className={styles.label}>Ringkasan singkat</label>
                  <input
                    className={styles.input}
                    value={productForm.summary}
                    onChange={(e) => setProductForm({ ...productForm, summary: e.target.value })}
                  />
                </div>

                <div className={styles.field}>
                  <label className={styles.label}>Deskripsi lengkap</label>
                  <textarea
                    rows={3}
                    className={styles.textarea}
                    value={productForm.description}
                    onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
                  />
                </div>

                <div className={styles.field}>
                  <label className={styles.label}>Isi paket (pisahkan dengan tanda | )</label>
                  <input
                    className={styles.input}
                    placeholder="Kode sumber | Panduan instalasi | Template Sheets"
                    value={productForm.includesText}
                    onChange={(e) => setProductForm({ ...productForm, includesText: e.target.value })}
                  />
                </div>

                <div className={styles.field}>
                  <label className={styles.label}>Thumbnail Produk (Google Drive)</label>
                  <div className={styles.uploadRow}>
                    <input
                      className={styles.input}
                      placeholder="URL gambar atau unggah dari file"
                      value={productForm.image}
                      onChange={(e) => setProductForm({ ...productForm, image: e.target.value })}
                    />
                    <label className={styles.uploadBtn}>
                      {uploading ? 'Mengunggah...' : 'Unggah Gambar'}
                      <input
                        type="file"
                        accept="image/webp,image/jpeg,image/png"
                        hidden
                        disabled={uploading}
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            handleUploadFile(file, (url) =>
                              setProductForm((prev) => ({ ...prev, image: url }))
                            );
                          }
                          e.target.value = '';
                        }}
                      />
                    </label>
                  </div>
                  {productForm.image && (
                    <img src={productForm.image} alt="Pratinjau thumbnail" className={styles.previewImg} />
                  )}
                </div>

                <div className={styles.field}>
                  <label className={styles.label}>URL Demo (opsional)</label>
                  <input
                    className={styles.input}
                    value={productForm.demo_url}
                    onChange={(e) => setProductForm({ ...productForm, demo_url: e.target.value })}
                  />
                </div>

                <div className={styles.checkboxRow}>
                  <label className={styles.checkboxLabel}>
                    <input
                      type="checkbox"
                      checked={Boolean(productForm.featured)}
                      onChange={(e) => setProductForm({ ...productForm, featured: e.target.checked })}
                    />
                    Tampilkan di Beranda (Unggulan)
                  </label>
                  <label className={styles.checkboxLabel}>
                    <input
                      type="checkbox"
                      checked={Boolean(productForm.active)}
                      onChange={(e) => setProductForm({ ...productForm, active: e.target.checked })}
                    />
                    Aktif (tampil ke publik)
                  </label>
                </div>

                {notice.text && (
                  <p
                    role={notice.type === 'error' ? 'alert' : 'status'}
                    className={notice.type === 'error' ? styles.error : styles.success}
                  >
                    {notice.text}
                  </p>
                )}

                <div>
                  <Button type="submit" disabled={saving || uploading}>
                    {saving ? 'Menyimpan...' : 'Simpan Produk'}
                  </Button>
                </div>
              </form>
            )}

            {tab === 'projects' && !projectForm && (
              <div>
                <div className={styles.listHeader}>
                  <h2>Daftar Proyek</h2>
                  <Button onClick={() => openEditProject(EMPTY_PROJECT)}>+ Tambah proyek</Button>
                </div>
                {projects.length === 0 ? (
                  <div className="empty-state">Belum ada proyek di sheet.</div>
                ) : (
                  <div className={styles.itemList}>
                    {projects.map((item) => (
                      <article key={item.id} className={styles.itemRow}>
                        <div className={styles.itemInfo}>
                          {item.images?.[0] && (
                            <img src={item.images[0]} alt="" className={styles.thumbSmall} />
                          )}
                          <div>
                            <strong>{item.title}</strong>
                            <p className={styles.mutedSmall}>
                              {item.type} &middot; {item.client || '-'} &middot;{' '}
                              {item.active ? 'Aktif' : 'Nonaktif'}
                            </p>
                          </div>
                        </div>
                        <div className={styles.rowActions}>
                          <Button variant="outline" onClick={() => openEditProject(item)}>
                            Edit
                          </Button>
                          <button
                            type="button"
                            className={styles.deleteBtn}
                            onClick={() => removeProject(item.id, item.title)}
                            disabled={saving}
                          >
                            Hapus
                          </button>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </div>
            )}

            {tab === 'projects' && projectForm && (
              <form onSubmit={saveProject} className={styles.editorCard}>
                <div className={styles.listHeader}>
                  <h2>{projectForm.id ? 'Edit Proyek' : 'Tambah Proyek'}</h2>
                  <Button variant="outline" onClick={() => setProjectForm(null)}>
                    Batal
                  </Button>
                </div>

                <div className={styles.formGrid}>
                  <div className={styles.field}>
                    <label className={styles.label}>Judul proyek</label>
                    <input
                      required
                      className={styles.input}
                      value={projectForm.title}
                      onChange={(e) => setProjectForm({ ...projectForm, title: e.target.value })}
                    />
                  </div>
                  <div className={styles.field}>
                    <label className={styles.label}>Slug URL (opsional)</label>
                    <input
                      className={styles.input}
                      placeholder="otomatis dari judul"
                      value={projectForm.slug}
                      onChange={(e) => setProjectForm({ ...projectForm, slug: e.target.value })}
                    />
                  </div>
                  <div className={styles.field}>
                    <label className={styles.label}>Tipe</label>
                    <select
                      className={styles.input}
                      value={projectForm.type}
                      onChange={(e) => setProjectForm({ ...projectForm, type: e.target.value })}
                    >
                      <option value="Web">Web</option>
                      <option value="Mobile">Mobile</option>
                    </select>
                  </div>
                  <div className={styles.field}>
                    <label className={styles.label}>Klien</label>
                    <input
                      className={styles.input}
                      value={projectForm.client}
                      onChange={(e) => setProjectForm({ ...projectForm, client: e.target.value })}
                    />
                  </div>
                </div>

                <div className={styles.field}>
                  <label className={styles.label}>Ringkasan</label>
                  <input
                    className={styles.input}
                    value={projectForm.summary}
                    onChange={(e) => setProjectForm({ ...projectForm, summary: e.target.value })}
                  />
                </div>

                <div className={styles.field}>
                  <label className={styles.label}>Masalah</label>
                  <textarea
                    rows={2}
                    className={styles.textarea}
                    value={projectForm.problem}
                    onChange={(e) => setProjectForm({ ...projectForm, problem: e.target.value })}
                  />
                </div>

                <div className={styles.field}>
                  <label className={styles.label}>Solusi</label>
                  <textarea
                    rows={2}
                    className={styles.textarea}
                    value={projectForm.solution}
                    onChange={(e) => setProjectForm({ ...projectForm, solution: e.target.value })}
                  />
                </div>

                <div className={styles.field}>
                  <label className={styles.label}>Hasil</label>
                  <textarea
                    rows={2}
                    className={styles.textarea}
                    value={projectForm.result}
                    onChange={(e) => setProjectForm({ ...projectForm, result: e.target.value })}
                  />
                </div>

                <div className={styles.field}>
                  <label className={styles.label}>Teknologi (pisahkan dengan tanda | )</label>
                  <input
                    className={styles.input}
                    placeholder="React | Vite | Apps Script"
                    value={projectForm.techText}
                    onChange={(e) => setProjectForm({ ...projectForm, techText: e.target.value })}
                  />
                </div>

                <div className={styles.field}>
                  <label className={styles.label}>Galeri Gambar Proyek (Google Drive)</label>
                  <label className={styles.uploadBtn}>
                    {uploading ? 'Mengunggah...' : '+ Unggah Screenshot'}
                    <input
                      type="file"
                      accept="image/webp,image/jpeg,image/png"
                      hidden
                      disabled={uploading}
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          handleUploadFile(file, (url) =>
                            setProjectForm((prev) => ({
                              ...prev,
                              images: [...(prev.images || []), url],
                            }))
                          );
                        }
                        e.target.value = '';
                      }}
                    />
                  </label>

                  {projectForm.images.length > 0 && (
                    <div className={styles.galleryPreview}>
                      {projectForm.images.map((url, idx) => (
                        <div key={url + idx} className={styles.galleryThumbWrap}>
                          <img src={url} alt={`Screenshot ${idx + 1}`} className={styles.previewImg} />
                          <button
                            type="button"
                            className={styles.deleteBtn}
                            onClick={() =>
                              setProjectForm((prev) => ({
                                ...prev,
                                images: prev.images.filter((_, i) => i !== idx),
                              }))
                            }
                          >
                            Hapus gambar
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className={styles.checkboxRow}>
                  <label className={styles.checkboxLabel}>
                    <input
                      type="checkbox"
                      checked={Boolean(projectForm.featured)}
                      onChange={(e) => setProjectForm({ ...projectForm, featured: e.target.checked })}
                    />
                    Tampilkan di Beranda (Pilihan)
                  </label>
                  <label className={styles.checkboxLabel}>
                    <input
                      type="checkbox"
                      checked={Boolean(projectForm.active)}
                      onChange={(e) => setProjectForm({ ...projectForm, active: e.target.checked })}
                    />
                    Aktif (tampil ke publik)
                  </label>
                </div>

                {notice.text && (
                  <p
                    role={notice.type === 'error' ? 'alert' : 'status'}
                    className={notice.type === 'error' ? styles.error : styles.success}
                  >
                    {notice.text}
                  </p>
                )}

                <div>
                  <Button type="submit" disabled={saving || uploading}>
                    {saving ? 'Menyimpan...' : 'Simpan Proyek'}
                  </Button>
                </div>
              </form>
            )}

            {tab === 'settings' && (
              <form onSubmit={saveSettings} className={styles.editorCard}>
                <h2>Profil &amp; Kontak Situs</h2>
                <div className={styles.formGrid}>
                  <div className={styles.field}>
                    <label className={styles.label}>Nama atau Merek</label>
                    <input
                      className={styles.input}
                      value={settings.brandName || ''}
                      onChange={(e) => setSettings({ ...settings, brandName: e.target.value })}
                    />
                  </div>
                  <div className={styles.field}>
                    <label className={styles.label}>Nomor WhatsApp (format 62...)</label>
                    <input
                      className={styles.input}
                      value={settings.waNumber || ''}
                      onChange={(e) => setSettings({ ...settings, waNumber: e.target.value })}
                    />
                  </div>
                  <div className={styles.field}>
                    <label className={styles.label}>Tampilan Nomor WhatsApp</label>
                    <input
                      className={styles.input}
                      placeholder="0812-3456-7890"
                      value={settings.waDisplay || ''}
                      onChange={(e) => setSettings({ ...settings, waDisplay: e.target.value })}
                    />
                  </div>
                  <div className={styles.field}>
                    <label className={styles.label}>Email</label>
                    <input
                      className={styles.input}
                      value={settings.email || ''}
                      onChange={(e) => setSettings({ ...settings, email: e.target.value })}
                    />
                  </div>
                </div>

                <div className={styles.field}>
                  <label className={styles.label}>Judul Hero</label>
                  <input
                    className={styles.input}
                    value={settings.heroTitle || ''}
                    onChange={(e) => setSettings({ ...settings, heroTitle: e.target.value })}
                  />
                </div>

                <div className={styles.field}>
                  <label className={styles.label}>Subjudul Hero</label>
                  <textarea
                    rows={2}
                    className={styles.textarea}
                    value={settings.heroSubtitle || ''}
                    onChange={(e) => setSettings({ ...settings, heroSubtitle: e.target.value })}
                  />
                </div>

                <div className={styles.field}>
                  <label className={styles.label}>Tagline Footer</label>
                  <input
                    className={styles.input}
                    value={settings.tagline || ''}
                    onChange={(e) => setSettings({ ...settings, tagline: e.target.value })}
                  />
                </div>

                <div>
                  <Button type="submit" disabled={saving}>
                    {saving ? 'Menyimpan...' : 'Simpan Pengaturan'}
                  </Button>
                </div>
              </form>
            )}
          </>
        )}
      </div>
    </section>
  );
}
