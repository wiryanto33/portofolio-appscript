import { useState } from 'react';
import { submitLead } from '../lib/api';
import Button from './Button';
import styles from './ContactForm.module.css';

const INITIAL_FORM = {
  name: '',
  contact: '',
  need: 'Pembuatan Website',
  message: '',
  honeypot: '',
};

export default function ContactForm({ source = '/kontak', defaultNeed = 'Pembuatan Website', onSubmitLead }) {
  const [form, setForm] = useState({ ...INITIAL_FORM, need: defaultNeed });
  const [status, setStatus] = useState('idle'); // idle | submitting | success | error
  const [errorMsg, setErrorMsg] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    const name = form.name.trim();
    const contact = form.contact.trim();
    const message = form.message.trim();

    if (!name) {
      setStatus('error');
      setErrorMsg('Nama wajib diisi.');
      return;
    }
    if (!contact) {
      setStatus('error');
      setErrorMsg('Nomor WhatsApp atau email wajib diisi.');
      return;
    }
    if (!message) {
      setStatus('error');
      setErrorMsg('Pesan kebutuhan wajib diisi.');
      return;
    }

    setStatus('submitting');
    try {
      const payload = {
        action: 'lead',
        name,
        contact,
        need: form.need,
        message,
        source,
        honeypot: form.honeypot,
      };

      if (onSubmitLead) {
        await onSubmitLead(payload);
      } else {
        await submitLead(payload);
      }

      setStatus('success');
      setForm({ ...INITIAL_FORM, need: defaultNeed });
    } catch (err) {
      setStatus('error');
      setErrorMsg(err?.message || 'Gagal mengirim pesan. Silakan coba lagi.');
    }
  };

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      {/* Honeypot tersembunyi untuk menahan bot sederhana */}
      <div className={styles.honeypot} aria-hidden="true">
        <label htmlFor={`hp-${source}`}>Jangan isi kolom ini</label>
        <input
          id={`hp-${source}`}
          type="text"
          name="honeypot"
          tabIndex={-1}
          autoComplete="off"
          value={form.honeypot}
          onChange={handleChange}
        />
      </div>

      <div className={styles.field}>
        <label htmlFor={`name-${source}`} className={styles.label}>
          Nama
        </label>
        <input
          id={`name-${source}`}
          name="name"
          type="text"
          required
          maxLength={100}
          placeholder="Nama Anda"
          value={form.name}
          onChange={handleChange}
          className={styles.input}
        />
      </div>

      <div className={styles.field}>
        <label htmlFor={`contact-${source}`} className={styles.label}>
          WhatsApp atau Email
        </label>
        <input
          id={`contact-${source}`}
          name="contact"
          type="text"
          required
          maxLength={100}
          placeholder="0812... atau email@domain.com"
          value={form.contact}
          onChange={handleChange}
          className={styles.input}
        />
      </div>

      <div className={styles.field}>
        <label htmlFor={`need-${source}`} className={styles.label}>
          Kebutuhan
        </label>
        <select
          id={`need-${source}`}
          name="need"
          value={form.need}
          onChange={handleChange}
          className={styles.input}
        >
          <option value="Pembuatan Website">Pembuatan Website</option>
          <option value="Aplikasi Mobile">Aplikasi Mobile</option>
          <option value="Produk Digital">Produk Digital</option>
          <option value="Lainnya">Lainnya</option>
        </select>
      </div>

      <div className={styles.field}>
        <label htmlFor={`message-${source}`} className={styles.label}>
          Ceritakan kebutuhan Anda
        </label>
        <textarea
          id={`message-${source}`}
          name="message"
          rows={4}
          required
          maxLength={2000}
          placeholder="Jelaskan singkat tujuan, fitur utama, atau pertanyaan Anda"
          value={form.message}
          onChange={handleChange}
          className={styles.textarea}
        />
      </div>

      {status === 'error' && (
        <p role="alert" className={styles.error}>
          {errorMsg}
        </p>
      )}

      {status === 'success' && (
        <p role="status" className={styles.success}>
          Pesan Anda sudah diterima. Saya akan segera menghubungi Anda kembali.
        </p>
      )}

      <div>
        <Button type="submit" disabled={status === 'submitting'}>
          {status === 'submitting' ? 'Mengirim...' : 'Kirim pesan'}
        </Button>
      </div>
    </form>
  );
}
