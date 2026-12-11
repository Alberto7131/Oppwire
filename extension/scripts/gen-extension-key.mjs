#!/usr/bin/env node
// Generates a keypair, writes the public key into manifest.json "key", prints the resulting stable extension ID.
// The private key is not needed for side-loading (it only matters for signing a .crx), so it is discarded.
import { generateKeyPairSync, createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';

const manifestPath = new URL('../manifest.json', import.meta.url);
const { publicKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
const der = publicKey.export({ type: 'spki', format: 'der' });
const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
manifest.key = der.toString('base64');
writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + '\n');
const id = [...createHash('sha256').update(der).digest().subarray(0, 16)]
  .map((b) => String.fromCharCode(97 + (b >> 4)) + String.fromCharCode(97 + (b & 15))).join('');
console.log(`Extension ID: ${id}\nSet OPPWIRE_EXTENSION_ID=${id} for the backend.`);
