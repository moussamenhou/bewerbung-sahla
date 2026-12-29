// Bewerbung Sahla — core logic (pure functions, no DOM)

export const FAMILIES = [
  { key: 'logistik', label: 'Logistik & Lager' },
  { key: 'gastro', label: 'Gastronomie & Service' },
  { key: 'pflege', label: 'Pflege & Gesundheit' },
  { key: 'it', label: 'IT & Software' },
  { key: 'handwerk', label: 'Handwerk & Bau' },
  { key: 'reinigung', label: 'Reinigung & Facility' },
  { key: 'verkauf', label: 'Verkauf & Einzelhandel' },
  { key: 'ausbildung', label: 'Ausbildung / Studium' }
];

export const GUIDE = [
  {
    t: 'الرسالة التحفيزية: القاعدة الذهبية',
    items: [
      'صفحة وحدة، 3 ولا 4 فقرات. المشغّل كيقرا 20 ثانية فالبداية.',
      'كل جملة خاصها تجاوب: علاش أنا، علاش هاد الشركة، علاش دابا.',
      'عمر النص بالكلمات اللي كتبهم فالإعلان. هكاك كتعدي من فلتر الـ ATS.',
      'عمر ما تعاود السيرة الذاتية. الرسالة كتفسّر السيرة، ما كتنسخهاش.'
    ]
  },
  {
    t: 'العنوان (Betreff)',
    items: [
      'كتب: Bewerbung als [الوظيفة] — Ihre Anzeige vom [التاريخ].',
      'إلا عرفتي رقم المرجع (Referenznummer) حطّه، كيسهل عليهم يلقاوك.',
      'ماتكتبش "Bewerbung" بوحدها. ناقصة.'
    ]
  },
  {
    t: 'التحية (Anrede)',
    items: [
      'قلب على اسم المسؤول فالإعلان ولا LinkedIn: Sehr geehrte Frau Weber, / Sehr geehrter Herr Yilmaz,',
      'ما لقيتيش؟ Sehr geehrte Damen und Herren, — مقبولة ولكن أقل.',
      'ماتكتبش "Sehr geehrte Damen und Herren" ومن بعد تسمي واحد. تناقض.'
    ]
  },
  {
    t: 'السيرة الذاتية (Lebenslauf)',
    items: [
      'جدولية (tabellarisch)، من الأحدث للقديم، بلا فراغات فالسنين.',
      'التواريخ على اليسار بالألماني: 03/2022 – 08/2024 (MM/JJJJ).',
      'صفحة وحدة كافية لأول 5 سنين خبرة. زوج صفحات ماكس.',
      'الصورة ماشي إجبارية قانونياً (AGG)، ولكن كتستعمل بزاف. إلا حطيتيها، تكون احترافية.',
      'التوقيع والتاريخ فآخر الصفحة: Ort, Datum, Unterschrift.'
    ]
  },
  {
    t: 'اللغات والمستوى',
    items: [
      'كتب المستوى الأوروبي: A1, A2, B1, B2, C1, C2 ولا Muttersprache.',
      'ماتكتبش "fließend" بوحدها. المشغّل بغا مستوى واضح.',
      'إلا عندك شهادة (telc, Goethe, ÖSD) كتبها بالاسم والرقم.'
    ]
  },
  {
    t: 'أخطاء كتحيد الملف',
    items: [
      'إيميل بحال sexy_boy@… ولا nickname. استعمل الاسم.',
      'رقم هاتف بلا رمز الدولة. كتب +212…',
      'إملاء وGroß-/Kleinschreibung. الألمانية كتتحكم فالاسم.',
      'ملف PDF واحد ولا جوج، مسمّى: Nachname_Vorname_Lebenslauf.pdf',
      'ماتنساش الـ Anlagen فآخر الرسالة: Lebenslauf, Zeugnisse, Zertifikate.'
    ]
  },
  {
    t: 'الإرسال والمتابعة',
    items: [
      'إلا بعت بالإيميل: الموضوع = Bewerbung als [الوظيفة] – [اسمك].',
      'الملفات PDF ماشي Word. الألماني كيحب PDF.',
      'بعد 10–14 يوم: استفسار قصير مهذب (Nachfrage). سطرين، بلا إلحاح.'
    ]
  }
];

