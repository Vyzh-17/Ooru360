import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';
import { handleLiveNewsRequest } from './server/liveNewsHandler.js';

function ooru360LiveNewsPlugin() {
  return {
    name: 'ooru360-live-news-middleware',
    configureServer(server) {
      server.middlewares.use('/api/live-news', async (req, res) => {
        try {
          const url = new URL(req.url, 'http://localhost');
          const params = Object.fromEntries(url.searchParams.entries());
          const payload = await handleLiveNewsRequest(params);
          res.statusCode = 200;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify(payload));
        } catch (err) {
          res.statusCode = 500;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ error: err.message || 'Failed to fetch live news.' }));
        }
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), ooru360LiveNewsPlugin()],
});
