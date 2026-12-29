import Button from './Button';

/**
 * Menampilkan status memuat, gagal (dengan tombol Coba lagi), atau kosong secara seragam.
 */
export default function StatusBlock({ loading, error, onRetry, empty, emptyMessage }) {
  if (loading) {
    return (
      <div className="empty-state" role="status" aria-live="polite">
        <p style={{ margin: 0 }}>Memuat data...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="empty-state" role="alert">
        <p style={{ margin: '0 0 16px' }}>{error}</p>
        {onRetry && (
          <Button variant="outline" onClick={onRetry}>
            Coba lagi
          </Button>
        )}
      </div>
    );
  }

  if (empty) {
    return (
      <div className="empty-state">
        <p style={{ margin: 0 }}>{emptyMessage || 'Belum ada data tersedia.'}</p>
      </div>
    );
  }

  return null;
}
