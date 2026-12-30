import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';

export type ProjectFeature = {
  label: string;
} & ({
  description: string;
  tags: string[];
  illustration: ReactNode;
} | { content: ReactNode });

export function ProjectFeatures({ features }: { features: ProjectFeature[] }) {
  const [active, setActive] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const id = useId();

  function navigate(event: KeyboardEvent, index: number) {
    let next: number;
    switch (event.key) {
      case 'ArrowRight': next = (index + 1) % features.length; break;
      case 'ArrowLeft': next = (index + features.length - 1) % features.length; break;
      case 'Home': next = 0; break;
      case 'End': next = features.length - 1; break;
      default: return;
    }

    event.preventDefault();
    setActive(next);
    tabs.current[next]?.focus();
  }

  return (
    <section className="project-features" id="under-the-hood" aria-labelledby={id + '-heading'} tabIndex={-1}>
      <h2 id={id + '-heading'}>Under the hood<span>.</span></h2>
      <div className="project-feature-tabs" role="tablist" aria-label="Project features">
        {features.map(({ label }, index) => (
          <button
            key={label}
            ref={element => { tabs.current[index] = element; }}
            id={id + '-tab-' + index}
            role="tab"
            type="button"
            aria-selected={active === index}
            aria-controls={id + '-panel-' + index}
            tabIndex={active === index ? 0 : -1}
            onClick={() => setActive(index)}
            onKeyDown={event => navigate(event, index)}
          >
            {label}
          </button>
        ))}
      </div>
      {features.map((feature, index) => (
        <div
          className={'content' in feature ? 'project-feature-panel is-full-width' : 'project-feature-panel'}
          key={feature.label}
          id={id + '-panel-' + index}
          role="tabpanel"
          aria-labelledby={id + '-tab-' + index}
          tabIndex={0}
          hidden={active !== index}
        >
          {'content' in feature ? feature.content : (
            <>
              <div>
                <p>{feature.description}</p>
                <ul className="project-feature-tags" aria-label="Technologies">
                  {feature.tags.map(tag => <li key={tag}>{tag}</li>)}
                </ul>
              </div>
              {feature.illustration}
            </>
          )}
        </div>
      ))}
    </section>
  );
}
