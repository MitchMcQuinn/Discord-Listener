import crypto from 'crypto';
export function computeSignatureHex(secret, timestampMs, rawBody) {
    const message = `${timestampMs}.${rawBody}`;
    return crypto.createHmac('sha256', secret).update(message).digest('hex');
}
export function buildSignatureHeader(secret, timestampMs, rawBody) {
    const hex = computeSignatureHex(secret, timestampMs, rawBody);
    return `v1=${hex}`;
}
