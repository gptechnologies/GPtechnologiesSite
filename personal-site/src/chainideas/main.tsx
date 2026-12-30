import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { ProjectPage } from '../components/ProjectPage';
import { ScannerShowcase } from './ScannerShowcase';
import { features } from './features';
import './style.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ProjectPage
      id="chainideas"
      title="ChainIdeas"
      subtitle="Solana market scanner."
      intro="Discover unusual volume, emerging trading pairs, and high-momentum activity across Solana — in a dedicated workspace that brings the market into focus."
      preview={{ id: 'scanner', label: 'Scanner', content: <ScannerShowcase /> }}
      features={features}
    />
  </StrictMode>,
);
