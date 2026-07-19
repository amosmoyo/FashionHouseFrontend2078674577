import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import multer from 'multer'
import path from 'path'
import fs from 'fs'

function devUploadPlugin() {
  return {
    name: 'dev-upload',
    configureServer(server) {
      const root = server.config.root;

      const upload = multer({
        storage: multer.diskStorage({
          destination(req, _file, cb) {
            const raw = new URLSearchParams(req.url.split('?')[1] || '').get('seller') || 'default';
            const folder = raw.replace(/[^a-zA-Z0-9._-]/g, '_');
            const dir = path.join(root, 'public', 'uploads', 'sellers', folder);
            fs.mkdirSync(dir, { recursive: true });
            cb(null, dir);
          },
          filename(_req, file, cb) {
            cb(null, `${Date.now()}${path.extname(file.originalname)}`);
          },
        }),
        limits: { fileSize: 10 * 1024 * 1024 },
      });

      server.middlewares.use('/dev-upload', (req, res, next) => {
        if (req.method !== 'POST') { next(); return; }
        upload.single('image')(req, res, (err) => {
          if (err || !req.file) {
            res.statusCode = 400;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ status: '001', message: err?.message || 'No image.' }));
            return;
          }
          const raw = new URLSearchParams(req.url.split('?')[1] || '').get('seller') || 'default';
          const folder = raw.replace(/[^a-zA-Z0-9._-]/g, '_');
          const url = `http://localhost:5173/uploads/sellers/${folder}/${req.file.filename}`;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ status: '000', data: { url } }));
        });
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), devUploadPlugin()],
})
