import { useEffect, type ReactNode } from 'react';
import { Footer, Header } from '../SiteChrome';
import { demoEmail } from '../voicemail/config';
import { Icon } from '../voicemail/Icon';
import { ProjectFeatures, type ProjectFeature } from './ProjectFeatures';
import '../voicemail/style.css';
import './project-page.css';

type ProjectPageProps = {
  id: string;
  title: string;
  subtitle: string;
  intro: string;
  preview: { id: string; label: string; content: ReactNode };
  features: ProjectFeature[];
  productLink?: string;
  productLabel?: string;
};

export function ProjectPage({ id, title, subtitle, intro, preview, features, productLink, productLabel }: ProjectPageProps) {
  const previewId = preview.id;
  const projectLinks = [
    { label: 'Overview', href: '#overview' },
    ...(id === 'chainideas' ? [] : [{ label: preview.label, href: '#' + previewId }]),
    { label: 'Under the hood', href: '#under-the-hood' },
  ];

  useEffect(() => {
    const target = location.hash.slice(1);
    if (['overview', previewId, 'under-the-hood'].includes(target)) {
      document.getElementById(target)?.scrollIntoView({ behavior: 'instant' });
    }
  }, [previewId]);

  return (
    <div className={'project-page ' + id + '-page'}>
      <Header projectLinks={projectLinks} />
      <main className="wrap">
        <section className="project-hero" id="overview" aria-labelledby="project-name" tabIndex={-1}>
          <a className="project-back" href="/#projects"><span aria-hidden="true">←</span> Back to work</a>
          <h1 id="project-name">{title}</h1>
          <div className="project-hero-copy">
            <p className="project-subtitle">{subtitle}</p>
            <p className="project-intro">{intro}</p>
          </div>
          <a className="project-hood-cue" href="#under-the-hood">
            <span>
              See under the hood
              <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M12 3v17M5 13l7 7 7-7" />
              </svg>
            </span>
          </a>
          <div className="project-hero-preview">{preview.content}</div>
        </section>
        <ProjectFeatures features={features} />
        <div className="project-next">
          <a href="/#projects"><span aria-hidden="true">←</span> Explore more work</a>
          {productLink ? (
            <a href={productLink}>{productLabel ?? 'Open ' + title} <span aria-hidden="true">{productLink.startsWith('/') ? '→' : '↗'}</span></a>
          ) : (
            <a href={'mailto:' + demoEmail + '?subject=' + encodeURIComponent(title + ' inquiry')}>
              <Icon name="message" /> Get in touch
            </a>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
