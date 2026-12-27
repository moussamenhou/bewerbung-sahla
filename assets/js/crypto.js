// Bewerbung Sahla — unlock (AES-GCM, key derived from the license key the seller issues)

const STORE = 'bs.license.v1';
const DATA_URL = 'data/premium.enc.json';

const B32 = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';

export function normalizeKey(input) {
  let s = String(input || '').toUpperCase().replace(/[^0-9A-Z]/g, '');
  s = s.replace(/[IL]/g, '1').replace(/O/g, '0').replace(/U/g, 'V');
  return s;
}

export function formatKey(input) {
  const s = normalizeKey(input);
  return s.replace(/(.{4})/g, '$1-').replace(/-$/, '');
}

function b64ToBytes(b64) {
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

async function deriveAesKey(keyString) {
  const norm = normalizeKey(keyString);
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('bewerbung-sahla|v1|' + norm));
  return crypto.subtle.importKey('raw', digest, { name: 'AES-GCM' }, false, ['decrypt']);
}

let cached = null;

export async function unlockWith(keyString) {
  const res = await fetch(DATA_URL, { cache: 'no-store' });
  if (!res.ok) throw new Error('data');
  const payload = await res.json();
  const key = await deriveAesKey(keyString);
  const plain = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv: b64ToBytes(payload.iv) },
    key,
    b64ToBytes(payload.ct)
  );
  const bank = JSON.parse(new TextDecoder().decode(plain));
  cached = bank;
  try { localStorage.setItem(STORE, formatKey(keyString)); } catch (e) {}
  return bank;
}

export async function restore() {
  if (cached) return cached;
  let saved = null;
  try { saved = localStorage.getItem(STORE); } catch (e) {}
  if (!saved) return null;
  try { return await unlockWith(saved); } catch (e) { return null; }
}

export function isStored() {
  try { return !!localStorage.getItem(STORE); } catch (e) { return false; }
}

export function clearLicense() {
  cached = null;
  try { localStorage.removeItem(STORE); } catch (e) {}
}

export function keyChecksumOk(input) {
  const n = normalizeKey(input);
  if (n.length !== 32) return false;
  for (const ch of n) if (B32.indexOf(ch) < 0) return false;
  return true;
}
