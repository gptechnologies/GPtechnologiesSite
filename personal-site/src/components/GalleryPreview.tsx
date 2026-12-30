import { createElement, useState } from 'react';
import { Icon } from '../voicemail/Icon';
import '../gallery-previews/gallery-replay';
import '../voicemail-agents-panel.js';

type GalleryPreviewProps = {
  id: string;
  label: string;
  description: string;
  demo: 'crow' | 'cot' | 'voicemail';
};

export function GalleryPreview({ id, label, description, demo }: GalleryPreviewProps) {
  const [paused, setPaused] = useState(false);
  const animation = demo === 'voicemail' ? 'voicemail-agents-panel' : 'gallery-replay';

  return (
    <section
      id={id}
      className={demo === 'voicemail' ? 'project-preview' : 'project-preview project-preview-square'}
      aria-label={label}
      tabIndex={-1}
    >
      <div className="project-preview-art" role="img" aria-label={description}>
        {createElement(animation, {
          'aria-hidden': true,
          'data-demo': demo,
          paused: paused ? '' : undefined,
        })}
      </div>
      <div className="project-preview-caption">
        <span>{label}</span>
        <button type="button" onClick={() => setPaused(!paused)}>
          <Icon name={paused ? 'play' : 'pause'} />
          {paused ? 'Resume animation' : 'Pause animation'}
        </button>
      </div>
    </section>
  );
}
