// Bewerbung Sahla — UI wiring
import {
  FAMILIES, GUIDE, esc, extractKeywords, suggestProfile, renderCV,
  buildLetter, renderLetter, letterPlain
} from './core.js';
import { unlockWith, restore, isStored, clearLicense, formatKey } from './crypto.js';

const STORE = 'bs.cv.v1';
const APPLIED = 'bs.apps.v1';
const WA = '212639766974';
const MAIL = 'moussa.menhou@gmail.com';

const blank = () => ({
  person: {}, target: { family: 'logistik' }, profile: '',
  experience: [], education: [],
  languages: [{ name: 'Deutsch', level: 'B1' }],
  skillsText: '', certificates: [], interests: ''
});

let cv = load();
let bank = null;
let current = null;
let seed = 0;

function load() {
  try {
    const raw = localStorage.getItem(STORE);
    if (raw) return Object.assign(blank(), JSON.parse(raw));
  } catch (e) {}
  return blank();
}
function save() {
  try { localStorage.setItem(STORE, JSON.stringify(cv)); } catch (e) {}
}
function $(sel, root) { return (root || document).querySelector(sel); }
function $$(sel, root) { return [...(root || document).querySelectorAll(sel)]; }

function setPath(obj, path, value) {
  const parts = path.split('.');
  let o = obj;
  for (let i = 0; i < parts.length - 1; i++) {
    if (!o[parts[i]] || typeof o[parts[i]] !== 'object') o[parts[i]] = {};
    o = o[parts[i]];
  }
  o[parts[parts.length - 1]] = value;
}
function getPath(obj, path) {
  return path.split('.').reduce((o, k) => (o == null ? undefined : o[k]), obj);
}

let toastTimer;

function printOnly(which) {
  document.body.classList.add('print-' + which);
  const done = () => document.body.classList.remove('print-' + which);
  window.addEventListener('afterprint', done, { once: true });
  setTimeout(() => { window.print(); setTimeout(done, 800); }, 140);
}
function toast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 2600);
}

