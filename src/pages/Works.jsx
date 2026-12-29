import { useMemo, useState } from 'react';
import ProjectCard from '../components/ProjectCard';
import { MOCK_PROJECTS } from '../data/mock';

const TYPES = ['Semua', 'Web', 'Mobile'];

export default function Works() {
  const [selectedType, setSelectedType] = useState('Semua');

  const projects = useMemo(() => {
    const active = MOCK_PROJECTS.filter((p) => p.active);
    if (selectedType === 'Semua') return active;
    return active.filter((p) => p.type === selectedType);
  }, [selectedType]);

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

        {projects.length === 0 ? (
          <div className="empty-state">
            <p>Belum ada proyek pada kategori ini.</p>
          </div>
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
