import { Link } from 'react-router-dom';
import styles from './ProjectCard.module.css';

export default function ProjectCard({ project, index = 0 }) {
  const previewImage = project.images && project.images.length > 0 ? project.images[0] : '';
  const toneClass = index % 2 === 0 ? styles.toneSoft : styles.toneSurface;

  return (
    <article className={styles.card}>
      <Link to={`/karya/${project.slug}`} className={styles.cardLink}>
        <div className={`${styles.preview} ${toneClass}`}>
          <div className={styles.frame}>
            {previewImage ? (
              <img
                src={previewImage}
                alt={`Tampilan proyek ${project.title}`}
                loading="lazy"
                className={styles.image}
              />
            ) : (
              <span className={styles.placeholder}>Screenshot</span>
            )}
          </div>
        </div>

        <div className={styles.body}>
          <h3 className={styles.title}>{project.title}</h3>
          <p className={styles.summary}>{project.summary}</p>
        </div>
      </Link>
    </article>
  );
}