/* ---------------- views ---------------- */
let navReady = false;
function setView(name, opts) {
  const sec = document.getElementById('view-' + name);
  $$('.tab').forEach(t => {
    const on = t.dataset.view === name;
    t.classList.toggle('is-active', on);
    t.setAttribute('aria-selected', on ? 'true' : 'false');
  });
  if (location.hash !== '#' + name) history.replaceState(null, '', '#' + name);
  if (navReady && (!opts || opts.scroll !== false) && sec) {
    sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

/* ---------------- CV form ---------------- */
const FIELDS = {
  experience: [
    ['role', 'الوظيفة', 'Lagerhelfer'], ['company', 'الشركة', 'Maroc Distribution S.A.'],
    ['city', 'المدينة', 'Casablanca'], ['from', 'من (MM/JJJJ)', '03/2022'], ['to', 'إلى (MM/JJJJ أو heute)', '08/2024'],
    ['bullets', 'شنو درت (سطر لكل نقطة، بالألمانية)', 'Kommissionierung von 60–80 Aufträgen pro Tag']
  ],
  education: [
    ['degree', 'الشهادة / التخصص', 'Baccalauréat Sciences'], ['school', 'المؤسسة', 'Lycée Moulay Ismail'],
    ['city', 'المدينة', 'Meknès'], ['from', 'من', '09/2018'], ['to', 'إلى', '06/2021'], ['note', 'ملاحظة (اختياري)', 'Note: gut']
  ],
  languages: [['name', 'اللغة', 'Deutsch'], ['level', 'المستوى', 'B1']],
  certificates: [['name', 'الشهادة', 'telc Deutsch B1'], ['year', 'السنة', '2024']]
};

function repRow(list, i, row) {
  const d = document.createElement('div');
  d.className = 'rep';
  d.innerHTML = `<button class="del" title="حذف" type="button">×</button>`;
  for (const [f, label, ph] of FIELDS[list]) {
    const wrap = document.createElement('label');
    if (f === 'bullets' || f === 'note') wrap.className = 'span2';
    wrap.textContent = label;
    let input;
    if (list === 'languages' && f === 'level') {
      input = document.createElement('select');
      for (const lv of ['Muttersprache', 'C2', 'C1', 'B2', 'B1', 'A2', 'A1']) {
        const o = document.createElement('option');
        o.value = lv; o.textContent = lv;
        input.append(o);
      }
    } else if (f === 'bullets' || f === 'note') {
      input = document.createElement('textarea');
      input.rows = 2;
    } else {
      input = document.createElement('input');
    }
    input.value = row[f] || '';
    input.placeholder = ph || '';
    if (list !== 'languages' || f === 'name') input.dir = 'ltr';
    input.addEventListener('input', () => {
      cv[list][i][f] = input.value;
      save(); renderAll();
    });
    wrap.append(input);
    d.append(wrap);
  }
  d.querySelector('.del').addEventListener('click', () => {
    cv[list].splice(i, 1); save(); renderLists(); renderAll();
  });
  return d;
}

function renderLists() {
  for (const list of Object.keys(FIELDS)) {
    const box = $('#' + ({ experience: 'expList', education: 'eduList', languages: 'langList', certificates: 'certList' })[list]);
    if (!box) continue;
    box.innerHTML = '';
    (cv[list] || []).forEach((row, i) => box.append(repRow(list, i, row)));
  }
}

function progress() {
  const checks = [
    cv.person.last, cv.person.first, cv.person.street, cv.person.city,
    cv.person.phone, cv.person.email, cv.target.title, cv.profile,
    (cv.experience || []).some(e => e.role), (cv.education || []).some(e => e.degree),
    (cv.languages || []).some(l => l.name), cv.skillsText
  ];
  const pct = Math.round(checks.filter(Boolean).length / checks.length * 100);
  $('#cvProgress').style.width = pct + '%';
  $('#cvProgressLabel').textContent = pct + '%';
}

function renderPhoto() {
  const frame = $('#pfFrame');
  const clear = $('#btnPhotoClear');
  const photo = cv.person && cv.person.photo;
  if (frame) {
    frame.classList.toggle('has-photo', !!photo);
    frame.style.backgroundImage = photo ? `url("${photo}")` : '';
  }
  if (clear) clear.hidden = !photo;
}

function renderAll() {
  $('#cvPaper').innerHTML = renderCV(cv);
  renderPhoto();
  const hint = $('#emptyHint');
  if (hint) {
    const empty = !(cv.person.first || cv.person.last) && !(cv.experience || []).some(e => e.role);
    hint.hidden = !empty;
  }
  progress();
}

/* ---------------- photo ---------------- */
async function handlePhoto(file) {
  if (!file) return;
  if (!/^image\//.test(file.type || '')) { toast('اختار صورة (JPEG ولا PNG)'); return; }
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    await new Promise((res, rej) => { img.onload = res; img.onerror = rej; img.src = url; });
    const maxW = 420;
    const scale = Math.min(1, maxW / (img.width || maxW));
    const c = document.createElement('canvas');
    c.width = Math.round((img.width || maxW) * scale);
    c.height = Math.round((img.height || maxW) * scale);
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.drawImage(img, 0, 0, c.width, c.height);
    cv.person.photo = c.toDataURL('image/jpeg', 0.82);
    save(); renderAll(); toast('الصورة تزادت');
  } catch (e) {
    toast('ما قدرتش نقرا الصورة. جرّب صورة JPEG');
  } finally {
    URL.revokeObjectURL(url);
    const inp = $('#photoInput');
    if (inp) inp.value = '';
  }
}

/* ---------------- keywords ---------------- */
function renderKeywords(list) {
  const out = $('#kwOut');
  out.hidden = false;
  if (!list.length) { out.innerHTML = '<p class="hint">ما لقيتش كلمات. لصق نص الإعلان كامل بالألمانية.</p>'; return; }
  out.innerHTML = `<div class="kw-list">${list.map(k => `<span class="kw">${esc(k.label)} <b>${k.count}</b></span>`).join('')}</div>
    <button class="btn btn-line btn-xs" id="btnCopyKw" type="button">نسخ القائمة</button>
    <div class="kw-cta"><span>هاد الكلمات كيدخلو فالسيرة وفالرسالة التحفيزية.</span><button class="btn btn-solid btn-xs" id="btnKwToLetter" type="button">الرسالة التحفيزية</button></div>`;
  const go = $('#btnKwToLetter');
  if (go) go.addEventListener('click', () => { setView('letter'); });
  $('#btnCopyKw').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(list.map(k => k.label).join(', ')); toast('تنسخت'); }
    catch (e) { toast('ما قدرتش ننسخ'); }
  });
}

