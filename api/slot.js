// GET /api/slot — lightweight, uncached chain-observed processed slot for live countdown reconciliation.
import { upstream, json } from './_x1.js';

export const config = { runtime: 'edge' };

export default async function handler(req) {
  if (req.method !== 'GET' && req.method !== 'HEAD') return json({ error: 'Method not allowed' }, 405, { Allow: 'GET, HEAD' });
  try {
    const response = await upstream({ jsonrpc: '2.0', id: 1, method: 'getSlot', params: [{ commitment: 'processed' }] }, { timeoutMs: 3500, retries: 0 });
    if (response?.error || !Number.isSafeInteger(response?.result) || response.result < 0) {
      throw Object.assign(new Error('Invalid getSlot response'), { status: 502 });
    }
    return json({ slot: response.result, commitment: 'processed' }, 200, {
      'Cache-Control': 'private, no-store, max-age=0', 'X-Robots-Tag': 'noindex',
    });
  } catch (e) {
    const status = e.status === 429 ? 429 : e.status === 504 ? 504 : 502;
    return json({ error: 'upstream_error', message: e.message || 'X1 RPC unavailable' }, status, {
      'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex',
    });
  }
}
