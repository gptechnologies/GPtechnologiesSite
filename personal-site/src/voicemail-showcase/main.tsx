import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { GalleryPreview } from '../components/GalleryPreview';
import { ProjectPage } from '../components/ProjectPage';
import { features } from './features';
import '../components/project-illustrations.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ProjectPage
      id="voicemail"
      title="Voicemail Agent"
      subtitle="Replace your voicemail with an AI agent"
      intro="Only if a caller would otherwise go to voicemail, your AI will pick up and answer questions, book meetings or follow-ups, and send confirmations to the business and caller."
      preview={{
        id: 'call-preview',
        label: 'Call preview',
        content: (
          <GalleryPreview
            id="call-preview"
            label="Illustrative call preview"
            demo="voicemail"
            description="A missed call goes to the AI agent. It answers, books a meeting, and sends confirmations to the caller and business."
          />
        ),
      }}
      features={features}
      productLink="/voicemail#example"
      productLabel="Listen to sample calls"
    />
  </StrictMode>,
);
