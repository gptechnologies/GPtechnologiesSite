import { openStore, saveRequest } from './store.mjs';
import { validate } from '../src/voicemail/validation.js';

const limit = 8192;
const sources = ['header', 'hero', 'sample', 'closing', 'footer', 'pricing'];
const scenarios = ['auto', 'home', 'salon', 'heat'];
const allowed = ['business', 'email', 'topic', 'source', 'scenario', 'website'];
const loopback = ['127.0.0.1', '::1', '::ffff:127.0.0.1'];

export function handler(connect = openStore) {
  let db;
  const windows = new Map();
  return async function handle(req, res) {
    const send = (status, payload = {}) => {
      res.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
      res.end(JSON.stringify(payload));
    };
    if (req.method !== 'POST') return send(405);
    const { origin, host } = req.headers;
    const sourceIP = req.socket.remoteAddress;
    if (
      !loopback.includes(sourceIP) ||
      !/^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(host) ||
      origin !== 'http://' + host
    )
      return send(403);
    const now = Date.now();
    let window = windows.get(sourceIP);
    if (!window || window.end <= now) {
      window = { end: now + 60000, count: 0 };
      windows.set(sourceIP, window);
    }
    if (++window.count > 20) {
      res.setHeader('Retry-After', Math.ceil((window.end - now) / 1000));
      return send(429);
    }
    if (req.headers['content-type']?.split(';')[0] !== 'application/json') return send(415);
    const key = req.headers['idempotency-key'];
    if (!/^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(key)) return send(400);
    if (Number(req.headers['content-length']) > limit) return send(413);
    let data;
    try {
      let bytes = 0;
      const chunks = [];
      for await (const chunk of req) {
        bytes += chunk.length;
        if (bytes > limit) return send(413);
        chunks.push(chunk);
      }
      data = JSON.parse(Buffer.concat(chunks).toString('utf8'));
    } catch {
      return send(400);
    }
    if (
      !data ||
      typeof data !== 'object' ||
      Object.keys(data).some((k) => !allowed.includes(k)) ||
      (data.website !== undefined && data.website !== '') ||
      !sources.includes(data.source) ||
      !scenarios.includes(data.scenario)
    )
      return send(400);
    if (data.topic === undefined) data.topic = '';
    const errors = validate(data);
    if (Object.keys(errors).length) return send(422, { errors });
    try {
      db ??= connect();
      const id = saveRequest(db, key, data);
      return id ? send(201, { id, status: 'received', preview: true }) : send(409);
    } catch {
      return send(503);
    }
  };
}
export const handleRequest = handler();
