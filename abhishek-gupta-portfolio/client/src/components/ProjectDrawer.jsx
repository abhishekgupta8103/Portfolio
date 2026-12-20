import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Github, X } from 'lucide-react';

export default function ProjectDrawer({ project, onClose }) {
  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    const handleEsc = (event) => {
      if (event.key === 'Escape') onClose();
    };

    if (project) document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleEsc);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleEsc);
    };
  }, [onClose, project]);

  return (
    <AnimatePresence>
      {project && (
        <div className="fixed inset-0 z-[70] flex justify-end" role="dialog" aria-modal="true" aria-labelledby="drawer-title">
          <motion.button
            type="button"
            aria-label="Close project details"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 cursor-default bg-[rgb(20_29_24/48%)] backdrop-blur-[2px]"
          />
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 h-full w-full max-w-2xl overflow-y-auto border-l border-[var(--line)] bg-[var(--paper)] px-6 py-7 shadow-2xl sm:px-10 sm:py-10"
          >
            <div className="flex items-start justify-between gap-5 border-b border-[var(--line)] pb-6">
              <div>
                <p className="eyebrow">{project.status || 'Project details'}</p>
                <h2 id="drawer-title" className="display-font mt-3 text-4xl leading-tight sm:text-5xl">
                  {project.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close project details"
                className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-[var(--line)] text-[var(--ink)] transition-colors hover:border-[var(--forest)] hover:text-[var(--forest)]"
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-8 py-7 text-sm leading-7 text-[var(--muted)]">
              <div className="flex flex-wrap gap-3">
                {project.githubUrl ? (
                  <a href={project.githubUrl} target="_blank" rel="noopener noreferrer" className="button-secondary min-h-10">
                    <Github size={15} /> Source repository <ArrowUpRight size={14} />
                  </a>
                ) : (
                  <span className="inline-flex min-h-10 items-center gap-2 border border-[var(--line)] px-3 text-xs text-[var(--muted)]">
                    <Github size={15} /> No public repository link provided
                  </span>
                )}
                {project.liveDemoUrl ? (
                  <a href={project.liveDemoUrl} target="_blank" rel="noopener noreferrer" className="button-primary min-h-10">
                    Live demo <ArrowUpRight size={14} />
                  </a>
                ) : (
                  <span className="inline-flex min-h-10 items-center border border-[var(--line)] px-3 text-xs text-[var(--muted)]">
                    No live demo link provided
                  </span>
                )}
              </div>

              {project.imageUrl && (
                <div className="overflow-hidden border border-[var(--line)] bg-[var(--surface)]">
                  <img src={project.imageUrl} alt={`${project.title} project preview`} loading="lazy" className="max-h-72 w-full object-cover" />
                </div>
              )}

              {(project.overview || project.summary) && (
                <div>
                  <h3 className="eyebrow mb-2">Overview</h3>
                  <p>{project.overview || project.summary}</p>
                </div>
              )}

              {(project.problemStatement || project.solution) && (
                <div className="grid gap-6 border-y border-[var(--line)] py-6 sm:grid-cols-2">
                  {project.problemStatement && (
                    <div>
                      <h3 className="eyebrow mb-2">Problem</h3>
                      <p>{project.problemStatement}</p>
                    </div>
                  )}
                  {project.solution && (
                    <div>
                      <h3 className="eyebrow mb-2">Approach</h3>
                      <p>{project.solution}</p>
                    </div>
                  )}
                </div>
              )}

              {(project.architecture || project.techDecisions) && (
                <div>
                  <h3 className="eyebrow mb-2">Architecture and technology</h3>
                  {project.architecture && <p>{project.architecture}</p>}
                  {project.techDecisions && <p className="mt-3">{project.techDecisions}</p>}
                </div>
              )}

              {project.features?.length > 0 && (
                <div>
                  <h3 className="eyebrow mb-3">Included work</h3>
                  <ul className="grid gap-x-6 gap-y-2 sm:grid-cols-2">
                    {project.features.map((feature) => (
                      <li key={feature} className="border-t border-[var(--line)] pt-2 text-[var(--ink)]">{feature}</li>
                    ))}
                  </ul>
                </div>
              )}

              {project.challenges && (
                <div className="border-y border-[var(--line)] py-5">
                  <h3 className="eyebrow mb-2">Challenges</h3>
                  <p>{project.challenges}</p>
                </div>
              )}

              {project.technologies?.length > 0 && (
                <div>
                  <h3 className="eyebrow mb-3">Technologies</h3>
                  <ul className="flex flex-wrap gap-2">
                    {project.technologies.map((technology) => (
                      <li key={technology} className="tag">{technology}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
