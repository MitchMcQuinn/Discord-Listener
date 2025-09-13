import axios from 'axios';
import { buildSignatureHeader } from './signature.js';
import { logger } from './logger.js';
function sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
}
export async function sendSignedWebhook(payload, opts, idempotencyKey) {
    const rawBody = JSON.stringify(payload);
    const ts = Date.now();
    const signature = buildSignatureHeader(opts.secret, ts, rawBody);
    let attempt = 0;
    let delay = 500; // ms
    while (true) {
        try {
            const res = await axios.post(opts.url, rawBody, {
                timeout: opts.timeoutMs,
                headers: {
                    'Content-Type': 'application/json',
                    'X-Webhook-Timestamp': String(ts),
                    'X-Webhook-Signature': signature,
                    ...(idempotencyKey ? { 'Idempotency-Key': idempotencyKey } : {}),
                },
                validateStatus: () => true,
            });
            if (res.status >= 200 && res.status < 300) {
                return;
            }
            // Retry on 5xx or 429
            if (res.status === 429 || res.status >= 500) {
                throw new Error(`Webhook retryable status: ${res.status}`);
            }
            // Do not retry on other non-2xx
            logger.warn({ status: res.status, data: res.data }, 'Webhook non-retryable failure');
            return;
        }
        catch (err) {
            attempt += 1;
            if (attempt > opts.maxRetries) {
                logger.error({ err: String(err) }, 'Webhook delivery failed after retries');
                throw err;
            }
            await sleep(delay);
            delay = Math.min(delay * 2, 8000);
        }
    }
}
