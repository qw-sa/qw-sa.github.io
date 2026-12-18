/* خريطة الفرص الاستثمارية | كيو دبليو QW
   مصادر البيانات:
   - المساهمات العقارية: ../masahamat/data/listings.json (مصدر واحد مشترك مع منصة المساهمات)
   - صناديق الريت: data/reits.json (تداول السعودية)
   - المنصات المرخصة: data/platforms.json
*/
const $ = id => document.getElementById(id);
const getJSON = u => fetch(u).then(r => { if (!r.ok) throw new Error(u); return r.json(); });
const fmt = n => Number(n).toLocaleString('en-US');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const money = n => n >= 1e6 ? (n / 1e6).toLocaleString('en-US', {maximumFractionDigits: 1}) + ' مليون ريال' : fmt(n) + ' ريال';

const TYPES = {
  con: {ar: 'مساهمات عقارية', one: 'مساهمة عقارية', color: 'var(--c-con)', hex: '#3aa883', ic: 'م'},
  reit: {ar: 'صناديق ريت', one: 'صندوق ريت متداول', color: 'var(--c-reit)', hex: '#7b5cd6', ic: 'ر'},
  plat: {ar: 'منصات مرخصة', one: 'منصة مرخصة', color: 'var(--c-plat)', hex: '#e9a23b', ic: 'ن'}
};
const REG = {
  'CMA': 'مرخصة من هيئة السوق المالية',
  'SAMA': 'مرخصة من البنك المركزي السعودي',
  'SAMA-S': 'مصرح لها ضمن البيئة التجريبية للبنك المركزي',
  'REGA-S': 'ضمن البيئة التجريبية للهيئة العامة للعقار'
};
const show = {con: true, reit: true, plat: true};
let regions, items = [], plats = [], tab = 'all';

/* ---------- map ---------- */
const KSA = L.latLngBounds([16.0, 34.4], [32.3, 55.8]);
const map = L.map('map', {zoomControl: false, minZoom: 5, maxZoom: 19, maxBounds: KSA.pad(0.35)}).fitBounds(KSA);
L.control.zoom({position: 'bottomleft'}).addTo(map);
const bases = {
  map: L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {maxZoom: 19, attribution: '© OpenStreetMap'}),
  sat: L.layerGroup([
    L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {maxZoom: 19, attribution: '© Esri'}),
    L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Transportation/MapServer/tile/{z}/{y}/{x}', {maxZoom: 19})
  ])
};
let base = 'map';
bases.map.addTo(map);
function setBase(k) {
  map.removeLayer(bases[base]); base = k; bases[k].addTo(map);
  document.body.classList.toggle('sat', k === 'sat');
  document.querySelectorAll('.base button').forEach(b => b.setAttribute('aria-pressed', b.dataset.b === k));
}
document.querySelectorAll('.base button').forEach(b => b.onclick = () => setBase(b.dataset.b));

const cluster = L.markerClusterGroup({
  showCoverageOnHover: false, maxClusterRadius: 46, spiderfyOnMaxZoom: true,
  iconCreateFunction: c => L.divIcon({html: '<div class="cl">' + c.getChildCount() + '</div>', className: '', iconSize: [42, 42]})
}).addTo(map);

/* point-in-polygon for region filter */
function inRing(x, y, r) {
  let ins = false;
  for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
    const [xi, yi] = r[i], [xj, yj] = r[j];
    if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) ins = !ins;
  }
  return ins;
}
function inGeom(x, y, g) {
  const polys = g.type === 'Polygon' ? [g.coordinates] : g.coordinates;
  return polys.some(p => inRing(x, y, p[0]) && !p.slice(1).some(h => inRing(x, y, h)));
}
function regionOf(lat, lng) {
  const f = regions.features.find(f => inGeom(lng, lat, f.geometry));
  return f ? f.properties.id : 0;
}
function regName(id) { const f = regions.features.find(f => f.properties.id === id); return f ? f.properties.ar : ''; }

/* ---------- status ---------- */
const today = new Date(new Date().toDateString());
function conStatus(x) {
  const s = new Date(x.start + 'T00:00:00'), e = new Date(x.end + 'T00:00:00');
  if (today < s) return ['soon', 'يبدأ قريباً'];
  if (today > e) return ['closed', 'انتهى الاكتتاب'];
  return ['open', 'الاكتتاب مفتوح'];
}
function daysTo(d) { return Math.ceil((new Date(d + 'T00:00:00') - today) / 864e5); }
const pct = s => parseFloat(String(s).replace('%', '')) || 0;

