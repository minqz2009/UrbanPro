import { appendFile, mkdtemp } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { Connect, Plugin } from 'vite';

export const LOCAL_QUOTE_PATH = '/api/handyman-quote';

const fields = { name: 100, email: 254, suburb: 100, phone: 32, details: 2000, service: 20, subject: 100 } as const;

export function quotePreviewPlugin(): Plugin {
  let inboxDirectory: Promise<string> | undefined;

  const receive: Connect.NextHandleFunction = async (request, response, next) => {
    if (request.url !== LOCAL_QUOTE_PATH) return next();

    function reply(status: number) {
      response.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
      response.end(JSON.stringify({ success: status === 201 }));
    }

    if (request.method !== 'POST') return reply(405);
    if (!['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(request.socket.remoteAddress ?? '')) return reply(403);
    if (!request.headers['content-type']?.startsWith('application/json')) return reply(415);

    let body = '';
    for await (const chunk of request) {
      body += chunk.toString();
      if (Buffer.byteLength(body) > 16_384) {
        reply(413);
        return;
      }
    }

    let input: unknown;
    try { input = JSON.parse(body); } catch { return reply(400); }
    if (!input || typeof input !== 'object') return reply(400);

    const requestFields = Object.fromEntries(Object.keys(fields).map(key => {
      const value = (input as Record<string, unknown>)[key];
      return [key, typeof value === 'string' ? value.trim() : ''];
    }));
    if (Object.entries(fields).some(([key, limit]) =>
      requestFields[key].length > limit)) return reply(400);
    if (!requestFields.suburb || !requestFields.details || (!requestFields.phone && !requestFields.email)) return reply(400);
    if (requestFields.service && (!['Building', 'Plumbing', 'Electrical'].includes(requestFields.service) || !requestFields.name)) return reply(400);
    if (requestFields.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(requestFields.email)) return reply(400);

    try {
      inboxDirectory ??= mkdtemp(join(tmpdir(), 'urbanpro-quotes-'));
      const inbox = join(await inboxDirectory, 'requests.jsonl');
      await appendFile(inbox, JSON.stringify({ receivedAt: new Date().toISOString(), ...requestFields }) + '\n', { mode: 0o600 });
      reply(201);
    } catch {
      inboxDirectory = undefined;
      reply(500);
    }
  };

  return {
    name: 'local-handyman-quote-inbox',
    configureServer(server) { server.middlewares.use(receive); },
    configurePreviewServer(server) { server.middlewares.use(receive); },
  };
}