/* ---------------- letter ---------------- */
function fillFamilySelect(sel, value) {
  sel.innerHTML = FAMILIES.map(f => `<option value="${f.key}">${f.label}</option>`).join('');
  sel.value = value || 'logistik';
}

const LINPUT = 'bs.letterInput.v1';

function persistLetterInput() {
  const o = {
    company: $('#ltCompany').value, city: $('#ltCity').value, position: $('#ltPosition').value,
    contact: $('#ltContact').value, family: $('#ltFamily').value, style: $('#ltStyle').value,
    start: $('#ltStart').value
  };
  try { localStorage.setItem(LINPUT, JSON.stringify(o)); } catch (e) {}
}

function restoreLetterInput() {
  let o = null;
  try { o = JSON.parse(localStorage.getItem(LINPUT) || 'null'); } catch (e) {}
  if (!o) return;
  const set = (sel, v) => { if (v && $(sel)) $(sel).value = v; };
  set('#ltCompany', o.company); set('#ltCity', o.city); set('#ltPosition', o.position);
  set('#ltContact', o.contact); set('#ltFamily', o.family); set('#ltStyle', o.style); set('#ltStart', o.start);
}

function letterInput() {
  return {
    ad: $('#ltAd').value,
    company: $('#ltCompany').value.trim(),
    city: $('#ltCity').value.trim(),
    position: $('#ltPosition').value.trim() || (cv.target && cv.target.title) || '',
    contact: $('#ltContact').value.trim(),
    family: $('#ltFamily').value,
    style: $('#ltStyle').value,
    start: $('#ltStart').value.trim()
  };
}

function generate() {
  if (!bank) return;
  const input = letterInput();
  if (!input.position) { toast('كتب الوظيفة الأول'); $('#ltPosition').focus(); return; }
  if (!cv.person.first && !cv.person.last) {
    toast('زيد اسمك فالسيرة الذاتية باش يبان فالرسالة');
  }
  seed += 1;
  current = buildLetter(input, cv, bank, input.position + input.company + seed);
  const paper = $('#letterPaper');
  paper.innerHTML = renderLetter(current);
  $$('#letterPaper .doc-letter p').forEach(p => { p.setAttribute('contenteditable', 'true'); p.spellcheck = false; });
  renderMatch(current.match);
  syncEditable();
  const lh = $('#emptyLetterHint');
  if (lh) lh.hidden = true;
}

const txt = el => ((el.innerText != null ? el.innerText : el.textContent) || '').replace(/\n+$/, '');

function syncEditable() {
  const ps = $$('#letterPaper .doc-letter p');
  if (!ps.length || !current) return;
  const texts = ps.map(txt);
  const fixed = 5; // sender, addr, date, subject, salutation
  const tail = 2;  // closing (+name), annex
  current.paragraphs = texts.slice(fixed, texts.length - tail);
  current.senderLine = texts[0];
  current.addr = texts[1].split('\n').filter(Boolean);
  current.date = texts[2];
  current.subject = texts[3];
  current.salutation = texts[4];
  const closingBlock = texts[texts.length - 2] || '';
  const lines = closingBlock.split('\n').map(s => s.trim()).filter(Boolean);
  current.closing = lines[0] || 'Mit freundlichen Grüßen';
  current.name = lines.slice(1).join(' ');
}

function renderMatch(match) {
  const out = $('#matchOut');
  out.hidden = false;
  out.innerHTML = `<h4>تحليل التطابق مع الإعلان</h4>
    <div class="match-cols">
      <div class="match-col"><h5>عندك (${match.ok.length})</h5>${match.ok.map(k => `<span class="chip ok">${esc(k)}</span>`).join('') || '<span class="hint">—</span>'}</div>
      <div class="match-col"><h5>ناقصك (${match.miss.length})</h5>${match.miss.map(k => `<span class="chip miss">${esc(k)}</span>`).join('') || '<span class="hint">—</span>'}</div>
    </div>
    <p class="hint">الناقص: إلا كان عندك فعلاً، زيدو فالمهارات وعاود أنشئ. إلا ما عندكش، ما تكذبش — خليه.</p>`;
}

function readDrafts() {
  try { return JSON.parse(localStorage.getItem(APPLIED) || '[]'); } catch (e) { return []; }
}

