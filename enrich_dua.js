const fs = require('fs');
const path = require('path');
const ROOT = '/downloads/athkar';
const BASE = 'https://athkar.itqan-ifrs.com';

const loadArr = (file, name) => {
  const src = fs.readFileSync(path.join(ROOT, file), 'utf8');
  const m = src.match(new RegExp(name + '\\s*=\\s*([\\s\\S]*?);?\\s*$'));
  return eval('(' + m[1] + ')');
};

const ATHKAR = loadArr('athkar.js', 'var ATHKAR');
const SCHOLARS = loadArr('scholars.js', 'window.SCHOLARS');
const ABTAHEL = loadArr('abtahel.js', 'window.ABTAHEL');
const TOBAR = loadArr('abtahel-tobar.js', 'window.ABTAHEL_TOBAR');
const NAQSH = loadArr('abtahel-naqsh.js', 'window.ABTAHEL_NAQSH');

const OCCASION = {
  sabah: 'تُقال في الصباح، بعد الفجر إلى الضحى.',
  masa: 'تُقال في المساء، بعد العصر إلى المغرب.',
  nom: 'تُقال عند النوم.',
  istiqaz: 'تُقال عند الاستيقاظ من النوم.',
  akl: 'تُقال عند الأكل والشرب.',
  safar: 'تُقال عند السفر.',
  salah: 'تُقال في الصلاة.',
  ad3iya: 'أدعية مأثورة تُقال في أي وقت.',
  ruqyah: 'تُقال في الرقية الشرعية.',
  'baad-salah': 'تُقال بعد الصلاة المكتوبة.',
  'salat-nabi': 'الصلاة على النبي ﷺ.',
  'quran-dua': 'أدعية وردت في القرآن الكريم.',
  'sunnah-dua': 'أدعية جامعة ثابتة عن النبي ﷺ.'
};

const norm = t => String(t).replace(/[\u064B-\u0652\u0670\u06D6-\u06ED]/g, '').replace(/\s+/g, ' ').trim();
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const short = (s, n) => {
  const t = String(s).replace(/\s+/g, ' ').trim();
  return t.length > n ? t.slice(0, n).replace(/\s+\S*$/, '') + '…' : t;
};
const h1Of = file => {
  const s = fs.readFileSync(file, 'utf8');
  const m = s.match(/<h1>([\s\S]*?)<\/h1>/);
  return m ? m[1].replace(/&amp;/g, '&').trim() : '';
};

// athkar pages: slug -> item
const athkarBySlug = new Map();
for (const c of ATHKAR) c.items.forEach((it, i) => athkarBySlug.set(`athkar-${c.id}-${i + 1}`, { cat: c, idx: i, item: it }));

// title maps for audio pages
const recs = [];
SCHOLARS.forEach(r => recs.push({ ...r, kind: 'scholar' }));
ABTAHEL.forEach(r => recs.push({ ...r, kind: 'abtahel' }));
TOBAR.forEach(r => recs.push({ ...r, kind: 'abtahel' }));
NAQSH.forEach(r => recs.push({ ...r, kind: 'abtahel' }));
const byTitle = new Map();
for (const r of recs) if (r.title) byTitle.set(norm(r.title), r);

const dirs = fs.readdirSync(path.join(ROOT, 'dua')).filter(d => {
  const p = path.join(ROOT, 'dua', d);
  return fs.statSync(p).isDirectory() && /^(athkar|scholar|abtahel)-/.test(d);
});
const pageTitles = new Map();
for (const d of dirs) pageTitles.set(d, h1Of(path.join(ROOT, 'dua', d, 'index.html')));

function linkList(items) {
  return '<ul>' + items.map(x => `<li><a href="${x.href}">${esc(x.label)}</a></li>`).join('') + '</ul>';
}

function athkarMain(slug) {
  const p = athkarBySlug.get(slug);
  const c = p.cat, it = p.item;
  const seen = new Set([norm(it.t).slice(0, 40)]);
  const sibItems = [];
  for (let k = 1; k < c.items.length && sibItems.length < 6; k++) {
    const cand = c.items[(p.idx + k) % c.items.length];
    const key = norm(cand.t).slice(0, 40);
    if (seen.has(key)) continue;
    seen.add(key);
    sibItems.push(cand);
  }
  const siblings = sibItems.map(s => {
    const j = c.items.indexOf(s);
    return { href: `${BASE}/dua/athkar-${c.id}-${j + 1}/`, label: short(s.t, 70) };
  });
  const others = [];
  for (const oc of ATHKAR) {
    if (oc.id === c.id) continue;
    others.push({ href: `${BASE}/dua/athkar-${oc.id}-1/`, label: `${oc.name}: ${short(oc.items[0].t, 55)}` });
    if (others.length === 3) break;
  }
  const audio = `${BASE}/audio/${c.id}-${p.idx}.mp3`;
  const n = it.n && it.n > 1 ? `${it.n} مرات` : 'مرة واحدة';
  return `<main><h1>${esc(short(it.t, 90))}</h1>
<div class="card"><div class="txt">${esc(it.t)}</div></div>
<div class="card"><h2>فضله</h2><p>${esc(it.f || '')}</p></div>
<div class="card"><h2>متى يُقال وكم مرة</h2><p>${esc(OCCASION[c.id] || '')} يُقال ${esc(n)}. من قسم ${esc(c.name)}.</p></div>
<div class="card"><h2>الاستماع</h2><audio class="audio" controls preload="none" src="${audio}"></audio><p class="meta">تسجيل صوتي للذكر نفسه — يعمل داخل الصفحة.</p></div>
<div class="card"><h2>المصدر</h2><p class="meta">${esc(it.s || 'من الأدعية المأثورة')}</p></div>
<div class="card"><h2>أدعية من نفس الباب</h2>${linkList(siblings)}</div>
<div class="card"><h2>أدعية من أبواب أخرى</h2>${linkList(others)}</div>
<a class="btn" href="${BASE}/#/athkar">افتح الأذكار في التطبيق</a></main>`;
}

