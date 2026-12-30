import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { ProjectPage } from '../components/ProjectPage';
import { GalleryPreview } from '../components/GalleryPreview';
import { projects } from '../data/projects';
import { features } from './features';
import './style.css';

const crow = projects.find(project => project.id === 'crow')!;

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ProjectPage
      id={crow.id}
      title={crow.title}
      subtitle="Peer-to-peer escrow on Arbitrum."
      intro="Set the terms, choose your arbitrators, and lock funds upfront. Crow fixes the parties and payout rules at creation, so everyone knows how the agreement will be settled."
      preview={{
        id: 'escrow-lifecycle',
        label: 'Escrow lifecycle',
        content: (
          <GalleryPreview
            id="escrow-lifecycle"
            label="Illustrative escrow lifecycle"
            demo="crow"
            description="A sample 2,500 USDC agreement on Arbitrum. The buyer funds the escrow, the seller confirms the agreement, and the chosen arbitrator approves a payout or refund."
          />
        ),
      }}
      features={features}
      productLink={crow.link}
    />
  </StrictMode>,
);