function saveApplication() {
  if (!current) { toast('أنشئ الرسالة الأول'); return; }
  syncEditable();
  const list = readDrafts();
  list.unshift({
    at: new Date().toISOString(),
    company: $('#ltCompany').value || '—',
    position: $('#ltPosition').value || '—',
    letter: current
  });
  try { localStorage.setItem(APPLIED, JSON.stringify(list.slice(0, 25))); } catch (e) {}
  renderDrafts();
  toast('تحفظت فالمسودات');
}

function renderDrafts() {
  const box = $('#drafts');
  const list = readDrafts();
  if (!list.length) { box.hidden = true; return; }
  box.hidden = false;
  box.innerHTML = '<h5>المسودات (' + list.length + ')</h5>' + list.map((d, i) =>
    `<div class="draft-item" data-i="${i}"><span>${esc(d.position)} · ${esc(d.company)}</span><em>${esc(new Date(d.at).toLocaleDateString('de-DE'))}</em></div>`).join('');
  $$('.draft-item', box).forEach(el => el.addEventListener('click', () => {
    const d = readDrafts()[+el.dataset.i];
    if (!d || !d.letter) return;
    current = d.letter;
    $('#letterPaper').innerHTML = renderLetter(current);
    $$('#letterPaper .doc-letter p').forEach(p => p.setAttribute('contenteditable', 'true'));
    renderMatch(current.match || { ok: [], miss: [] });
    toast('تحملت المسودة');
  }));
}

function renderRules() {
  const box = $('#rulesBody');
  if (!bank) { box.innerHTML = ''; return; }
  box.innerHTML = `<ul class="rules-list">${(bank.rules || []).map(r => `<li>${esc(r)}</li>`).join('')}</ul>
    <h5 style="margin:6px 0 4px;font-size:12px;color:var(--green)">قبل الإرسال</h5>
    <ul class="rules-list">${(bank.checklist || []).map(r => `<li>${esc(r)}</li>`).join('')}</ul>`;
}

/* ---------------- unlock ---------------- */
async function showLetterApp() {
  $('#letterLocked').hidden = true;
  $('#letterApp').hidden = false;
  $('#tabLock').textContent = 'مفتوح';
  $('#tabLock').className = 'chip-price tag-free';
  const unlockTopBtn = $('#btnUnlockTop');
  if (unlockTopBtn) unlockTopBtn.style.display = 'none';
  fillFamilySelect($('#ltFamily'), cv.target.family);
  if (!$('#ltPosition').value && cv.target.title) $('#ltPosition').value = cv.target.title;
  if (!$('#ltAd').value) { try { $('#ltAd').value = localStorage.getItem('bs.lastAd') || ''; } catch (e) {} }
  restoreLetterInput();
  renderDrafts();
  renderRules();
}

async function tryUnlock(keyString) {
  const msg = $('#unlockMsg');
  msg.className = 'msg';
  msg.textContent = 'كنتحقق…';
  try {
    bank = await unlockWith(keyString);
    msg.className = 'msg ok';
    msg.textContent = 'تحلّ. مرحبا بيك فالنسخة الكاملة.';
    await showLetterApp();
    $('#keyInput').value = '';
    toast('النسخة الكاملة محلولة');
    return true;
  } catch (e) {
    msg.className = 'msg err';
    msg.textContent = 'المفتاح ماشي صحيح. عاود قلّب عليه ولا طلبو منا.';
    return false;
  }
}