function audioMain(slug, rec) {
  const title = rec.title || '';
  const name = rec.name || '';
  const dur = rec.dur || '';
  const page = rec.page || '';
  const lic = rec.license || '';
  const same = [];
  for (const d of dirs) {
    if (d === slug) continue;
    const r = byTitle.get(norm(pageTitles.get(d)));
    if (r && r.name === name && pageTitles.get(d) !== title) same.push({ href: `${BASE}/dua/${d}/`, label: short(pageTitles.get(d), 70) });
    if (same.length === 6) break;
  }
  const others = [];
  for (const d of dirs) {
    if (d === slug || d.startsWith('athkar-')) continue;
    const r = byTitle.get(norm(pageTitles.get(d)));
    if (r && r.name !== name) others.push({ href: `${BASE}/dua/${d}/`, label: short(pageTitles.get(d), 60) });
    if (others.length === 3) break;
  }
  const audioSrc = rec.url || (rec.file ? `${BASE}/${rec.file}` : '');
  return `<main><h1>${esc(title)}</h1>
<p class="meta">${esc(name)}${dur ? ' · المدة: ' + esc(dur) : ''}</p>
<div class="card"><audio class="audio" controls preload="none" src="${esc(audioSrc)}"></audio>
<p class="meta" style="overflow-wrap:anywhere;word-break:break-word">${page ? 'المصدر: <a href="' + esc(page) + '" rel="nofollow">' + esc(page) + '</a><br>' : ''}${lic ? 'الترخيص: <a href="' + esc(lic) + '" rel="nofollow">' + esc(lic) + '</a>' : ''}</p></div>
<div class="card"><h2>عن التسجيل</h2><p>${esc(rec.kind === 'scholar' ? 'دعاء بصوت ' + name : 'ابتهال بصوت ' + name)}${dur ? '، مدته ' + esc(dur) : ''}. التسجيل منشور بترخيص يتيح الاستماع، ورابط المصدر الأصلي مذكور أعلاه.</p></div>
${same.length ? `<div class="card"><h2>المزيد لنفس الشيخ</h2>${linkList(same)}</div>` : ''}
${others.length ? `<div class="card"><h2>تسجيلات أخرى</h2>${linkList(others)}</div>` : ''}
<a class="btn" href="${BASE}/">شغّل في التطبيق مع باقي الأدعية</a></main>`;
}

const targets = process.argv.slice(2);
const run = targets.length ? targets : dirs;
let changed = 0, skipped = 0, noRec = [];
for (const d of run) {
  const file = path.join(ROOT, 'dua', d, 'index.html');
  if (!fs.existsSync(file)) { skipped++; continue; }
  const old = fs.readFileSync(file, 'utf8');
  const bodyOpen = old.indexOf('<body>');
  const mainStart = old.indexOf('<main>');
  const mainEnd = old.indexOf('</main>');
  if (bodyOpen < 0 || mainStart < 0) { skipped++; continue; }
  const head = old.slice(0, mainStart);
  const tail = old.slice(mainEnd + 7);
  let main;
  if (athkarBySlug.has(d)) main = athkarMain(d);
  else {
    let rec = byTitle.get(norm(pageTitles.get(d)));
    if (!rec) {
      const key = norm(pageTitles.get(d)).slice(0, 20);
      rec = recs.find(r => r.title && norm(r.title).slice(0, 20) === key);
    }
    if (!rec) {
      noRec.push(d);
      const others = [];
      for (const od of dirs) {
        if (od === d || od.startsWith('athkar-')) continue;
        others.push({ href: `${BASE}/dua/${od}/`, label: short(pageTitles.get(od), 60) });
        if (others.length === 3) break;
      }
      const oldMain = old.slice(mainStart, mainEnd);
      main = oldMain + `<div class="card"><h2>تسجيلات أخرى</h2>${linkList(others)}</div></main>`;
    } else {
      main = audioMain(d, rec);
    }
  }
  const crumb = `<script type="application/ld+json">${JSON.stringify({
    '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'زاد الذاكرين', item: BASE + '/' },
      { '@type': 'ListItem', position: 2, name: 'فهرس الأدعية والأذكار', item: BASE + '/dua/' },
      { '@type': 'ListItem', position: 3, name: short(athkarBySlug.has(d) ? athkarBySlug.get(d).item.t : pageTitles.get(d), 60), item: `${BASE}/dua/${d}/` }
    ]
  })}</script>`;
  const out = head + main + crumb + tail;
  if (out !== old) { fs.writeFileSync(file, out); changed++; }
}
console.log(JSON.stringify({ changed, skipped, total: run.length, noRec: noRec.slice(0, 10), noRecCount: noRec.length }));
