// server.js - Proxy JSONBin untuk Varsha Fruits and Goods
// Jalankan:
//   npm i
//   JSONBIN_MASTER_KEY='...' npm start
// atau buat file .env:
//   JSONBIN_MASTER_KEY=...
//   PORT=3000

import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json({ limit: '1mb' }));

const JSONBIN_MASTER_KEY = process.env.JSONBIN_MASTER_KEY;
const JSONBIN_BASE = 'https://api.jsonbin.io/v3';

// Serve static files (optional, agar bisa host index.html dari server ini)
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
app.use(express.static(__dirname));

app.get('/health', (req, res) => {
  res.json({ ok: true, service: 'vfag-proxy', time: new Date().toISOString() });
});

// Proxy all JSONBin calls.
// Frontend akan memanggil: /api/jsonbin/b, /api/jsonbin/b/:id, /api/jsonbin/b/:id/latest, dst.
app.all('/api/jsonbin/*', async (req, res) => {
  try {
    if (!JSONBIN_MASTER_KEY) {
      return res.status(500).send('Missing JSONBIN_MASTER_KEY in server environment');
    }

    // originalUrl includes query string
    const pathPart = req.originalUrl.replace(/^\/api\/jsonbin/, '');
    const url = `${JSONBIN_BASE}${pathPart}`;

    const headers = {
      'Content-Type': 'application/json',
      'X-Master-Key': JSONBIN_MASTER_KEY
    };

    const method = req.method.toUpperCase();
    const hasBody = !['GET', 'HEAD'].includes(method);

    const r = await fetch(url, {
      method,
      headers,
      body: hasBody ? JSON.stringify(req.body ?? {}) : undefined
    });

    const text = await r.text();
    // forward status + content-type
    res.status(r.status);
    res.set('Content-Type', r.headers.get('content-type') || 'application/json');
    res.send(text);
  } catch (e) {
    res.status(500).send(String(e?.message || e));
  }
});

const PORT = Number(process.env.PORT || 3000);
app.listen(PORT, () => {
  console.log(`VFAG Proxy running on http://localhost:${PORT}`);
  console.log(`Proxy endpoint: http://localhost:${PORT}/api/jsonbin`);
});
