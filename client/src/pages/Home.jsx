import React, { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import { motion, useMotionValueEvent, useReducedMotion, useScroll } from 'framer-motion';
import { ArrowDownRight, ArrowUp, ArrowUpRight, Download, Mail, Menu, Phone, X } from 'lucide-react';
import { portfolioConfig } from '../config/portfolioConfig';
import IdentityFrame from '../components/IdentityFrame';

const ProjectDrawer = lazy(() => import('../components/ProjectDrawer'));

const E_COMMERCE_PROJECT = { id: 'e-commerce-website', title: 'E-Commerce-Website' };
const FALLBACK_PROJECTS = [
  { id: 'employee-management', title: 'Employee Management System' },
  { id: 'secure-user-management', title: 'Secure User Management System' },
  { id: 'velora-showroom', title: 'Velora Showroom Management Project' },
  E_COMMERCE_PROJECT
];

const navigation = [
  ['About', '#about'],
  ['Skills', '#skills'],
  ['Experience', '#experience'],
  ['Projects', '#work'],
  ['Education', '#education']
];

const trackedSectionIds = ['about', 'skills', 'work', 'experience', 'education', 'contact'];

function Reveal({ children }) {
  const reducedMotion = useReducedMotion();
  return (
    <motion.div
      initial={reducedMotion ? false : { opacity: 0, y: 12 }}
      whileInView={reducedMotion ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.52, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

export default function Home() {
  const { scrollY, scrollYProgress } = useScroll();
  const reducedMotion = useReducedMotion();
  const [activeSection, setActiveSection] = useState('');
  const [isScrolled, setIsScrolled] = useState(false);
  const [showNavName, setShowNavName] = useState(false);
  const [projects, setProjects] = useState(FALLBACK_PROJECTS);
  const [selectedProject, setSelectedProject] = useState(null);
  const [search, setSearch] = useState('');
  const [technology, setTechnology] = useState('All technologies');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [contactForm, setContactForm] = useState({ fullName: '', email: '', subject: '', message: '' });
  const [contactState, setContactState] = useState({ loading: false, success: '', error: '' });

  useMotionValueEvent(scrollY, 'change', (latest) => {
    const nextIsScrolled = latest > 12;
    setIsScrolled((current) => current === nextIsScrolled ? current : nextIsScrolled);
  });

  useEffect(() => {
    let animationFrame = 0;
    const updateActiveSection = () => {
      animationFrame = 0;
      const headerHeight = document.querySelector('header')?.getBoundingClientRect().height || 68;
      const marker = headerHeight + 24;
      let nextSection = '';

      for (const id of trackedSectionIds) {
        const section = document.getElementById(id);
        if (section && section.getBoundingClientRect().top <= marker) nextSection = id;
      }

      const heroNameRect = document.querySelector('.hero-heading')?.getBoundingClientRect();
      const nextShowNavName = heroNameRect ? heroNameRect.bottom <= headerHeight : window.scrollY > 220;

      setActiveSection((current) => current === nextSection ? current : nextSection);
      setShowNavName((current) => current === nextShowNavName ? current : nextShowNavName);
    };
    const scheduleUpdate = () => {
      if (!animationFrame) animationFrame = window.requestAnimationFrame(updateActiveSection);
    };

    scheduleUpdate();
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate);

    return () => {
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
      if (animationFrame) window.cancelAnimationFrame(animationFrame);
    };
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    fetch(`${portfolioConfig.apiBaseUrl}/projects`, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error(`Project request failed with status ${response.status}`);
        return response.json();
      })
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          const apiProjects = data.map((project) => (
            project?.title === 'E-Commerce Platform'
              ? { ...project, title: E_COMMERCE_PROJECT.title }
              : project
          ));
          const includesECommerce = apiProjects.some(
            (project) => typeof project?.title === 'string'
              && project.title.trim().toLowerCase() === E_COMMERCE_PROJECT.title.toLowerCase()
          );
          setProjects(includesECommerce ? apiProjects : [...apiProjects, E_COMMERCE_PROJECT]);
        }
      })
      .catch((error) => {
        if (error.name !== 'AbortError') console.warn('Showing local project details because the project API is unavailable.', error);
      });

    return () => controller.abort();
  }, []);

  const technologies = useMemo(
    () => ['All technologies', ...new Set(projects.flatMap((project) => project.technologies || []))],
    [projects]
  );

  const filteredProjects = useMemo(() => {
    const query = search.trim().toLowerCase();
    return projects.filter((project) => {
      const matchesTechnology = technology === 'All technologies'
        || (project.technologies || []).includes(technology);
      const searchable = [project.title, project.summary, ...(project.technologies || [])]
        .join(' ')
        .toLowerCase();
      return matchesTechnology && (!query || searchable.includes(query));
    });
  }, [projects, search, technology]);

  const handleContactSubmit = async (event) => {
    event.preventDefault();
    setContactState({ loading: true, success: '', error: '' });

    try {
      const response = await fetch(`${portfolioConfig.apiBaseUrl}/contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(contactForm)
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'The message could not be submitted. Please try again.');

      const emailStatus = data.notificationStatus === 'sent'
        ? 'An email notification was sent.'
        : data.notificationStatus === 'failed'
          ? 'Email delivery failed; please contact me directly.'
          : 'Email notifications are not configured; please contact me directly.';
      setContactState({
        loading: false,
        success: `Message saved (reference ${data.referenceId}). ${emailStatus}`,
        error: ''
      });
      setContactForm({ fullName: '', email: '', subject: '', message: '' });
    } catch (error) {
      setContactState({
        loading: false,
        success: '',
        error: error.message || 'The contact service is unavailable. Please email me directly.'
      });
    }
  };

  const handleAnchorNavigation = (event) => {
    if (!(event.target instanceof Element)) return;
    const anchor = event.target.closest('a[href^="#"]');
    if (!anchor) return;

    const targetId = anchor.getAttribute('href')?.slice(1);
    const target = targetId ? document.getElementById(targetId) : null;
    if (!target) return;

    event.preventDefault();
    setMobileNavOpen(false);
    if (trackedSectionIds.includes(targetId)) setActiveSection(targetId);
    else if (targetId === 'top') setActiveSection('');
    if (window.location.hash !== `#${targetId}`) {
      window.history.pushState(null, '', `#${targetId}`);
    }
    const headerHeight = document.querySelector('header')?.getBoundingClientRect().height || 0;
    const topOffset = targetId === 'top' ? 0 : headerHeight + 12;
    const targetTop = target.getBoundingClientRect().top + window.scrollY - topOffset;
    window.scrollTo({ top: Math.max(0, targetTop), behavior: reducedMotion ? 'auto' : 'smooth' });
  };

  const closeMobileMenu = () => setMobileNavOpen(false);

  return (
    <div id="top" onClick={handleAnchorNavigation} className="min-h-screen bg-[var(--paper)] text-[var(--ink)]">
      <motion.div
        aria-hidden="true"
        className="fixed inset-x-0 top-0 z-[60] h-0.5 origin-left bg-[var(--forest)]"
        style={{ scaleX: scrollYProgress }}
      />

      <header className={`site-header sticky top-0 z-50 border-b border-[var(--line)] ${isScrolled ? 'site-header-scrolled' : ''}`}>
        <div className="page-width flex h-[68px] items-center justify-between gap-5">
          <a href="#top" onClick={closeMobileMenu} className="flex items-center gap-2 text-sm font-semibold tracking-tight text-[var(--ink)]" aria-label="Abhishek Gupta — home">
            <span className="nav-portrait-frame">
              <img src={portfolioConfig.profile.imagePath} alt="Abhishek Gupta" className="nav-portrait" />
            </span>
            <span
              aria-hidden={!showNavName}
              className={`display-font nav-brand-name text-[1.4rem] leading-none tracking-[-0.025em] text-[var(--ink)] sm:text-[1.6rem] ${showNavName ? 'nav-brand-name-visible' : ''}`}
            >
              Abhishek Gupta<span className="text-[var(--clay)]">.</span>
            </span>
          </a>

          <nav aria-label="Main navigation" className="hidden items-center gap-7 md:flex">
            {navigation.map(([label, href]) => (
              <a
                key={href}
                href={href}
                aria-current={activeSection === href.slice(1) ? 'location' : undefined}
                className={`nav-link text-[0.76rem] font-medium text-[var(--muted)] transition-colors hover:text-[var(--forest)] ${activeSection === href.slice(1) ? 'nav-link-active' : ''}`}
              >
                {label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <a
              href="#contact"
              aria-current={activeSection === 'contact' ? 'location' : undefined}
              className={`nav-contact hidden border-b border-[var(--forest)] pb-1 text-xs font-semibold text-[var(--forest)] sm:inline-flex ${activeSection === 'contact' ? 'nav-contact-active' : ''}`}
            >
              Get in touch <span aria-hidden="true" className="ml-1">↗</span>
            </a>
            <a
              href={portfolioConfig.profile.resumePdfPath}
              download="Abhishek_Gupta_Professional_Resume.pdf"
              aria-label="Download Abhishek Gupta's resume"
              className="hidden items-center gap-2 rounded-full border border-[var(--line)] px-4 py-2 text-xs font-semibold text-[var(--ink)] transition-colors hover:border-[var(--forest)] sm:inline-flex"
            >
              <Download size={14} strokeWidth={1.8} /> Resume
            </a>
            <button
              type="button"
              className="grid h-10 w-10 place-items-center text-[var(--ink)] md:hidden"
              aria-label={mobileNavOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileNavOpen}
              aria-controls="mobile-navigation"
              onClick={() => setMobileNavOpen((open) => !open)}
            >
              {mobileNavOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {mobileNavOpen && (
          <nav id="mobile-navigation" aria-label="Mobile navigation" className="border-t border-[var(--line)] bg-[var(--paper)] px-5 py-3 md:hidden">
            {navigation.map(([label, href]) => (
              <a
                key={href}
                href={href}
                onClick={closeMobileMenu}
                aria-current={activeSection === href.slice(1) ? 'location' : undefined}
                className={`mobile-nav-link block border-b border-[var(--line)] py-3 text-sm text-[var(--ink)] last:border-0 ${activeSection === href.slice(1) ? 'mobile-nav-link-active' : ''}`}
              >
                {label}
              </a>
            ))}
            <a
              href="#contact"
              onClick={closeMobileMenu}
              aria-current={activeSection === 'contact' ? 'location' : undefined}
              className={`mt-3 inline-flex py-2 text-sm font-semibold text-[var(--forest)] ${activeSection === 'contact' ? 'mobile-nav-link-active' : ''}`}
            >
              Get in touch ↗
            </a>
            <a href={portfolioConfig.profile.resumePdfPath} download="Abhishek_Gupta_Professional_Resume.pdf" className="ml-5 inline-flex py-2 text-sm font-semibold text-[var(--forest)]">
              Download resume
            </a>
          </nav>
        )}
      </header>

      <main>
        <section className="page-width hero-grid min-h-[calc(100svh-68px)] pt-8 pb-10 md:pt-10 md:pb-12">
          <div className="relative z-10">
            <p className="eyebrow mb-7">Full-stack developer · Bhopal, India</p>
            <motion.h1
              className="display-font hero-heading"
              initial={reducedMotion ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: 'easeOut' }}
            >
              Abhishek<br />Gupta<span className="text-[var(--clay)]">.</span>
            </motion.h1>
            <p className="mt-6 text-lg font-medium tracking-tight text-[var(--forest)] sm:text-xl">
              {portfolioConfig.profile.title}
            </p>
            <p className="mt-4 max-w-[34rem] text-sm leading-7 text-[var(--muted)] sm:text-base">
              {portfolioConfig.profile.intro}
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <a href="#work" className="button-primary">
                Explore my work <ArrowDownRight size={16} />
              </a>
              <a href={portfolioConfig.profile.resumePdfPath} download="Abhishek_Gupta_Professional_Resume.pdf" className="button-secondary">
                <Download size={15} /> Download resume
              </a>
            </div>

            <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-[var(--line)] pt-4 text-xs text-[var(--muted)]">
              <a href={`mailto:${portfolioConfig.profile.email}`} className="transition-colors hover:text-[var(--forest)]">
                {portfolioConfig.profile.email}
              </a>
              <a href={portfolioConfig.socials.github} target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-[var(--forest)]">
                GitHub <ArrowUpRight size={12} className="ml-0.5 inline" />
              </a>
              {portfolioConfig.socials.linkedin && (
                <a href={portfolioConfig.socials.linkedin} target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-[var(--forest)]">
                  LinkedIn <ArrowUpRight size={12} className="ml-0.5 inline" />
                </a>
              )}
            </div>
          </div>

          <div className="hero-visual">
            <IdentityFrame />
          </div>
        </section>

        <section id="about" className="section-rule scroll-mt-20">
          <Reveal><div className="page-width grid gap-8 py-16 md:grid-cols-[0.7fr_1.3fr] md:gap-16 md:py-24">
            <div>
              <p className="eyebrow">01 / About</p>
              <h2 className="display-font mt-4 text-4xl leading-none sm:text-5xl">My background</h2>
            </div>
            <div className="max-w-3xl">
              <p className="text-lg leading-8 text-[var(--ink)] sm:text-xl sm:leading-9">
                I’m pursuing an MCA at Technocrats Institute of Technology in Bhopal and working as a Frontend Developer Intern at ACT T Connect Pvt. Ltd.
              </p>
              <p className="mt-5 text-sm leading-7 text-[var(--muted)] sm:text-base">
                I enjoy turning practical problems into clear, useful web experiences. My work and learning span frontend development, Java and Spring Boot, REST APIs, and databases. I value steady learning, careful problem-solving, and working well with a team.
              </p>
            </div>
          </div></Reveal>
        </section>

        <section id="skills" className="section-rule scroll-mt-20 bg-[#eeefea]">
          <Reveal><div className="page-width py-16 md:py-20">
            <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="eyebrow">02 / Skills</p>
                <h2 className="display-font mt-4 text-4xl leading-none sm:text-5xl">Technical toolkit</h2>
              </div>
              <p className="max-w-sm text-sm leading-6 text-[var(--muted)]">A practical toolkit built through coursework, internship work, and personal projects.</p>
            </div>
            <div className="grid border-t border-[var(--line)] sm:grid-cols-2">
              {[
                ['Frontend', ['HTML', 'CSS', 'JavaScript', 'React', 'Tailwind CSS']],
                ['Backend', ['Java', 'Spring Boot', 'Node.js', 'Express']],
                ['Data', ['MySQL', 'MongoDB']],
                ['Tools', ['Git', 'GitHub', 'Postman', 'VS Code']]
              ].map(([category, items]) => (
                <div key={category} className="skill-row grid gap-3 border-b border-[var(--line)] py-5 sm:grid-cols-[115px_1fr] sm:gap-5">
                  <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--forest)]">{category}</h3>
                  <ul className="flex flex-wrap gap-x-4 gap-y-2">
                    {items.map((item) => (
                      <li key={item} className="text-sm text-[var(--ink)]">{item}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div></Reveal>
        </section>

        <section id="work" className="section-rule scroll-mt-20">
          <Reveal><div className="page-width py-16 md:py-24">
            <div className="flex flex-col gap-7 md:flex-row md:items-end md:justify-between">
              <div>
                <p className="eyebrow">03 / Selected work</p>
                <h2 className="display-font mt-4 text-4xl leading-none sm:text-5xl">Projects</h2>
              </div>
              <div className="flex flex-wrap gap-3">
                <label className="sr-only" htmlFor="project-search">Search projects</label>
                <input
                  id="project-search"
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search projects"
                  className="form-control min-h-11 w-full sm:w-48"
                />
                {technologies.length > 1 && (
                  <>
                    <label className="sr-only" htmlFor="technology-filter">Filter by technology</label>
                    <select
                      id="technology-filter"
                      value={technology}
                      onChange={(event) => setTechnology(event.target.value)}
                      className="form-control min-h-11 w-full sm:w-48"
                    >
                      {technologies.map((item) => <option key={item}>{item}</option>)}
                    </select>
                  </>
                )}
              </div>
            </div>

            <p className="mt-8 text-xs text-[var(--muted)]" aria-live="polite">
              {filteredProjects.length} {filteredProjects.length === 1 ? 'project' : 'projects'}
            </p>
            <div className="mt-2">
              {filteredProjects.length > 0 ? filteredProjects.map((project, index) => (
                <article key={project.id || project.title} className="project-row">
                  <span className="project-index" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
                  <div>
                    {project.status && <p className="eyebrow !text-[var(--muted)]">{project.status}</p>}
                    <h3 className="display-font mt-2 text-3xl leading-tight sm:text-4xl">{project.title}</h3>
                    {project.summary && <p className="mt-3 max-w-2xl text-sm leading-6 text-[var(--muted)]">{project.summary}</p>}
                    {project.technologies?.length > 0 && (
                      <ul className="mt-4 flex flex-wrap gap-2" aria-label="Technologies used">
                        {project.technologies.map((item) => <li className="tag" key={item}>{item}</li>)}
                      </ul>
                    )}
                  </div>
                  {project.summary || project.overview || project.features?.length || project.githubUrl || project.liveDemoUrl ? (
                    <button
                      type="button"
                      onClick={() => setSelectedProject(project)}
                      aria-haspopup="dialog"
                      className="project-action mt-5 inline-flex items-center gap-2 whitespace-nowrap text-xs font-semibold text-[var(--forest)] hover:text-[var(--clay)]"
                    >
                      View details <ArrowUpRight size={15} />
                    </button>
                  ) : <span aria-hidden="true" />}
                </article>
              )) : (
                <div className="border-t border-[var(--line)] py-12 text-center">
                  <p className="display-font text-3xl">No projects match that search.</p>
                  <button type="button" className="mt-3 text-sm font-medium text-[var(--forest)] underline underline-offset-4" onClick={() => { setSearch(''); setTechnology('All technologies'); }}>
                    Clear filters
                  </button>
                </div>
              )}
            </div>
          </div></Reveal>
        </section>

        <section id="experience" className="section-rule scroll-mt-20 bg-[#eeefea]">
          <Reveal><div className="page-width py-16 md:py-20">
            <p className="eyebrow">04 / Experience</p>
            <h2 className="display-font mt-4 text-4xl leading-none sm:text-5xl">Professional experience</h2>
            <div className="timeline-item mt-9">
              <p className="text-xs font-medium uppercase tracking-[0.1em] text-[var(--muted)]">
                {portfolioConfig.experience[0].period}
              </p>
              <div>
                <h3 className="text-lg font-semibold">{portfolioConfig.experience[0].role}</h3>
                <p className="mt-1 text-sm text-[var(--forest)]">{portfolioConfig.experience[0].company} · Bhopal, Madhya Pradesh</p>
                <ul className="mt-4 max-w-2xl space-y-2 text-sm leading-6 text-[var(--muted)]">
                  {portfolioConfig.experience[0].highlights.map((item) => <li key={item}>{item}</li>)}
                </ul>
              </div>
            </div>
          </div></Reveal>
        </section>

        <section id="education" className="section-rule scroll-mt-20">
          <Reveal><div className="page-width grid gap-8 py-16 md:grid-cols-[0.7fr_1.3fr] md:gap-16 md:py-20">
            <div>
              <p className="eyebrow">05 / Education</p>
              <h2 className="display-font mt-4 text-4xl leading-none sm:text-5xl">Academic background</h2>
            </div>
            <div>
              {portfolioConfig.education.slice(0, 2).map((item) => (
                <article key={item.degree} className="timeline-item first:mt-0">
                  <p className="text-xs font-medium uppercase tracking-[0.1em] text-[var(--muted)]">{item.period}</p>
                  <div>
                    <h3 className="font-semibold">{item.degree}</h3>
                    <p className="mt-1 text-sm text-[var(--muted)]">{item.institution}</p>
                  </div>
                </article>
              ))}
            </div>
          </div></Reveal>
        </section>

        <section id="resume" className="section-rule scroll-mt-20 bg-[var(--forest)] text-white">
          <Reveal><div className="page-width flex flex-col gap-5 py-10 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.14em] text-white/65">Want the full overview?</p>
              <h2 className="display-font mt-2 text-3xl sm:text-4xl">View or download my resume.</h2>
            </div>
            <a href={portfolioConfig.profile.resumePdfPath} download="Abhishek_Gupta_Professional_Resume.pdf" className="inline-flex min-h-11 items-center gap-2 self-start rounded-full border border-white/35 px-5 text-xs font-semibold text-white transition-colors hover:bg-white hover:text-[var(--forest)] sm:self-center">
              <Download size={15} /> Download resume
            </a>
          </div></Reveal>
        </section>

        <section id="contact" className="section-rule scroll-mt-20">
          <Reveal><div className="page-width contact-layout py-16 md:py-24">
            <div className="contact-copy">
              <p className="eyebrow">06 / Contact</p>
              <h2 className="display-font mt-4 text-4xl leading-none sm:text-5xl">Let’s talk.</h2>
              <p className="mt-5 max-w-md text-sm leading-7 text-[var(--muted)]">
                Have a question, project, or opportunity? Send a note using the form—or reach me directly.
              </p>
              <div className="contact-channels">
                <a href={`mailto:${portfolioConfig.profile.email}`} className="contact-channel">
                  <span className="contact-channel-icon"><Mail size={17} strokeWidth={1.8} /></span>
                  <span className="contact-channel-copy">
                    <span className="contact-channel-label">Email</span>
                    <span className="contact-channel-value">{portfolioConfig.profile.email}</span>
                  </span>
                  <ArrowUpRight size={15} aria-hidden="true" />
                </a>
                <a href={`tel:${portfolioConfig.profile.phone.replace(/[^\d+]/g, '')}`} className="contact-channel">
                  <span className="contact-channel-icon"><Phone size={17} strokeWidth={1.8} /></span>
                  <span className="contact-channel-copy">
                    <span className="contact-channel-label">Phone</span>
                    <span className="contact-channel-value">{portfolioConfig.profile.phone}</span>
                  </span>
                  <ArrowUpRight size={15} aria-hidden="true" />
                </a>
              </div>

              <div className="contact-social-card">
                <div>
                  <p className="contact-channel-label">Explore my work</p>
                  <p className="mt-1 text-sm font-medium text-[var(--ink)]">Browse my code and projects on GitHub.</p>
                </div>
                <a
                  href={portfolioConfig.socials.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="contact-social-action"
                >
                  GitHub <ArrowUpRight size={14} />
                </a>
              </div>
            </div>

            <div className="contact-form-card">
              <div className="contact-form-heading">
                <div>
                  <h3 className="text-lg font-semibold tracking-tight">Send a message</h3>
                  <p className="mt-1 text-xs leading-5 text-[var(--muted)]">Share a few details so I know how to help.</p>
                </div>
                <span className="contact-form-icon" aria-hidden="true"><Mail size={18} strokeWidth={1.8} /></span>
              </div>

              <form onSubmit={handleContactSubmit} className="contact-form">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="fullName" className="mb-1.5 block text-xs font-semibold">Your name</label>
                    <input id="fullName" name="name" autoComplete="name" type="text" required minLength={2} maxLength={100} value={contactForm.fullName} onChange={(event) => setContactForm({ ...contactForm, fullName: event.target.value })} className="form-control" />
                  </div>
                  <div>
                    <label htmlFor="email" className="mb-1.5 block text-xs font-semibold">Email address</label>
                    <input id="email" name="email" autoComplete="email" type="email" required maxLength={254} value={contactForm.email} onChange={(event) => setContactForm({ ...contactForm, email: event.target.value })} className="form-control" />
                  </div>
                </div>

                <div>
                  <label htmlFor="subject" className="mb-1.5 block text-xs font-semibold">Subject</label>
                  <input id="subject" name="subject" type="text" required minLength={3} maxLength={150} value={contactForm.subject} onChange={(event) => setContactForm({ ...contactForm, subject: event.target.value })} className="form-control" />
                </div>
                <div>
                  <label htmlFor="message" className="mb-1.5 block text-xs font-semibold">Message</label>
                  <textarea id="message" name="message" rows={5} required minLength={10} maxLength={2000} value={contactForm.message} onChange={(event) => setContactForm({ ...contactForm, message: event.target.value })} className="form-control resize-y" />
                  <p className="mt-1 text-right text-[11px] text-[var(--muted)]">{contactForm.message.length}/2000</p>
                </div>
                {contactState.success && <p role="status" aria-live="polite" className="border border-emerald-800/20 bg-emerald-900/5 p-3 text-sm text-emerald-900">{contactState.success}</p>}
                {contactState.error && <p role="alert" className="border border-red-800/20 bg-red-900/5 p-3 text-sm text-red-900">{contactState.error}</p>}
                <button type="submit" disabled={contactState.loading} className="button-primary contact-submit disabled:cursor-not-allowed disabled:opacity-60">
                  {contactState.loading ? 'Sending…' : 'Send message'} <ArrowUpRight size={15} />
                </button>
              </form>
            </div>
          </div></Reveal>
        </section>
      </main>

      <footer className="site-footer">
        <div className="page-width">
          <div className="footer-main">
            <a href="#top" className="footer-brand" aria-label="Abhishek Gupta, back to top">
              <span className="footer-mark" aria-hidden="true">AG</span>
              <span>
                <span className="footer-name">Abhishek Gupta</span>
                <span className="footer-location">Full-Stack Developer · Bhopal, India</span>
              </span>
            </a>

            <nav className="footer-group" aria-label="Footer navigation">
              <h2 className="footer-heading">Explore</h2>
              <div className="footer-links">
                {navigation.map(([label, href]) => (
                  <a key={href} href={href} className="footer-link">{label}</a>
                ))}
                <a href="#contact" className="footer-link">Contact</a>
              </div>
            </nav>

            <div className="footer-group">
              <h2 className="footer-heading">Connect</h2>
              <div className="footer-links">
                <a href={`mailto:${portfolioConfig.profile.email}`} className="footer-link">{portfolioConfig.profile.email}</a>
                <a href={portfolioConfig.socials.github} target="_blank" rel="noopener noreferrer" className="footer-link">GitHub <ArrowUpRight size={13} /></a>
                {portfolioConfig.socials.linkedin && (
                  <a href={portfolioConfig.socials.linkedin} target="_blank" rel="noopener noreferrer" className="footer-link">LinkedIn <ArrowUpRight size={13} /></a>
                )}
              </div>
            </div>

            <a href="#top" className="footer-top-link">
              Back to top <ArrowUp size={14} />
            </a>
          </div>

          <div className="footer-bottom">
            <p>© {new Date().getFullYear()} Abhishek Gupta</p>
            <p>Bhopal, Madhya Pradesh, India</p>
          </div>
        </div>
      </footer>

      {selectedProject && (
        <Suspense fallback={null}>
          <ProjectDrawer project={selectedProject} onClose={() => setSelectedProject(null)} />
        </Suspense>
      )}
    </div>
  );
}