/* ---------- load ---------- */
Promise.all([
  getJSON('../masahamat/data/regions.json'),
  getJSON('../masahamat/data/listings.json'),
  getJSON('data/reits.json'),
  getJSON('data/platforms.json')
]).then(([rg, lst, rt, pl]) => {
  regions = rg;
  L.geoJSON(rg, {style: {color: '#233667', weight: 1.2, opacity: .55, fill: false}, interactive: false}).addTo(map);
  rg.features.forEach(f => L.tooltip({permanent: true, direction: 'center', className: 'lbl'})
    .setLatLng([f.properties.c[1], f.properties.c[0]]).setContent(f.properties.ar.replace('منطقة ', '')).addTo(map));
  (lst.contributions || []).forEach(x => {
    const [st, stAr] = conStatus(x);
    items.push({t: 'con', id: x.id, name: x.name, lat: x.lat, lng: x.lng, city: x.city, sub: x.city + (x.district ? ' - حي ' + x.district : ''),
      ret: pct(x.ret), retTxt: 'عائد متوقع ' + x.ret + ' خلال ' + x.months + ' شهراً', dur: x.months + ' شهراً (≈ ' + (pct(x.ret) / x.months * 12).toFixed(1) + '% سنوياً)', st, stAr, end: x.end,
      who: x.fin, url: x.url, d: x});
  });
  rt.reits.forEach(x => {
    items.push({t: 'reit', id: x.id, name: x.name, lat: x.lat, lng: x.lng, city: x.city,
      sub: x.mgr, ret: x.yld || 0, retTxt: x.yld ? 'توزيعات ' + x.yld + '% سنوياً' : 'لا توزيعات خلال 12 شهراً',
      dur: 'مفتوح المدة (متداول)', st: 'trade', stAr: 'متداول يومياً', end: '9999', who: x.mgr, url: x.url, d: x, upd: rt.updated});
  });
  items.forEach(i => i.reg = regionOf(i.lat, i.lng));
  plats = pl.platforms;
  const fr = $('fReg');
  rg.features.slice().sort((a, b) => a.properties.ar.localeCompare(b.properties.ar, 'ar'))
    .forEach(f => fr.insertAdjacentHTML('beforeend', `<option value="${f.properties.id}">${esc(f.properties.ar)}</option>`));
  drawChips(); drawPins(); drawTabs();
  const h = decodeURIComponent(location.hash.slice(1));
  const hit = items.find(i => i.id === h);
  if (hit) openItem(hit, true);
}).catch(e => { console.error(e); alert('تعذر تحميل البيانات، حدّث الصفحة.'); });

/* ---------- chips ---------- */
function drawChips() {
  const n = {con: items.filter(i => i.t === 'con').length, reit: items.filter(i => i.t === 'reit').length, plat: plats.length};
  $('chips').innerHTML = Object.entries(TYPES).map(([k, v]) =>
    `<button class="chip" data-k="${k}" aria-pressed="${show[k]}"><i style="background:${v.color}"></i>${v.ar}<span>${n[k]}</span></button>`).join('');
  $('chips').querySelectorAll('.chip').forEach(b => b.onclick = () => {
    const k = b.dataset.k;
    if (k === 'plat') { tab = 'plat'; openList(); return; }
    show[k] = !show[k]; b.setAttribute('aria-pressed', show[k]); drawPins(); if ($('panel').classList.contains('on')) renderList();
  });
}

/* ---------- pins ---------- */
function pinIcon(t) {
  const v = TYPES[t];
  return L.divIcon({className: '', html: `<div class="pin" style="background:${v.hex}"><span>${v.ic}</span></div>`, iconSize: [34, 34], iconAnchor: [17, 34]});
}
function drawPins() {
  cluster.clearLayers();
  // spread items sharing the same point so each pin stays clickable
  const seen = {};
  items.filter(i => show[i.t]).forEach(i => {
    const key = i.lat.toFixed(3) + ',' + i.lng.toFixed(3);
    const k = seen[key] = (seen[key] || 0) + 1;
    const a = k * 2.4, r = k > 1 ? 0.012 * Math.sqrt(k) : 0;
    const m = L.marker([i.lat + r * Math.sin(a), i.lng + r * Math.cos(a)], {icon: pinIcon(i.t), title: i.name, keyboard: true});
    m.bindTooltip(`<b>${esc(i.name)}</b><br>${esc(i.retTxt)}`, {direction: 'top', offset: [0, -30]});
    m.on('click', () => openItem(i));
    i.m = m;
    cluster.addLayer(m);
  });
}

