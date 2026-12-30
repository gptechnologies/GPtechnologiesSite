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
    { label: preview.label, href: '#' + previewId },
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
          <a className="project-back" href={'/work#' + id}><span aria-hidden="true">←</span> Back to work</a>
          <div className="project-hero-main">
            <div>
              <h1 id="project-name">{title}<span aria-hidden="true">.</span></h1>
              <p className="project-subtitle">{subtitle}</p>
            </div>
            <a className="project-down" href={'#' + previewId} aria-label={'Explore ' + preview.label.toLowerCase()}>
              <span aria-hidden="true">↓</span>
            </a>
          </div>
          <p className="project-intro">{intro}</p>
        </section>
        {preview.content}
        <ProjectFeatures features={features} />
        <div className="project-next">
          <a href="/work#projects"><span aria-hidden="true">←</span> Explore more work</a>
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
