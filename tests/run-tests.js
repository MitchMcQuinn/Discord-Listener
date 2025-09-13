import assert from 'node:assert/strict';
import { computeSignatureHex } from '../src/signature.js';
function testSignature() {
    const secret = 'testsecret';
    const ts = 1731379200123;
    const body = JSON.stringify({ hello: 'world' });
    const h = computeSignatureHex(secret, ts, body);
    assert.equal(typeof h, 'string');
    assert.equal(h.length, 64);
}
async function main() {
    testSignature();
    console.log('All tests passed');
}
main();