const STOP = new Set(('aber alle allem allen aller alles als also am an ander andere anderem anderen anderer anderes auch auf aus bei beim bin bis bist da damit dann der den des dem die das dass derselbe dazu dein deine dem den denn denen der deren des dessen dich dir du dies diese diesem diesen dieser dieses doch dort durch ein eine einem einen einer eines einig einige einigem einigen einiger einiges einmal er es etwas euer eure euch euer für gegen gewesen hab habe haben hat hatte hatten hier hin hinter ich mich mir ihr ihre ihrem ihren ihrer ihres euch im in indem ins ist jede jedem jeden jeder jedes jene jenem jenen jener jenes jetzt kann kannst können könnte machen man manche manchem manchen mancher manches mein meine mit muss musst müssen nach nicht nichts noch nun nur ob oder ohne sehr sein seine seinem seinen seiner seines selbst sich sie ihnen sind so solche solchem solchen solcher solches soll sollte sondern sonst über um und uns unsere unserem unseren unseres unter viel vom von vor wann warum was weg weil weiter welche welchem welchen welcher welches wenn werde werden wie wieder will wir wird wirst wo wollen wollte würde würden zu zum zur zwar zwischen sowie sowohl bzw ca ggf inkl zzgl usw etc team teams stelle stellen bereich ihre ihrem ihren unsere unseren auch bereits gerne gutes gute guter gute sehr starke starken stark engagierte motivierte problem zeitpunkt aufgabe aufgaben rahmen bereich job jobs kunden kunde mitarbeiter mitarbeiterin tarifvertrag entgeltgruppe abteilung einsatz stellenangebot stellenanzeige unternehmen firma branche moeglichkeit voraussetzung voraussetzungen interesse freude stellung arbeitszeit standort bewerbung unterlagen lebenslauf verguetung urlaub wochenstunden kollegiales wertschaetzung vorausgesetzt wünschen wünscht suchen sucht bieten bietet bieten wir sie ihre ihre ihre ihre').split(/\s+/).filter(Boolean));

export function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

