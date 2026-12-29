import { useMemo, useState } from 'react';
import ProjectCard from '../components/ProjectCard';
import StatusBlock from '../components/StatusBlock';
import { fetchProjects } from '../lib/api';
import { useApiData } from '../lib/useApiData';
import { usePageMeta } from '../lib/usePageMeta';

const TYPES = ['Semua', 'Web', 'Mobile'];

export default function Works() {
  usePageMeta('Portofolio', 'Daftar karya pembuatan website dan aplikasi mobile.');
  const [selectedType, setSelectedType] = useState('Semua');
  const { data, loading, error, reload } = useApiData(fetchProjects);

  const projects = useMemo(() => {
    if (selectedType === 'Semua') return data;
    return data.filter((p) => p.type === selectedType);
  }, [data, selectedType]);

  return (
    <section className="section">
      <div className="container">
        <div className="section-header">
          <h1>Portofolio</h1>
        </div>

        <div className="filter-bar">
          <div className="pill-group" role="group" aria-label="Filter jenis proyek">
            {TYPES.map((type) => (
              <button
                key={type}
                type="button"
                className={`pill ${selectedType === type ? 'pill-active' : ''}`}
                aria-pressed={selectedType === type}
                onClick={() => setSelectedType(type)}
              >
                {type}
              </button>
            ))}
          </div>
        </div>

        {loading || error || projects.length === 0 ? (
          <StatusBlock
            loading={loading}
            error={error}
            onRetry={reload}
            empty={projects.length === 0}
            emptyMessage="Belum ada proyek pada kategori ini."
          />
        ) : (
          <div className="grid-3">
            {projects.map((project, index) => (
              <ProjectCard key={project.id} project={project} index={index} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
