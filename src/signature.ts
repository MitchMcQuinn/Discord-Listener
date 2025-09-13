import crypto from 'crypto';

export function computeSignatureHex(secret: string, timestampMs: number, rawBody: string): string {
  const message = `${timestampMs}.${rawBody}`;
  return crypto.createHmac('sha256', secret).update(message).digest('hex');
}

export function buildSignatureHeader(secret: string, timestampMs: number, rawBody: string): string {
  const hex = computeSignatureHex(secret, timestampMs, rawBody);
  return `v1=${hex}`;
}



