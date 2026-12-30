import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { GalleryPreview } from '../components/GalleryPreview';
import { ProjectPage } from '../components/ProjectPage';
import { projects } from '../data/projects';
import { features } from './features';
import '../components/project-illustrations.css';

const cot = projects.find(project => project.id === 'cot')!;

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ProjectPage
      id={cot.id}
      title="Commitment of Traders charts"
      subtitle="Weekly positioning of non-commercials"
      intro="Visualizes long and short positioning of non-commercials from COT data to show net positioning and change over time."
      preview={{
        id: 'chart-preview',
        label: 'Chart preview',
        content: (
          <GalleryPreview
            id="chart-preview"
            label="Illustrative weekly replay"
            demo="cot"
            description="Sample long and short futures positions and weekly change bars cycle through British Pound, Euro FX, and Japanese Yen."
          />
        ),
      }}
      features={features}
      productLink={cot.link}
      productLabel="Open COT Charts"
    />
  </StrictMode>,
);