/* ---------- list panel ---------- */
function drawTabs() {
  const T = [['all', 'الكل'], ['con', TYPES.con.ar], ['reit', TYPES.reit.ar], ['plat', TYPES.plat.ar]];
  $('tabs').innerHTML = T.map(([k, a]) => `<button data-t="${k}" aria-pressed="${tab === k}">${a}</button>`).join('');
  $('tabs').querySelectorAll('button').forEach(b => b.onclick = () => { tab = b.dataset.t; drawTabs(); renderList(); });
}
function openList() {
  $('panel').classList.add('on'); $('openList').setAttribute('aria-expanded', 'true');
  if (matchMedia('(max-width:820px)').matches) $('sheet').classList.remove('on');
  drawTabs(); renderList();
}
$('openList').onclick = () => $('panel').classList.contains('on') ? closePanel() : openList();
function closePanel() { $('panel').classList.remove('on'); $('openList').setAttribute('aria-expanded', 'false'); }
$('fReg').onchange = $('fSort').onchange = () => renderList();

function row(i) {
  const v = TYPES[i.t];
  return `<button class="row" data-id="${i.id}"><i class="dot" style="background:${v.color}"></i>
   <span class="m"><b>${esc(i.name)}<span class="st ${i.st}">${i.stAr}</span></b><small>${esc(i.sub)}</small><small>${esc(v.one)} · ${esc(i.dur)}</small></span>
   <span class="v"><b>${i.ret ? i.ret + '%' : '—'}</b><small>${i.t === 'con' ? 'عائد متوقع' : 'توزيعات سنوية'}</small></span></button>`;
}
function renderList() {
  $('ptitle').textContent = tab === 'plat' ? 'المنصات المرخصة' : 'كل الفرص';
  $('pf').style.display = tab === 'plat' ? 'none' : '';
  if (tab === 'plat') {
    $('pbody').innerHTML = `<div class="note">منصات تمويل جماعي ومنتجات استثمارية مرخصة أو مصرح لها، تطرح فرصاً تتجدد يومياً (مدة قصيرة وعائد محدد). اضغط «عرض الفرص» لتنتقل لصفحة المنصة مباشرة.</div>
     <div class="plats">${plats.map(p => `<div class="pc"><b>${esc(p.name)}</b><small>${esc(REG[p.reg] || '')}</small>
      <a href="${esc(p.url)}" target="_blank" rel="noopener" data-go="${esc(p.id)}">عرض الفرص في المنصة</a></div>`).join('')}</div>`;
    return;
  }
  const reg = +$('fReg').value, sort = $('fSort').value;
  let L2 = items.filter(i => (tab === 'all' ? show[i.t] : i.t === tab) && (!reg || i.reg === reg));
  const rank = {open: 0, soon: 1, trade: 2, closed: 3};
  L2.sort(sort === 'ret' ? (a, b) => rank[a.st] - rank[b.st] || b.ret - a.ret
    : sort === 'end' ? (a, b) => rank[a.st] - rank[b.st] || a.end.localeCompare(b.end)
    : (a, b) => a.name.localeCompare(b.name, 'ar'));
  $('pbody').innerHTML = (L2.length ? L2.map(row).join('') : '<div class="note">لا توجد فرص بهذا الاختيار حالياً.</div>') +
    (tab !== 'reit' ? `<button class="row" id="toPlat"><i class="dot" style="background:var(--c-plat)"></i><span class="m"><b>+ ${plats.length} منصة مرخصة بفرص متجددة</b><small>تمويل جماعي ومنتجات استثمارية على مستوى المملكة</small></span></button>` : '');
  $('pbody').querySelectorAll('.row[data-id]').forEach(b => b.onclick = () => openItem(items.find(i => i.id === b.dataset.id), true));
  const tp = $('toPlat'); if (tp) tp.onclick = () => { tab = 'plat'; drawTabs(); renderList(); };
}