/* ---------------- boot ---------------- */
let booted = false;
function boot() {
  if (booted) return;
  booted = true;
  fillFamilySelect($('#familySelect'), cv.target.family);

  // guide
  $('#guideGrid').innerHTML = GUIDE.map(g => `<div class="gcard"><h3>${esc(g.t)}</h3><ul>${g.items.map(i => `<li>${esc(i)}</li>`).join('')}</ul></div>`).join('');

  // bind cv inputs
  $$('[data-cv]').forEach(el => {
    const path = el.dataset.cv;
    const v = getPath(cv, path);
    if (v != null && typeof v !== 'object') el.value = v;
    el.addEventListener('input', () => {
      setPath(cv, path, el.value);
      save(); renderAll();
    });
    el.addEventListener('change', () => {
      setPath(cv, path, el.value);
      save(); renderAll();
    });
  });

  // tabs
  $$('.tab').forEach(t => t.addEventListener('click', () => setView(t.dataset.view)));

  // add buttons
  $$('[data-add]').forEach(b => b.addEventListener('click', () => {
    const list = b.dataset.add;
    cv[list] = cv[list] || [];
    cv[list].push({});
    save(); renderLists(); renderAll();
  }));

  $('#photoInput').addEventListener('change', e => handlePhoto(e.target.files[0]));
  $('#btnPhotoClear').addEventListener('click', () => {
    delete cv.person.photo; save(); renderAll(); toast('تحيدت الصورة');
  });
  $('#btnProfile').addEventListener('click', () => {
    cv.profile = suggestProfile(cv);
    $('[data-cv="profile"]').value = cv.profile;
    save(); renderAll(); toast('تولّد الملخص — عدّلو إلا بغيت');
  });
  $('#btnKeywords').addEventListener('click', () => {
    const list = extractKeywords($('#adText').value);
    renderKeywords(list);
    try { localStorage.setItem('bs.lastAd', $('#adText').value); } catch (e) {}
  });
  $('#btnExport').addEventListener('click', () => {
    const blob = new Blob([JSON.stringify(cv, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'bewerbung-sahla.json';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  });
  $('#importInput').addEventListener('change', async e => {
    const f = e.target.files[0];
    if (!f) return;
    try {
      const data = JSON.parse(await f.text());
      cv = Object.assign(blank(), data);
      save(); location.reload();
    } catch (err) { toast('الملف ماشي صحيح'); }
  });
  $('#btnReset').addEventListener('click', () => {
    if (!confirm('تحيد كلشي؟ المعطيات غادي تمسح من هاد المتصفح.')) return;
    localStorage.removeItem(STORE);
    cv = blank();
    location.reload();
  });
  $('#btnPrint').addEventListener('click', () => { setView('cv'); printOnly('cv'); });
  $('#btnZoom').addEventListener('click', () => document.body.classList.toggle('zoomed'));
  $('#btnFabPreview').addEventListener('click', () => {
    const view = document.querySelector('.view.is-active');
    const stage = view && view.querySelector('.stage');
    if (stage) stage.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  // buy links
  const waText = encodeURIComponent('سلام، بغيت مفتاح Bewerbung Sahla (الرسالة التحفيزية).');
  $('#buyWhatsapp').href = `https://wa.me/${WA}?text=${waText}`;
  $('#buyMail').href = `mailto:${MAIL}?subject=${encodeURIComponent('Bewerbung Sahla – مفتاح')}&body=${waText}`;
  const unlockTop = $('#btnUnlockTop');
  if (unlockTop) unlockTop.addEventListener('click', () => {
    setView('letter');
    $('#keyInput').focus();
    $('#keyInput').scrollIntoView({ behavior: 'smooth', block: 'center' });
  });

  // unlock
  $('#btnUnlock').addEventListener('click', () => tryUnlock($('#keyInput').value));
  $('#keyInput').addEventListener('keydown', e => { if (e.key === 'Enter') tryUnlock($('#keyInput').value); });

  // letter controls
  $('#btnGenerate').addEventListener('click', generate);
  $('#btnRegen').addEventListener('click', generate);
  $('#btnSaveApp').addEventListener('click', saveApplication);
  $('#btnPrintLetter').addEventListener('click', () => { syncEditable(); printOnly('letter'); });
  $('#btnEditLetter').addEventListener('click', () => {
    $$('#letterPaper .doc-letter p').forEach(p => { p.setAttribute('contenteditable', 'true'); });
    syncEditable();
    toast('النص قابل للتعديل مباشرة');
  });
  $('#ltAd').addEventListener('input', () => {
    try { localStorage.setItem('bs.lastAd', $('#ltAd').value); } catch (e) {}
  });
  ['#ltCompany', '#ltCity', '#ltPosition', '#ltContact', '#ltFamily', '#ltStyle', '#ltStart']
    .forEach(sel => { const el = $(sel); if (el) el.addEventListener('change', persistLetterInput); });

  renderLists();
  renderAll();

  // restore license
  if (isStored()) {
    restore().then(b => { if (b) { bank = b; showLetterApp(); } });
  }

  const h = (location.hash || '#cv').slice(1);
  setView(['cv', 'letter', 'guide'].includes(h) ? h : 'cv', { scroll: false });
  navReady = true;
  window.addEventListener('hashchange', () => {
    const hh = (location.hash || '#cv').slice(1);
    if (['cv', 'letter', 'guide'].includes(hh)) setView(hh);
  });
}

document.addEventListener('DOMContentLoaded', boot);
