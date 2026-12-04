import { Actor } from 'apify';

const URL_ = 'https://ec.europa.eu/taxation_customs/vies/rest-api/check-vat-number';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const clean = (s) => String(s).replace(/[\s.\-_,]/g, '').toUpperCase();
const CC = ['AT','BE','BG','CY','CZ','DE','DK','EE','EL','ES','FI','FR','HR','HU','IE','IT','LT','LU','LV','MT','NL','PL','PT','RO','SE','SI','SK','XI'];

function split(raw, defaultCountry) {
  let v = clean(raw);
  if (v.startsWith('GR')) v = 'EL' + v.slice(2);
  const cc = v.slice(0, 2);
  if (CC.includes(cc)) return { countryCode: cc, vatNumber: v.slice(2) };
  if (defaultCountry) return { countryCode: defaultCountry, vatNumber: v };
  return null;
}

async function check(c, n) {
  for (let i = 0; i < 4; i++) {
    try {
      const res = await fetch(URL_, { method: 'POST', headers: { 'content-type': 'application/json', accept: 'application/json' }, body: JSON.stringify({ countryCode: c, vatNumber: n }) });
      const j = await res.json().catch(() => ({}));
      if (res.ok) {
        if (j.errorWrappers?.length || j.userError === 'MS_UNAVAILABLE' || j.userError === 'MS_MAX_CONCURRENT_REQ' || j.userError === 'TIMEOUT' || j.userError === 'SERVICE_UNAVAILABLE') { await sleep(1500 * (i + 1)); continue; }
        return j;
      }
      if (res.status === 429 || res.status >= 500) { await sleep(1500 * (i + 1)); continue; }
      return j;
    } catch (e) { await sleep(1500 * (i + 1)); }
  }
  return { userError: 'UNAVAILABLE' };
}

await Actor.init();
const input = (await Actor.getInput()) || {};
const list = input.vatNumbers || [];
const dc = input.defaultCountry && input.defaultCountry !== 'NONE' ? input.defaultCountry : null;
for (const raw of list) {
  const p = split(raw, dc);
  if (!p) { await Actor.pushData({ input: raw, valid: null, status: 'invalid-format', error: 'Missing 2-letter country prefix (e.g. DE123456789)' }); continue; }
  const j = await check(p.countryCode, p.vatNumber);
  const dash = (x) => (x && x !== '---' ? x : null);
  const status = j.valid === true ? 'valid' : j.valid === false ? 'invalid' : 'unavailable';
  await Actor.pushData({
    input: raw, countryCode: p.countryCode, vatNumber: p.vatNumber, vatId: p.countryCode + p.vatNumber,
    valid: j.valid ?? null, status, name: dash(j.name), address: dash(j.address)?.replace(/\n/g, ', ') || null,
    checkedAt: j.requestDate || new Date().toISOString(), error: status === 'unavailable' ? (j.userError || 'VIES unavailable for this member state, retry later') : null,
    source: 'EU VIES (ec.europa.eu/taxation_customs/vies)',
  });
  await sleep(250);
}
await Actor.exit();
