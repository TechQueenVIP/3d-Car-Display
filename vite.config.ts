import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import fs from 'node:fs/promises';
import path from 'node:path';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { buildReference, validateInquiry } from './api/_lib/inquiry';

const DATA_DIR = path.resolve(process.cwd(), '.data');
const INQUIRIES_FILE = path.join(DATA_DIR, 'inquiries.json');

function readBody(req: IncomingMessage): Promise<string> {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', (chunk) => {
      body += chunk;
      if (body.length > 100_000) {
        reject(new Error('Payload too large'));
        req.destroy();
      }
    });
    req.on('end', () => resolve(body));
    req.on('error', reject);
  });
}

function devInquiryApi() {
  return {
    name: 'apexdrive-dev-inquiry-api',
    configureServer(server: { middlewares: { use: (fn: (req: IncomingMessage, res: ServerResponse, next: () => void) => void) => void } }) {
      server.middlewares.use(async (req, res, next) => {
        if (!req.url?.startsWith('/api/inquiries')) return next();

        if (req.method !== 'POST') {
          res.statusCode = 405;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ ok: false, error: 'Method not allowed' }));
          return;
        }

        try {
          const raw = await readBody(req);
          const parsed = JSON.parse(raw || '{}');
          const result = validateInquiry(parsed);
          if (!result.ok) {
            res.statusCode = 400;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ ok: false, error: result.error, fields: result.fields }));
            return;
          }
          if (result.value.honeypot) {
            res.statusCode = 201;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ ok: true, reference: buildReference(), persisted: false }));
            return;
          }

          const reference = buildReference();
          const record = {
            id: crypto.randomUUID(),
            reference,
            created_at: new Date().toISOString(),
            ...result.value.data,
          };
          await fs.mkdir(DATA_DIR, { recursive: true });
          let existing: unknown[] = [];
          try {
            existing = JSON.parse(await fs.readFile(INQUIRIES_FILE, 'utf8'));
            if (!Array.isArray(existing)) existing = [];
          } catch {
            existing = [];
          }
          existing.push(record);
          await fs.writeFile(INQUIRIES_FILE, JSON.stringify(existing, null, 2), 'utf8');

          res.statusCode = 201;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ ok: true, reference, persisted: true }));
        } catch (error) {
          res.statusCode = 400;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ ok: false, error: error instanceof Error ? error.message : 'Invalid request' }));
        }
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), devInquiryApi()],
  server: { host: '127.0.0.1', port: 5173 },
  preview: { host: '127.0.0.1', port: 4173 },
  build: {
    target: 'es2022',
    chunkSizeWarningLimit: 1400,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes('node_modules')) return undefined;
          if (id.includes('@react-three') || id.includes('three') || id.includes('maath') || id.includes('troika') || id.includes('@monogrid')) {
            return 'three-vendor';
          }
          if (id.includes('react') || id.includes('scheduler') || id.includes('motion') || id.includes('zustand') || id.includes('use-sync-external-store')) {
            return 'react-vendor';
          }
          return 'vendor';
        },
      },
    },
  },
});