export function norm(s) {
  return String(s || '').toLowerCase()
    .replace(/[äàâ]/g, 'a').replace(/[öó]/g, 'o').replace(/[üú]/g, 'u').replace(/ß/g, 'ss')
    .replace(/[^a-z0-9+#. ]/g, ' ');
}

export function extractKeywords(text, limit = 14) {
  const raw = String(text || '');
  if (!raw.trim()) return [];
  const stopN = new Set([...STOP].map(w => norm(w).trim()));
  const tokens = raw.match(/[A-Za-zÄÖÜäöüß0-9+#.\/-]+/g) || [];
  const seq = [];
  for (const t of tokens) {
    const clean = t.replace(/[.,;:]+$/, '');
    const n = norm(clean).trim();
    if (!n || n.length < 3 || stopN.has(n) || /^\d+$/.test(n)) continue;
    const isNoun = /^[A-ZÄÖÜ]/.test(clean);
    const isAcronym = /^[A-ZÄÖÜ0-9+#.\/-]{2,}$/.test(clean);
    if (!isNoun && !isAcronym) continue;
    seq.push({ raw: clean, n });
    if (clean.includes('-')) {
      for (const part of clean.split('-')) {
        const pn = norm(part).trim();
        if (pn.length >= 3 && !stopN.has(pn) && /^[A-ZÄÖÜ]/.test(part)) seq.push({ raw: part, n: pn });
      }
    }
  }
  const counts = new Map(), display = new Map();
  const bump = (k, label) => {
    counts.set(k, (counts.get(k) || 0) + 1);
    if (!display.has(k)) display.set(k, label);
  };
  for (const x of seq) bump(x.n, x.raw);
  for (let i = 0; i < seq.length - 1; i++) {
    const a = seq[i], b = seq[i + 1];
    const key = a.n + ' ' + b.n;
    if (key.length > 34) continue;
    bump(key, a.raw + ' ' + b.raw);
  }
  return [...counts.entries()]
    .filter(([k, c]) => (k.includes(' ') ? c >= 2 : true))
    .sort((a, b) => (b[1] - a[1]) || (b[0].length - a[0].length))
    .slice(0, limit)
    .map(([k, c]) => ({ key: k, label: display.get(k) || k, count: c }));
}

export function mulberry(seedStr) {
  let h = 1779033703 ^ String(seedStr).length;
  for (let i = 0; i < String(seedStr).length; i++) {
    h = Math.imul(h ^ String(seedStr).charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  let a = h >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function pick(arr, rnd) {
  if (!arr || !arr.length) return '';
  return arr[Math.floor(rnd() * arr.length) % arr.length];
}

export function monthsBetween(from, to) {
  const parse = s => {
    const m = String(s || '').match(/(\d{1,2})\s*[./-]\s*(\d{4})/);
    if (m) return new Date(+m[2], +m[1] - 1, 1);
    const y = String(s || '').match(/(\d{4})/);
    return y ? new Date(+y[1], 0, 1) : null;
  };
  const a = parse(from), b = parse(to) || new Date();
  if (!a || !b) return 0;
  const d = (b.getFullYear() - a.getFullYear()) * 12 + (b.getMonth() - a.getMonth());
  return Math.max(0, d);
}

export function totalYears(cv) {
  let m = 0;
  for (const e of (cv.experience || [])) m += monthsBetween(e.from, e.to);
  return Math.round((m / 12) * 10) / 10;
}

export function cvText(cv) {
  const parts = [cv.profile, cv.skillsText, cv.interests];
  for (const e of (cv.experience || [])) parts.push(e.role, e.company, e.bullets);
  for (const e of (cv.education || [])) parts.push(e.degree, e.school, e.note);
  for (const l of (cv.languages || [])) parts.push(l.name, l.level);
  for (const c of (cv.certificates || [])) parts.push(c.name, c.year);
  return norm(parts.filter(Boolean).join(' '));
}

const GENERIC_KW = /erfahrung|kenntnisse|problem|zeitpunkt|aufgabe|rahmen|moeglichkeit|voraussetzung|interesse|freude|bewerbung|unterlagen|verguetung|arbeitszeit|standort|kollegial|wertschaetzung|arbeitsplatz|bezahlung|sicherer|fairer/;

function termHit(hay, term) {
  const n = norm(term).trim();
  if (!n || n.length < 3) return false;
  if (hay.includes(n)) return true;
  if (n.length >= 10 && hay.includes(n.slice(0, 10))) return true;
  return false;
}

export function demandedSkills(ad, skills) {
  const hay = norm(ad);
  return (skills || []).filter(term => termHit(hay, term));
}

export function matchSkills(demanded, cv) {
  const hay = cvText(cv);
  const ok = [], miss = [];
  for (const term of demanded) (termHit(hay, term) ? ok : miss).push(term);
  return { ok, miss };
}

export function matchKeywords(adKeywords, cv) {
  const hay = cvText(cv);
  const ok = [], miss = [];
  for (const k of adKeywords) {
    if (GENERIC_KW.test(k.key)) continue;
    const tokens = k.key.split(' ').filter(t => t.length >= 3);
    const hit = hay.includes(k.key) || (tokens.length > 0 && tokens.some(t => hay.includes(t)));
    if (hit) ok.push(k); else miss.push(k);
  }
  return { ok, miss };
}

export function suggestProfile(cv) {
  const title = (cv.target && cv.target.title) || '';
  const fam = FAMILIES.find(f => f.key === (cv.target && cv.target.family));
  const yrs = totalYears(cv);
  const skills = String(cv.skillsText || '').split(',').map(s => s.trim()).filter(Boolean).slice(0, 4);
  const langs = (cv.languages || []).filter(l => l.name).map(l => `${l.name} (${l.level || 'B1'})`).slice(0, 3);
  const last = (cv.experience || [])[0];
  const bits = [];
  const lastCo = last && last.company ? String(last.company).trim().replace(/[.\s]+$/, '') : '';
  if (yrs >= 1) bits.push(`Erfahrener ${title || 'Mitarbeiter'} mit ${String(yrs).replace('.', ',')} Jahren Praxis${lastCo ? ` bei ${lastCo}` : ''}.`);
  else bits.push(`Motivierter ${title || 'Mitarbeiter'}${fam ? ` für den Bereich ${fam.label}` : ''} mit erster Berufserfahrung.`);
  if (skills.length) bits.push(`Sicher im Umgang mit ${skills.join(', ')}.`);
  if (langs.length) bits.push(`Sprachkenntnisse: ${langs.join(', ')}.`);
  bits.push('Zuverlässig, belastbar und bereit, mich schnell in neue Abläufe einzuarbeiten.');
  return bits.join(' ');
}

/* ---------- CV document ---------- */
export function renderCV(cv) {
  const p = cv.person || {};
  const name = [p.first, p.last].filter(Boolean).join(' ').trim() || 'Vorname Nachname';
  const contact = [];
  if (p.street) contact.push(esc(p.street));
  if (p.zip || p.city) contact.push(esc([p.zip, p.city].filter(Boolean).join(' ')));
  if (p.phone) contact.push(esc(p.phone));
  if (p.email) contact.push(`<a href="mailto:${esc(p.email)}">${esc(p.email)}</a>`);
  const meta = [];
  if (p.birth) meta.push(`Geboren am ${esc(p.birth)}${p.birthplace ? ' in ' + esc(p.birthplace) : ''}`);
  if (p.nationality) meta.push(`Nationalität: ${esc(p.nationality)}`);
  if (p.marital) meta.push(`Familienstand: ${esc(p.marital)}`);

  const sec = (title, body) => body ? `<section class="cv-sec"><h3>${title}</h3>${body}</section>` : '';

  const exp = (cv.experience || []).filter(e => e.role || e.company).map(e => {
    const bullets = String(e.bullets || '').split('\n').map(b => b.trim()).filter(Boolean);
    return `<div class="cv-row"><div class="cv-when">${esc([e.from, e.to].filter(Boolean).join(' – '))}</div>
      <div class="cv-what"><strong>${esc(e.role || '')}</strong><em>${esc([e.company, e.city].filter(Boolean).join(', '))}</em>
      ${bullets.length ? `<ul>${bullets.map(b => `<li>${esc(b)}</li>`).join('')}</ul>` : ''}</div></div>`;
  }).join('');

  const edu = (cv.education || []).filter(e => e.degree || e.school).map(e => `<div class="cv-row">
      <div class="cv-when">${esc([e.from, e.to].filter(Boolean).join(' – '))}</div>
      <div class="cv-what"><strong>${esc(e.degree || '')}</strong><em>${esc([e.school, e.city].filter(Boolean).join(', '))}</em>
      ${e.note ? `<div class="cv-inline">${esc(e.note)}</div>` : ''}</div></div>`).join('');

  const langs = (cv.languages || []).filter(l => l.name).map(l => `<div><strong>${esc(l.name)}</strong> — ${esc(l.level || '')}</div>`).join('');

  const skills = String(cv.skillsText || '').split(',').map(s => s.trim()).filter(Boolean);
  const certs = (cv.certificates || []).filter(c => c.name).map(c => `<li>${esc(c.name)}${c.year ? ` (${esc(c.year)})` : ''}</li>`).join('');

  return `
    <header class="cv-head">
      <div class="who">
        <h1 class="cv-name">${esc(name)}</h1>
        ${cv.target && cv.target.title ? `<p class="cv-target">${esc(cv.target.title)}</p>` : ''}
        <p class="cv-contact">${contact.join(' · ')}</p>
        ${meta.length ? `<p class="cv-meta">${meta.join(' · ')}</p>` : ''}
      </div>
      ${p.photo ? `<span class="cv-photo-ring"><img class="cv-photo" src="${esc(p.photo)}" alt=""></span>` : ''}
    </header>
    ${cv.profile ? sec('Kurzprofil', `<p class="cv-profile">${esc(cv.profile)}</p>`) : ''}
    ${sec('Berufserfahrung', exp)}
    ${sec('Ausbildung', edu)}
    ${sec('Sprachkenntnisse', langs ? `<div class="cv-langs">${langs}</div>` : '')}
    ${sec('Kenntnisse & Fähigkeiten', skills.length ? `<p class="cv-inline">${esc(skills.join(' · '))}</p>` : '')}
    ${sec('Zertifikate', certs ? `<ul style="margin:0;padding-inline-start:4mm">${certs}</ul>` : '')}
    ${cv.interests ? sec('Interessen', `<p class="cv-inline">${esc(cv.interests)}</p>`) : ''}
    <div class="cv-sign"><span>${esc(p.city || '')}${p.city ? ', ' : ''}${new Date().toLocaleDateString('de-DE')}</span><span class="line">Unterschrift</span></div>
  `;
}

/* ---------- Letter builder ---------- */
export function salutation(contact) {
  const c = String(contact || '').trim().replace(/\s+/g, ' ');
  if (!c) return 'Sehr geehrte Damen und Herren,';
  const parts = c.split(' ');
  const first = parts[0].toLowerCase();
  if (first === 'frau') return `Sehr geehrte Frau ${parts.slice(1).join(' ')},`.replace(' ,', ',');
  if (first === 'herr') return `Sehr geehrter Herr ${parts.slice(1).join(' ')},`.replace(' ,', ',');
  if (/^(damen|herren|sehr)/i.test(c)) return 'Sehr geehrte Damen und Herren,';
  return `Sehr geehrte Frau ${c},`;
}

function fill(tpl, vars) {
  return String(tpl || '').replace(/\{(\w+)\}/g, (m, k) => (vars[k] != null ? vars[k] : ''));
}

export function buildLetter(input, cv, bank, seed) {
  const rnd = mulberry(seed || (input.position || '') + (input.company || '') + Date.now());
  const famKey = input.family || (cv.target && cv.target.family) || 'logistik';
  const fam = (bank.families && bank.families[famKey]) || (bank.families && bank.families.logistik) || { hook: [], exp: [], motive: [], soft: [], close: [] };
  const gen = bank.generic || {};
  const p = cv.person || {};
  const years = totalYears(cv);
  const skills = String(cv.skillsText || '').split(',').map(s => s.trim()).filter(Boolean);
  const famSkills = (fam.skills && fam.skills.length) ? fam.skills : ((bank.generic && bank.generic.skills) || []);
  const demanded = demandedSkills(input.ad || '', famSkills);
  const match = matchSkills(demanded, cv);
  const kws = match.ok;
  const keywordPhrase = kws.slice(0, 3).join(', ');

  const vars = {
    position: input.position || (cv.target && cv.target.title) || 'Mitarbeiter',
    company: input.company || 'Ihrem Unternehmen',
    city: input.city || '',
    family: fam.label || '',
    years: years ? String(years).replace('.', ',') : 'mehreren',
    skills: skills.slice(0, 3).join(', '),
    keywords: keywordPhrase,
    lastCompany: String((cv.experience && cv.experience[0] && cv.experience[0].company) || '').trim() || 'meiner letzten Position',
    start: input.start || ''
  };

  const style = input.style || 'klassisch';
  const intro = fill(pick(fam.hook && fam.hook.length ? fam.hook : gen.intro, rnd), vars);
  const qual = fill(pick(fam.exp && fam.exp.length ? fam.exp : gen.qual, rnd), vars);
  const motive = fill(pick(fam.motive && fam.motive.length ? fam.motive : gen.motive, rnd), vars);
  const soft = fill(pick(fam.soft && fam.soft.length ? fam.soft : gen.soft, rnd), vars);
  const close = fill(pick(fam.close && fam.close.length ? fam.close : gen.close, rnd), vars);

  const ownExp = (cv.experience || []).find(e => e.role);
  const expLine = ownExp
    ? `Zuletzt war ich als ${ownExp.role}${ownExp.company ? ` bei ${ownExp.company}` : ''} tätig${ownExp.bullets ? ': ' + String(ownExp.bullets).split('\n')[0].trim().replace(/\.$/, '') + '.' : '.'}`
    : '';

  const redundant = /letzten (Position|Stelle)|bisherigen Arbeit/i.test(qual)
    || (!!vars.lastCompany && vars.lastCompany !== 'meiner letzten Position'
        && qual.toLowerCase().includes(vars.lastCompany.toLowerCase()));
  const kwLine = match.ok.length >= 2
    ? `In Ihrer Anzeige nennen Sie ${match.ok.slice(0, 3).join(', ')} — genau diese Punkte bringe ich mit.`
    : '';
  const paras = [];
  paras.push(intro);
  paras.push([redundant ? '' : expLine, qual, kwLine].filter(Boolean).join(' '));
  if (style !== 'kurz') paras.push(motive);
  paras.push(soft);
  paras.push(close);

  const subjectBase = `Bewerbung als ${vars.position}`;
  const subject = style === 'kurz'
    ? `${subjectBase} – Kurzbewerbung`
    : input.ad ? `${subjectBase} – Ihre Anzeige` : subjectBase;

  const fullName = [p.first, p.last].filter(Boolean).join(' ') || 'Vorname Nachname';
  const senderLine = [fullName].concat([p.street, [p.zip, p.city].filter(Boolean).join(' '), p.phone, p.email].filter(Boolean)).join(' · ');

  return {
    subject,
    salutation: salutation(input.contact),
    senderLine,
    addr: [input.company, input.contact ? `z. Hd. ${/^herr/i.test(input.contact) ? 'Herrn' + input.contact.slice(4) : input.contact}` : '', input.city].filter(Boolean),
    date: `${p.city ? p.city + ', ' : ''}${new Date().toLocaleDateString('de-DE')}`,
    paragraphs: paras.filter(Boolean),
    closing: 'Mit freundlichen Grüßen',
    name: fullName,
    annex: 'Anlagen: Lebenslauf, Zeugnisse',
    match: { ok: match.ok, miss: match.miss }
  };
}

export function renderLetter(L) {
  return `<div class="doc-letter">
    <p class="l-sender">${esc(L.senderLine)}</p>
    <p class="l-addr">${L.addr.map(esc).join('<br>')}</p>
    <p class="l-date">${esc(L.date)}</p>
    <p class="l-subject">${esc(L.subject)}</p>
    <p>${esc(L.salutation)}</p>
    ${L.paragraphs.map(t => `<p>${esc(t)}</p>`).join('')}
    <p>${esc(L.closing)}<br><span class="sig"></span>${esc(L.name)}</p>
    <p class="l-annex">${esc(L.annex)}</p>
  </div>`;
}

export function letterPlain(L) {
  return [L.senderLine, '', ...L.addr, '', L.date, '', L.subject, '', L.salutation, '',
    ...L.paragraphs.flatMap(p => [p, '']), L.closing, '', L.name, '', L.annex].join('\n');
}