/* ---------- detail sheet ---------- */
function kv(a, b, w) { return `<div class="${w ? 'w' : ''}"><small>${a}</small><b>${b}</b></div>`; }
function openItem(i, fly) {
  if (!i) return;
  if (matchMedia('(max-width:820px)').matches) closePanel();
  if (fly) map.flyTo([i.lat, i.lng], Math.max(map.getZoom(), 11), {duration: .8});
  history.replaceState(null, '', '#' + i.id);
  const v = TYPES[i.t], d = i.d;
  let body = '';
  if (i.t === 'con') {
    const left = daysTo(d.end);
    body = `<div class="kv">
      ${kv('العائد المتوقع', esc(d.ret) + ' <small style="display:inline">(≈ ' + (pct(d.ret) / d.months * 12).toFixed(1) + '% سنوياً)</small>')}${kv('مدة المساهمة', d.months + ' شهراً')}
      ${kv('رأس المال', money(d.capital))}${kv('قيمة الطرح', money(d.offerVal))}
      ${kv('الحد الأدنى للاشتراك', fmt(d.min) + ' ريال')}${kv('نوع الطرح', esc(d.offer))}
      ${kv('فترة الاكتتاب', esc(d.start) + ' ← ' + esc(d.end) + (i.st === 'open' ? ` (باقي ${left} يوماً)` : ''), 1)}
      ${kv('الاستخدام', esc(d.use) + (d.units ? ' · ' + esc(d.units) : ''), 1)}
      ${kv('المطور', esc(d.dev), 1)}${kv('مدير الطرح (المرخص)', esc(d.fin), 1)}
      ${kv('الموقع', esc(i.sub) + (d.approx ? ' (موقع تقريبي على مستوى الحي)' : ''), 1)}</div>
      ${i.st === 'closed' ? '' : `<a class="big" href="${esc(d.url)}" target="_blank" rel="noopener">اشترك عبر ${esc(d.fin)}</a>`}
      ${d.pdf ? `<a class="big alt" href="${esc(d.pdf)}" target="_blank" rel="noopener">نشرة الإصدار</a>` : ''}
      <p class="fine">مساهمة عقارية مرخصة من الهيئة العامة للعقار وطرحها معتمد من هيئة السوق المالية. العائد المذكور متوقع حسب نشرة الإصدار وليس مضموناً. اقرأ النشرة كاملة قبل الاشتراك.</p>`;
  } else {
    body = `<div class="kv">
      ${kv('رمز التداول', d.sym)}${kv('آخر سعر', d.price + ' ريال')}
      ${kv('توزيعات آخر 12 شهراً', d.ttm ? d.ttm + ' ريال للوحدة' : 'لا توجد')}${kv('العائد التوزيعي', d.yld ? d.yld + '%' : '—')}
      ${kv('آخر توزيع', d.lastDiv + ' ريال (استحقاق ' + d.lastDivDate + ')', 1)}
      ${kv('مدير الصندوق (المرخص)', esc(d.mgr), 1)}${kv('السوق', esc(d.market), 1)}
      ${kv('موقع الدبوس', esc(d.city) + (d.kind === 'focus' ? ' (مدينة أصول الصندوق)' : ' (مقر المدير، والأصول في عدة مدن)'), 1)}</div>
      <a class="big" href="${esc(d.url)}" target="_blank" rel="noopener">صفحة الصندوق في تداول السعودية</a>
      <a class="big alt" href="${esc(d.web)}" target="_blank" rel="noopener">موقع ${esc(d.mgr)}</a>
      <p class="fine">صندوق استثمار عقاري متداول: تشتري وحداته وتبيعها في أي وقت عبر محفظتك لدى أي شركة وساطة. الأسعار والتوزيعات حسب تحديث ${esc(i.upd)} وقد تغيرت. التوزيعات السابقة لا تضمن توزيعات مستقبلية.</p>`;
  }
  $('sheet').innerHTML = `<div class="hero" style="background:linear-gradient(135deg,var(--navy),${v.hex})">
     <button class="x" data-close="sheet" aria-label="إغلاق">×</button>
     <span class="tag">${esc(v.one)} · ${i.stAr}</span><h2>${esc(i.name)}</h2><div class="sub">${esc(i.sub)}</div></div>
     <div class="sb">${body}</div>`;
  $('sheet').classList.add('on');
}
document.addEventListener('click', e => {
  const c = e.target.closest('[data-close]');
  if (c) { if (c.dataset.close === 'panel') closePanel(); else { $('sheet').classList.remove('on'); history.replaceState(null, '', location.pathname); } }
});
document.addEventListener('keydown', e => { if (e.key === 'Escape') { $('sheet').classList.remove('on'); closePanel(); $('sres').style.display = 'none'; } });

/* ---------- search ---------- */
const norm = s => String(s).replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').toLowerCase();
$('q').addEventListener('input', () => {
  const q = norm($('q').value.trim()), box = $('sres');
  if (q.length < 2) { box.style.display = 'none'; return; }
  const res = [];
  items.forEach(i => { if (norm([i.name, i.sub, i.city, i.who, i.d.dev || ''].join(' ')).includes(q)) res.push(['i', i, TYPES[i.t].one]); });
  plats.forEach(p => { if (norm(p.name).includes(q)) res.push(['p', p, TYPES.plat.one]); });
  regions.features.forEach(f => { if (norm(f.properties.ar).includes(q)) res.push(['r', f, 'منطقة']); });
  box.innerHTML = res.slice(0, 12).map(([k, o, t], n) => `<button data-n="${n}"><span>${esc(k === 'r' ? o.properties.ar : o.name)}</span><small>${t}</small></button>`).join('')
    || '<button disabled><span>لا نتائج</span></button>';
  box.style.display = 'block';
  box.querySelectorAll('button[data-n]').forEach(b => b.onclick = () => {
    const [k, o] = res[+b.dataset.n]; box.style.display = 'none'; $('q').value = '';
    if (k === 'i') openItem(o, true);
    else if (k === 'p') window.open(o.url, '_blank', 'noopener');
    else { map.flyToBounds(L.geoJSON(o).getBounds(), {duration: .8}); $('fReg').value = o.properties.id; }
  });
});
