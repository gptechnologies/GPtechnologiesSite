import { useId, useRef, useState, type KeyboardEvent, type ReactNode, type TouchEvent } from 'react';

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
  const swipeStart = useRef<{ x: number; y: number; identifier: number } | null>(null);

  function startSwipe(event: TouchEvent<HTMLElement>) {
    if (event.touches.length !== 1) {
      swipeStart.current = null;
      return;
    }

    const touch = event.touches[0];
    swipeStart.current = { x: touch.clientX, y: touch.clientY, identifier: touch.identifier };
  }

  function endSwipe(event: TouchEvent<HTMLElement>) {
    const start = swipeStart.current;
    swipeStart.current = null;
    if (!start) return;

    const touch = Array.from(event.changedTouches).find(touch => touch.identifier === start.identifier);
    if (!touch) return;

    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    if (Math.abs(dx) < 48 || Math.abs(dx) <= Math.abs(dy) * 1.35) return;

    if (event.cancelable) event.preventDefault();
    const direction = dx < 0 ? 1 : -1;
    setActive(current => (current + direction + features.length) % features.length);
  }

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
    <section
      className="project-features"
      id="under-the-hood"
      aria-labelledby={id + '-heading'}
      tabIndex={-1}
      onTouchStart={startSwipe}
      onTouchEnd={endSwipe}
      onTouchCancel={() => { swipeStart.current = null; }}
    >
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
