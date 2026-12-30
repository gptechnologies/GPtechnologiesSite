import react from '@vitejs/plugin-react';
import { defineConfig, type PreviewServer, type ViteDevServer } from 'vite';
import routes from './vercel.json';

function voicemail(server: ViteDevServer | PreviewServer) {
  server.middlewares.use((req, res, next) => {
    const path = req.url?.split('?')[0];
    const route = routes.rewrites.find(({ source }) => path === source || path === source + '/');
    if (path && route) req.url = route.destination + req.url!.slice(path.length);
    if (req.url !== '/api/demo-requests') return next();
    import('./server/preview.mjs')
      .then(({ handleRequest }) => handleRequest(req, res))
      .catch(() => {
        res.statusCode = 503;
        res.end();
      });
  });
}

export default defineConfig({
  plugins: [
    react(),
    { name: 'voicemail', configureServer: voicemail, configurePreviewServer: voicemail },
  ],
  build: { rollupOptions: { input: ['index.html', ...routes.rewrites.map(({ destination }) => destination.slice(1))] } },
});
