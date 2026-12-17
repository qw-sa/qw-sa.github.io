// كيو دبليو للمساهمات: خريطة المساهمات العقارية
{
const WA = '966559937588';
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const dt = d => new Date(d + 'T12:00:00').toLocaleDateString('ar-SA-u-ca-gregory-nu-latn', {day: 'numeric', month: 'long', year: 'numeric'});
const fmt = n => Number(n).toLocaleString('en-US');
const mil = n => (n / 1e6).toLocaleString('en-US', {maximumFractionDigits: 1}) + ' مليون';
const getJSON = u => fetch(u).then(r => { if (!r.ok) throw new Error(u); return r.json(); });

const STATUS = {
  open:  {t: 'مطروحة الآن', c: 'var(--c-open)', hex: '#3aa883'},
  soon:  {t: 'قريباً', c: 'var(--c-soon)', hex: '#e9a23b'},
  build: {t: 'تحت التنفيذ', c: 'var(--c-build)', hex: '#318992'},
  done:  {t: 'مكتملة', c: 'var(--c-done)', hex: '#8a94a8'},
  closed: {t: 'انتهى الاكتتاب', c: 'var(--c-done)', hex: '#6b7a90'}
};
const PARTY = {
  dev: {t: 'المطورون المؤهلون للمساهمات', s: 'شهادة تأهيل من الهيئة العامة للعقار'},
  fin: {t: 'مدراء الطرح', s: 'مؤسسات مالية مرخصة بالترتيب من هيئة السوق المالية'},
  mgr: {t: 'مدراء المساهمات', s: 'حاملو شهادة مدير مساهمة'},
  acc: {t: 'المحاسبون القانونيون', s: 'مؤهلون للمساهمات العقارية لدى الهيئة'},
  eng: {t: 'المكاتب الهندسية', s: 'استشاريون هندسيون مؤهلون للمساهمات'},
  val: {t: 'المقيمون المعتمدون', s: 'منشآت تقييم معتمدة من تقييم'}
};

// ---------- map ----------
const map = L.map('map', {zoomControl: false, minZoom: 5, maxZoom: 20, preferCanvas: true, worldCopyJump: false})
  .fitBounds([[16.4, 34.6], [32.1, 55.6]]);
L.control.zoom({position: 'bottomleft'}).addTo(map);
L.control.scale({position: 'bottomleft', imperial: false}).addTo(map);
map.attributionControl.setPrefix('');
map.setMaxBounds([[10, 28], [36, 62]]);

const bases = {
  map: L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 20, maxNativeZoom: 19,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'}),
  sat: L.layerGroup([
    L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
      maxZoom: 20, maxNativeZoom: 19, attribution: 'صور: Esri, Maxar, Earthstar Geographics'}),
    L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Transportation/MapServer/tile/{z}/{y}/{x}', {
      maxZoom: 20, maxNativeZoom: 19, opacity: .7})
  ])
};
let baseNow = 'map';
bases.map.addTo(map);
document.querySelectorAll('.base button').forEach(b => b.addEventListener('click', () => setBase(b.dataset.b)));
function setBase(k) {
  if (k === baseNow) return;
  map.removeLayer(bases[baseNow]); bases[k].addTo(map); baseNow = k;
  document.querySelectorAll('.base button').forEach(b => b.setAttribute('aria-pressed', b.dataset.b === k));
  document.body.classList.toggle('sat', k === 'sat');
  styleAll();
}

map.createPane('areas'); map.getPane('areas').style.zIndex = 350;
map.createPane('labels'); map.getPane('labels').style.zIndex = 450; map.getPane('labels').style.pointerEvents = 'none';
map.createPane('listings'); map.getPane('listings').style.zIndex = 620;
const canvas = L.canvas({pane: 'areas', padding: .3});

// ---------- geometry helpers ----------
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

// ---------- data ----------
let regions, cities, dindex, parties, listings;
const regionLayer = L.layerGroup().addTo(map);
const regionLabels = L.layerGroup();
const cityLabels = L.layerGroup().addTo(map);
const distLayer = L.layerGroup().addTo(map);
const distLabels = L.layerGroup().addTo(map);
const listLayer = L.layerGroup().addTo(map);
const loadedRegions = {};
let regGeo, selected = null;

Promise.all([
  getJSON('data/regions.json'), getJSON('data/cities.json'), getJSON('data/parties.json'), getJSON('data/listings.json')
]).then(([r, c, p, l]) => {
  regions = r; cities = c; parties = p; listings = l;
  const today = new Date().toISOString().slice(0, 10);
  listings.contributions.forEach(x => { if (x.start && x.end) x.status = today < x.start ? 'soon' : today <= x.end ? 'open' : 'closed'; });
  listings.contributions.sort((a, b) => ({open: 0, soon: 1, closed: 2}[a.status] ?? 3) - ({open: 0, soon: 1, closed: 2}[b.status] ?? 3));
  drawRegions(); drawChips(); counts(); refresh();
  getJSON('data/dindex.json').then(d => { dindex = d; });
}).catch(e => { $('crumb').textContent = 'تعذر تحميل البيانات'; console.error(e); });

function regionOf(lat, lng) {
  const f = regions.features.find(f => inGeom(lng, lat, f.geometry));
  return f ? f.properties : null;
}

// ---------- regions ----------
function regStyle() {
  const sat = baseNow === 'sat', z = map.getZoom();
  return {pane: 'areas', renderer: canvas, color: sat ? '#ffffff' : '#233667', weight: z < 8 ? 1.6 : 2.2,
    opacity: sat ? .9 : .7, fill: z < 8, fillColor: '#318992', fillOpacity: z < 7 ? (sat ? .08 : .1) : .02, dashArray: z < 8 ? null : '6 6'};
}
function drawRegions() {
  regGeo = L.geoJSON(regions, {
    pane: 'areas', renderer: canvas, style: regStyle,
    onEachFeature: (f, ly) => {
      ly.on('mouseover', () => { if (map.getZoom() < 8) ly.setStyle({fillOpacity: .25}); });
      ly.on('mouseout', () => ly.setStyle(regStyle()));
      ly.on('click', e => { if (map.getZoom() < 8) { L.DomEvent.stop(e); map.flyToBounds(ly.getBounds(), {padding: [40, 40], duration: .8}); } });
      const p = f.properties;
      L.marker([p.c[1], p.c[0]], {pane: 'labels', interactive: false,
        icon: L.divIcon({className: 'lbl reg', html: esc(p.ar.replace(/^(ال)?منطقة /, '')), iconSize: null})}).addTo(regionLabels);
    }
  }).addTo(regionLayer);
}

// ---------- cities ----------
function drawCities() {
  cityLabels.clearLayers();
  const z = map.getZoom(), b = map.getBounds().pad(.1);
  if (z < 7 || z >= 13) return;
  const min = z < 8 ? 40 : z < 9 ? 10 : z < 10 ? 1 : 0;
  let n = 0;
  for (const c of cities) {
    if (c[6] < min) continue;
    if (!b.contains([c[5], c[4]])) continue;
    if (z >= 10 && c[6] === 0 && n > 250) continue;
    L.marker([c[5], c[4]], {pane: 'labels', interactive: false,
      icon: L.divIcon({className: 'lbl city', html: '<span style="display:inline-block;transform:translate(50%,-50%)">' + esc(c[2]) + '</span>', iconSize: null})}).addTo(cityLabels);
    if (++n > 400) break;
  }
}

// ---------- districts ----------
function distStyle(f) {
  const sat = baseNow === 'sat', on = selected === f.properties.id;
  return {pane: 'areas', renderer: canvas, color: on ? '#3aa883' : sat ? '#ffe28a' : '#318992',
    weight: on ? 3 : 1.2, opacity: .95, fillColor: on ? '#3aa883' : '#318992', fillOpacity: on ? .18 : (sat ? 0 : .04)};
}
function ensureRegions() {
  if (map.getZoom() < 11) return Promise.resolve();
  const b = map.getBounds(), want = regions.features.filter(f => L.geoJSON(f).getBounds().intersects(b)).map(f => f.properties.id);
  return Promise.all(want.map(id => loadedRegions[id] ? null :
    (loadedRegions[id] = getJSON('data/d/' + id + '.json').then(g => {
      loadedRegions[id] = L.geoJSON(g, {
        pane: 'areas', renderer: canvas, style: distStyle,
        onEachFeature: (f, ly) => ly.on('click', e => { L.DomEvent.stop(e); pickDistrict(f, ly); })
      });
      return loadedRegions[id];
    }).catch(() => { delete loadedRegions[id]; }))));
}
function drawDistricts() {
  distLayer.clearLayers(); distLabels.clearLayers();
  const z = map.getZoom();
  if (z < 11) return;
  const b = map.getBounds();
  for (const k in loadedRegions) {
    const g = loadedRegions[k];
    if (!(g instanceof L.GeoJSON)) continue;
    distLayer.addLayer(g);
    if (z < 13) continue;
    let n = 0;
    g.eachLayer(ly => {
      const p = ly.feature.properties;
      if (n > 300 || !b.contains([p.ly, p.lx])) return;
      n++;
      L.marker([p.ly, p.lx], {pane: 'labels', interactive: false,
        icon: L.divIcon({className: 'lbl dist', html: '<span style="display:inline-block;transform:translate(50%,-50%)">' + esc(p.ar) + '</span>', iconSize: null})}).addTo(distLabels);
    });
  }
}
function pickDistrict(f, ly) {
  selected = f.properties.id; styleAll();
  const p = f.properties, a = Math.round(areaOf(ly.getLatLngs()) / 1e4);
  const n = countIn(f.geometry);
  L.popup({className: 'dp', offset: [0, -4]}).setLatLng([p.ly, p.lx]).setContent(
    '<div style="font-family:inherit;text-align:right;min-width:190px"><b style="font-size:16px">' + esc(p.ar) + '</b><br>' +
    '<small>' + esc(cityName(p.city)) + '</small><hr style="border:0;border-top:1px solid #dbe3ea">' +
    'المساحة التقريبية: <b>' + fmt(a) + ' هكتار</b><br>' +
    'مساهمات: <b>' + n.c + '</b> · طلبات: <b>' + n.r + '</b> · عروض: <b>' + n.o + '</b><br>' +
    '<button type="button" onclick="window.qwForm(\'off\',' + p.ly + ',' + p.lx + ',\'' + esc(p.ar) + '\')" style="margin-top:8px;width:100%;height:36px;border:0;border-radius:10px;background:#3aa883;color:#fff;font-weight:700">اعرض أرضاً في هذا الحي</button></div>'
  ).openOn(map);
  updateCrumb(p);
}
function areaOf(lls) {
  const ring = Array.isArray(lls[0][0]) ? lls[0][0] : lls[0];
  let s = 0; const R = 6378137, rad = Math.PI / 180;
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i], b = ring[(i + 1) % ring.length];
    s += (b.lng - a.lng) * rad * (2 + Math.sin(a.lat * rad) + Math.sin(b.lat * rad));
  }
  return Math.abs(s * R * R / 2);
}
function cityName(id) { const c = cities.find(c => c[0] === id); return c ? c[2] : ''; }
function countIn(g) {
  const t = a => a.filter(x => inGeom(x.lng, x.lat, g)).length;
  return {c: t(listings.contributions), r: t(listings.requests), o: t(listings.offers)};
}

// ---------- listings ----------
const show = {c: true, r: true, o: true};
const ICON = {
  c: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M4 21V9l8-6 8 6v12H4zM9 21v-6h6v6"/></svg>',
  r: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5"/></svg>',
  o: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M3 20h18M6 20l3-9 4 5 3-4 3 8"/></svg>'
};
function pinIcon(color, ic, label) {
  return L.divIcon({className: '', iconSize: [34, 34], iconAnchor: [17, 34],
    html: (label ? '<div class="price" style="border-color:' + color + ';left:17px;top:0">' + esc(label) + '</div>' : '') +
      '<div class="pin" style="background:' + color + '">' + ic + '</div>'});
}
// fly all the way to the item, then open it
function goTo(x, open) {
  const target = Math.max(map.getZoom(), x.r ? 13 : 15);
  if (map.getZoom() >= target - .5 && map.getBounds().pad(-.2).contains([x.lat, x.lng])) { open(x); return; }
  closeSheet();
  map.once('moveend', () => open(x));
  map.flyTo([x.lat, x.lng], target, {duration: 1.4});
}
function drawListings() {
  listLayer.clearLayers();
  if (!listings) return;
  const z = map.getZoom();
  const far = z < 9;
  // group items that would overlap on screen into one bubble that zooms in to them
  const items = [];
  if (show.r) listings.requests.forEach(x => items.push({k: 'r', x}));
  if (show.o) listings.offers.forEach(x => items.push({k: 'o', x}));
  if (show.c) listings.contributions.forEach(x => items.push({k: 'c', x}));
  const groups = [];
  if (z < 13) items.forEach(it => {
    const p = map.latLngToLayerPoint([it.x.lat, it.x.lng]);
    const g = groups.find(g => g.p.distanceTo(p) < 44);
    if (g) g.m.push(it); else groups.push({p, m: [it]});
  });
  const solo = new Set();
  groups.forEach(g => {
    if (g.m.length === 1) { solo.add(g.m[0].x); return; }
    const b = L.latLngBounds(g.m.map(it => [it.x.lat, it.x.lng]));
    const col = g.m.every(it => it.k === 'c') ? '#3aa883' : g.m.every(it => it.k === 'o') ? '#7b5cd6' : g.m.every(it => it.k === 'r') ? '#e2574c' : 'var(--navy)';
    L.marker(b.getCenter(), {pane: 'listings', zIndexOffset: 800, title: fmt(g.m.length) + ' في هذا الموقع',
      icon: L.divIcon({className: '', iconSize: [42, 42], iconAnchor: [21, 21], html: '<div class="cnt" style="background:' + col + '">' + fmt(g.m.length) + '</div>'})})
      .on('click', () => map.flyToBounds(b, {padding: [90, 90], maxZoom: 16, duration: 1.4}))
      .addTo(listLayer);
  });
  const vis = x => z >= 13 || solo.has(x);
  if (show.r) listings.requests.forEach(x => {
    if (!vis(x)) return;
    if (far) { L.marker([x.lat, x.lng], {pane: 'listings', title: 'طلب مطور', icon: pinIcon('#e2574c', ICON.r, '')}).on('click', () => goTo(x, openReq)).addTo(listLayer); return; }
    L.circle([x.lat, x.lng], {radius: x.r, pane: 'areas', renderer: canvas, color: '#e2574c', weight: 2.5, dashArray: '8 6', fillColor: '#e2574c', fillOpacity: .12})
      .on('click', () => openReq(x)).addTo(listLayer);
    if (z >= 11) L.tooltip({permanent: true, direction: 'center', className: 'rq', pane: 'listings'})
      .setLatLng([x.lat, x.lng]).setContent('طلب مطور: ' + esc(x.use)).addTo(listLayer);
  });
  if (show.o) listings.offers.forEach(x => {
    if (!vis(x)) return;
    L.marker([x.lat, x.lng], {pane: 'listings', title: 'عرض مالك', icon: pinIcon('#7b5cd6', ICON.o, z >= 10 ? fmt(x.area) + ' م²' : '')})
      .on('click', () => goTo(x, openOff)).addTo(listLayer);
  });
  if (show.c) listings.contributions.forEach(x => {
    if (!vis(x)) return;
    L.marker([x.lat, x.lng], {pane: 'listings', title: x.name, zIndexOffset: 500, icon: pinIcon('#3aa883', ICON.c, z >= 9 ? mil(x.capital) : '')})
      .on('click', () => goTo(x, openCon)).addTo(listLayer);
  });
}

// ---------- chips ----------
function drawChips() {
  const L_ = listings;
  const open = L_.contributions.filter(x => x.status === 'open').length;
  $('chips').innerHTML = [
    ['c', 'المساهمات', '#3aa883', L_.contributions.length],
    ['r', 'طلبات المطورين', '#e2574c', L_.requests.length],
    ['o', 'عروض الملاك', '#7b5cd6', L_.offers.length]
  ].map(([k, t, c, n]) => '<button type="button" class="chip" data-k="' + k + '" aria-pressed="true"><i style="background:' + c + '"></i>' + t + '<span>' + fmt(n) + '</span></button>').join('') +
    '<button type="button" class="chip" id="chipList" aria-pressed="true">قائمة المساهمات<span>' + fmt(open) + ' مطروحة</span></button>';
  document.querySelectorAll('.chip[data-k]').forEach(b => b.addEventListener('click', () => {
    show[b.dataset.k] = !show[b.dataset.k]; b.setAttribute('aria-pressed', show[b.dataset.k]); drawListings();
  }));
  $('chipList').addEventListener('click', openConList);
}
function counts() { for (const k in PARTY) { const e = $('n-' + k); if (e) e.textContent = fmt(parties[k].length); } }

// ---------- panel (lists) ----------
let panelRows = [], panelKind = '';
document.querySelectorAll('.rail button').forEach(b => b.addEventListener('click', () => openParty(b.dataset.p, b)));
function openParty(k, btn) {
  document.querySelectorAll('.rail button').forEach(x => x.setAttribute('aria-expanded', x === btn));
  panelKind = k;
  panelRows = parties[k].map(x => ({t: x.n, s: [x.c, x.l ? 'رقم الترخيص ' + x.l : '', x.w].filter(Boolean).join(' · '), w: x.w}));
  $('pt').textContent = PARTY[k].t + ' (' + fmt(panelRows.length) + ')';
  $('pq').value = '';
  renderPanel(PARTY[k].s + (k === 'mgr' ? '. الهيئة لا تنشر قائمة مدراء المساهمات، وتكتمل القائمة بتسجيلهم في المنصة.' : '') + '. آخر تحديث: ديسمبر 2026.');
  $('panel').classList.add('on'); closeSheet();
}
function openConList() {
  panelKind = 'con';
  panelRows = listings.contributions.map(x => ({t: x.name, s: x.city + ' · ' + STATUS[x.status].t + ' · ' + mil(x.capital), x}));
  $('pt').textContent = 'المساهمات (' + fmt(panelRows.length) + ')';
  $('pq').value = '';
  renderPanel('المساهمات المرخصة المطروحة طرحاً عاماً، من سجل هيئة السوق المالية ونشرات الإصدار. آخر تحديث: ' + dt(listings.updated) + '.');
  document.querySelectorAll('.rail button').forEach(x => x.setAttribute('aria-expanded', false));
  $('panel').classList.add('on');
}
function renderPanel(note) {
  const q = $('pq').value.trim();
  const rows = q ? panelRows.filter(r => (r.t + r.s).includes(q)) : panelRows;
  $('pb').innerHTML = (note ? '<div class="note">' + esc(note) + '</div>' : '') +
    rows.map((r, i) => '<button type="button" class="row" data-i="' + panelRows.indexOf(r) + '"><b>' + esc(r.t) + '</b><small>' + esc(r.s) + '</small></button>').join('') +
    (rows.length ? '' : '<div class="note">لا توجد نتائج</div>');
  $('pb').querySelectorAll('.row').forEach(b => b.addEventListener('click', () => {
    const r = panelRows[+b.dataset.i];
    if (r.x) goTo(r.x, openCon);
    else if (r.w) { const a = document.createElement('a'); a.href = 'https://' + r.w.replace(/^https?:\/\//, ''); a.target = '_blank'; a.rel = 'noopener'; a.click(); }
  }));
}
$('pq').addEventListener('input', () => renderPanel(''));
$('pc').addEventListener('click', () => { $('panel').classList.remove('on'); document.querySelectorAll('.rail button').forEach(x => x.setAttribute('aria-expanded', false)); });

// ---------- detail sheet ----------
function sheet(tag, color, title, body) {
  $('sh').innerHTML = '<button class="x" type="button" id="sc" aria-label="إغلاق">×</button><span class="tag" style="background:' + color + ';color:#fff">' + esc(tag) + '</span><h2>' + esc(title) + '</h2>';
  $('sh').style.background = 'linear-gradient(135deg,var(--navy),' + color + ')';
  $('sbd').innerHTML = body;
  $('sc').addEventListener('click', closeSheet);
  $('sheet').classList.add('on');
  if (innerWidth <= 820) $('panel').classList.remove('on');
}
function closeSheet() { $('sheet').classList.remove('on'); }
function daysTo(d) { return Math.ceil((new Date(d + 'T00:00:00') - new Date()) / 864e5); }
function openCon(x) {
  const s = STATUS[x.status], left = daysTo(x.end), start = daysTo(x.start);
  const span = Math.max(1, (new Date(x.end) - new Date(x.start)) / 864e5);
  const pct = x.status === 'open' ? Math.min(100, Math.max(4, 100 - left / span * 100)) : x.status === 'soon' ? 0 : 100;
  const when = x.status === 'open' ? 'باقي ' + fmt(Math.max(0, left)) + ' يوماً على نهاية الاكتتاب' : x.status === 'soon' ? 'يبدأ الاكتتاب بعد ' + fmt(Math.max(0, start)) + ' يوماً' : 'انتهى الاكتتاب';
  sheet(s.t, s.hex, x.name,
    '<div class="kv">' +
    '<div class="w"><small>الموقع</small><b>' + esc(x.city + '، حي ' + x.district + (x.street ? '، ' + x.street : '')) + '</b>' + (x.approx ? '<small>الدبوس على الخريطة في وسط الحي تقريباً</small>' : '') + '</div>' +
    '<div><small>رأس مال المساهمة</small><b>' + fmt(x.capital) + ' ريال</b></div>' +
    '<div><small>قيمة الطرح</small><b>' + fmt(x.offerVal || x.capital) + ' ريال</b></div>' +
    '<div class="w"><small>نوع المشروع</small><b>' + esc(x.use) + (x.units ? ' · ' + esc(x.units) : '') + '</b></div>' +
    (x.land ? '<div><small>مساحة الأرض</small><b>' + fmt(x.land) + ' م²</b></div>' : '') +
    '<div><small>مدة المساهمة</small><b>' + fmt(x.months) + ' شهراً</b></div>' +
    '<div><small>سعر الشهادة</small><b>' + fmt(x.unit) + ' ريال</b></div>' +
    '<div><small>العائد المستهدف (حسب النشرة)</small><b><span dir="ltr">' + esc(x.ret) + '</span></b></div>' +
    '<div class="w"><small>فترة الاكتتاب</small><b>' + dt(x.start) + ' إلى ' + dt(x.end) + '</b><div class="bar"><i style="width:' + pct + '%"></i></div><small>' + when + '</small></div>' +
    '<div class="w"><small>المطور</small><b>' + esc(x.dev) + '</b></div>' +
    '<div class="w"><small>مدير الطرح</small><b>' + esc(x.fin) + '</b></div>' +
    '<div><small>رقم ترخيص المساهمة</small><b dir="ltr">' + esc(x.lic) + '</b></div>' +
    '<div><small>نوع الطرح</small><b>' + esc(x.offer) + '</b></div>' +
    '</div>' +
    (x.status === 'open' && x.url ? '<a class="big" id="sub" href="' + esc(x.url) + '" target="_blank" rel="noopener">اكتتب الآن عبر مدير الطرح</a>'
      : x.status === 'soon' ? '<button type="button" class="big alt" id="notify">نبّهني عند بدء الطرح</button>' : '') +
    (x.pdf ? '<a class="big alt" href="' + esc(x.pdf) + '" target="_blank" rel="noopener">نشرة الإصدار</a>' : '') +
    '<p class="fine">كيو دبليو للمساهمات منصة معلومات وإعلان. الاكتتاب ودفع المبالغ يتمان لدى مدير الطرح المرخص من هيئة السوق المالية مباشرة، والمنصة لا تستلم أي مبلغ. العائد المستهدف ليس مضموناً، واقرأ نشرة الإصدار قبل الاكتتاب.</p>');
  const nt = $('notify');
  if (nt) nt.addEventListener('click', () => wa('أرغب بالتنبيه عند بدء طرح: ' + x.name));
}
function openReq(x) {
  sheet('طلب مطور', '#e2574c', 'مطور يبحث عن أرض في ' + x.city,
    '<div class="kv">' +
    '<div class="w"><small>المنطقة المطلوبة</small><b>' + esc(x.city + '، ' + x.district) + '</b></div>' +
    '<div><small>الاستخدام</small><b>' + esc(x.use) + '</b></div>' +
    '<div><small>المساحة</small><b>' + esc(x.area) + '</b></div>' +
    '<div class="w"><small>نوع الشراكة</small><b>' + esc(x.deal) + '</b></div>' +
    '</div><button type="button" class="big" id="have">عندي أرض داخل هذا النطاق</button>' +
    '<p class="fine">اسم المطور لا يظهر للعموم. ترسل كيو دبليو عرضك له بعد التحقق من الصك.</p>');
  $('have').addEventListener('click', () => openForm('off', x.lat, x.lng, x.district));
}
function openOff(x) {
  sheet('عرض مالك', '#7b5cd6', 'أرض ' + x.use + ' في ' + x.city,
    '<div class="kv">' +
    '<div class="w"><small>الموقع</small><b>' + esc(x.city + '، ' + x.district) + '</b></div>' +
    '<div><small>المساحة</small><b>' + fmt(x.area) + ' م²</b></div>' +
    '<div><small>الاستخدام</small><b>' + esc(x.use) + '</b></div>' +
    '<div class="w"><small>المطلوب</small><b>' + esc(x.deal) + '</b></div>' +
    '<div class="w"><small>الصك</small><b>' + (x.deed ? 'تم التحقق من الصك' : 'بانتظار التحقق') + '</b></div>' +
    '</div><button type="button" class="big" id="int">أنا مطور ومهتم بهذه الأرض</button>' +
    '<p class="fine">اسم المالك ورقم الصك لا يظهران للعموم. يتواصل فريق كيو دبليو مع الطرفين.</p>');
  $('int').addEventListener('click', () => wa('أنا مطور مهتم بعرض الأرض: ' + x.city + '، ' + x.district + '، ' + fmt(x.area) + ' م² (' + x.id + ')'));
}

// ---------- forms ----------
const FORMS = {
  req: {t: 'اطلب أرضاً لمساهمة', p: 'للمطورين المؤهلين: حدد المنطقة اللي تبحث فيها، ونوصلك بالملاك.', f: [
    ['اسم المطور', 'text', 'n'], ['رقم شهادة التأهيل', 'text', 'q'], ['المدينة والحي', 'text', 'loc'],
    ['الاستخدام', ['سكني', 'تجاري', 'فندقي', 'مكتبي', 'سياحي', 'مختلط'], 'u'], ['المساحة المطلوبة (م²)', 'text', 'a'],
    ['نوع الشراكة', ['شراء', 'حصة عينية للمالك', 'الاثنين'], 'd'], ['جوال التواصل', 'tel', 'm']]},
  off: {t: 'اعرض أرضك للمساهمة', p: 'للملاك: الجهات والأفراد والأوقاف والجمعيات. بياناتك لا تظهر للعموم.', f: [
    ['الاسم', 'text', 'n'], ['المدينة والحي', 'text', 'loc'], ['المساحة (م²)', 'text', 'a'],
    ['الاستخدام', ['سكني', 'تجاري', 'زراعي', 'صناعي', 'خام', 'أخرى'], 'u'],
    ['المطلوب', ['بيع', 'حصة عينية في المساهمة', 'منفتح على الخيارين'], 'd'], ['جوال التواصل', 'tel', 'm']]},
  ad: {t: 'أعلن عن مساهمتك', p: 'للمساهمات المرخصة فقط: يظهر إعلانك على الخريطة بعد التحقق من رقم الترخيص.', f: [
    ['اسم المساهمة', 'text', 'n'], ['المطور', 'text', 'dv'], ['رقم رخصة الهيئة العامة للعقار', 'text', 'l'],
    ['مدير الطرح', 'text', 'fi'], ['المدينة والحي', 'text', 'loc'], ['رأس المال (ريال)', 'text', 'c'], ['جوال التواصل', 'tel', 'm']]}
};
let pick = null, pickMode = false;
function openForm(k, lat, lng, place) {
  const F = FORMS[k];
  pick = lat ? {lat, lng} : pick;
  $('form').innerHTML = '<h2>' + F.t + '</h2><p>' + F.p + '</p>' + F.f.map(([l, t, id]) =>
    '<label for="f-' + id + '">' + l + '</label>' + (Array.isArray(t)
      ? '<select id="f-' + id + '">' + t.map(o => '<option>' + o + '</option>').join('') + '</select>'
      : '<input id="f-' + id + '" type="' + t + '"' + (t === 'tel' ? ' inputmode="tel" dir="ltr"' : '') + '>')).join('') +
    '<button type="button" class="chip" id="fpick" style="margin-top:12px">حدد الموقع على الخريطة</button><div class="pick" id="fpk">' +
    (pick ? 'تم تحديد الموقع: ' + pick.lat.toFixed(5) + '، ' + pick.lng.toFixed(5) : '') + '</div>' +
    '<div class="acts"><button type="submit" class="ok">إرسال عبر واتساب</button><button type="button" class="no" id="fno">إلغاء</button></div>';
  $('form').dataset.k = k;
  if (place && $('f-loc')) $('f-loc').value = place;
  $('modal').classList.add('on');
  $('fno').addEventListener('click', () => $('modal').classList.remove('on'));
  $('fpick').addEventListener('click', () => {
    pickMode = true; $('modal').classList.remove('on');
    hint('اضغط على الخريطة لتحديد الموقع');
  });
}
window.qwForm = (k, lat, lng, place) => { map.closePopup(); openForm(k, lat, lng, place); };
$('form').addEventListener('submit', e => {
  e.preventDefault();
  const k = $('form').dataset.k, F = FORMS[k];
  const lines = [F.t + ' (كيو دبليو للمساهمات)'].concat(F.f.map(([l, , id]) => l + ': ' + ($('f-' + id).value || '-')));
  if (pick) lines.push('الموقع: https://maps.google.com/?q=' + pick.lat.toFixed(6) + ',' + pick.lng.toFixed(6));
  wa(lines.join('\n'));
  $('modal').classList.remove('on'); pick = null;
});
$('btnReq').addEventListener('click', () => openForm('req'));
$('btnOff').addEventListener('click', () => openForm('off'));
$('btnAd').addEventListener('click', () => openForm('ad'));
function wa(text) {
  const a = document.createElement('a');
  a.href = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(text); a.target = '_blank'; a.rel = 'noopener'; a.click();
}
map.on('click', e => {
  if (!pickMode) return;
  pickMode = false; hint('');
  openForm($('form').dataset.k, e.latlng.lat, e.latlng.lng);
});

// ---------- search ----------
$('q').addEventListener('input', () => {
  const q = $('q').value.trim(), box = $('sres');
  if (q.length < 2 || !regions) { box.style.display = 'none'; return; }
  const out = [];
  regions.features.forEach(f => { if (f.properties.ar.includes(q)) out.push({w: 1e6, t: f.properties.ar, s: 'منطقة', go: () => map.flyToBounds(L.geoJSON(f).getBounds(), {padding: [40, 40]})}); });
  cities.filter(c => c[2].includes(q)).forEach(c => out.push({w: c[6] * 2 + (c[2] === q ? 50 : 0), t: c[2], s: 'مدينة · ' + regName(c[1]), go: () => map.flyTo([c[5], c[4]], c[6] > 30 ? 11 : 13, {duration: 1.6})}));
  (dindex || []).filter(d => d[1].includes(q)).forEach(d => {
    const ct = cities.find(c => c[0] === d[2]);
    out.push({w: (ct ? ct[6] : 0) + (d[1] === 'حي ' + q ? 40 : 0), t: d[1], s: (ct ? ct[2] : '') + ' · ' + regName(d[3]), go: () => map.flyTo([d[5], d[4]], 15, {duration: 1.6})});
  });
  const has = (...v) => v.some(t => t && String(t).includes(q));
  if (listings) {
    listings.contributions.forEach(x => { if (has(x.name, x.city, x.district, x.dev, x.use)) out.push({w: 2e6, t: x.name, s: 'مساهمة · ' + x.city + ' · ' + STATUS[x.status].t, go: () => goTo(x, openCon)}); });
    listings.offers.forEach(x => { if (has(x.city, x.district, x.use, 'عرض', 'أرض')) out.push({w: 2e6 - 1, t: 'عرض أرض: ' + x.city + '، ' + x.district, s: 'عرض مالك · ' + fmt(x.area) + ' م²', go: () => goTo(x, openOff)}); });
    listings.requests.forEach(x => { if (has(x.city, x.district, x.use, 'طلب')) out.push({w: 2e6 - 2, t: 'طلب أرض: ' + x.city + '، ' + x.district, s: 'طلب مطور · ' + x.use, go: () => goTo(x, openReq)}); });
  }
  if (parties) for (const k in PARTY) parties[k].forEach(p => {
    if (has(p.n)) out.push({w: 1.5e6, t: p.n, s: PARTY[k].t + (p.c ? ' · ' + p.c : ''), go: () => { openParty(k, document.querySelector('.rail button[data-p="' + k + '"]')); $('pq').value = p.n; renderPanel(''); }});
  });
  if ('مساهمة مساهمات'.includes(q)) out.push({w: 3e6, t: 'كل المساهمات', s: 'قائمة', go: openConList});
  out.sort((a, b) => b.w - a.w);
  box.innerHTML = out.slice(0, 25).map((o, i) => '<button type="button" data-i="' + i + '"><span>' + esc(o.t) + '</span><small>' + esc(o.s) + '</small></button>').join('') ||
    '<button type="button" disabled><span>لا توجد نتائج</span></button>';
  box.style.display = 'block';
  box.querySelectorAll('button[data-i]').forEach(b => b.addEventListener('click', () => { out[+b.dataset.i].go(); box.style.display = 'none'; $('q').blur(); }));
});
document.addEventListener('click', e => { if (!e.target.closest('.search')) $('sres').style.display = 'none'; });
function regName(id) { const f = regions.features.find(f => f.properties.id === id); return f ? f.properties.ar : ''; }

// ---------- breadcrumb ----------
function updateCrumb(dist) {
  if (!regions) return;
  const c = map.getCenter(), z = map.getZoom(), r = z >= 6 ? regionOf(c.lat, c.lng) : null;
  const parts = ['<a href="#" data-z="ksa">المملكة</a>'];
  if (r) {
    parts.push('<a href="#" data-z="r' + r.id + '">' + esc(r.ar) + '</a>');
    if (!(dist && dist.ar) && z >= 12) {
      const g = loadedRegions[r.id];
      if (g instanceof L.GeoJSON) g.eachLayer(ly => { if (!dist && inGeom(c.lng, c.lat, ly.feature.geometry)) dist = ly.feature.properties; });
    }
    let city = dist ? cities.find(ct => ct[0] === dist.city) : null;
    if (!city && z >= 9) {
      let bd = 1e9;
      cities.forEach(ct => { if (ct[1] !== r.id || ct[6] === 0) return; const d = (ct[5] - c.lat) ** 2 + (ct[4] - c.lng) ** 2; if (d < bd) { bd = d; city = ct; } });
      if (bd > .09) city = null;
    }
    if (city) parts.push('<a href="#" data-z="c' + city[0] + '">' + esc(city[2]) + '</a>');
    if (dist) parts.push('<span>' + esc(dist.ar) + '</span>');
  }
  $('crumb').innerHTML = parts.join('<em>›</em>');
}
$('crumb').addEventListener('click', e => {
  const a = e.target.closest('a'); if (!a) return; e.preventDefault();
  const z = a.dataset.z;
  if (z === 'ksa') map.flyToBounds([[16.4, 34.6], [32.1, 55.6]]);
  else if (z[0] === 'r') map.flyToBounds(L.geoJSON(regions.features.find(f => f.properties.id === +z.slice(1))).getBounds(), {padding: [40, 40]});
  else if (z[0] === 'c') { const ct = cities.find(c => c[0] === +z.slice(1)); map.flyTo([ct[5], ct[4]], 12); }
});

// ---------- refresh ----------
function hint(t) { const h = $('zh'); h.textContent = t; h.style.display = t ? 'block' : 'none'; }
function zoomHint() {
  if (pickMode) return;
  const z = map.getZoom();
  hint(z >= 16 ? 'حدود القطع وأرقامها الرسمية تُضاف بعد الربط مع البوابة المكانية الوطنية. صورة القمر الصناعي تُظهر القطع الآن.' :
    z >= 11 && z < 13 ? 'قرّب أكثر لتظهر أسماء الأحياء' : '');
  if (z >= 16 && baseNow === 'map') setBase('sat');
}
function styleAll() {
  if (regGeo) regGeo.setStyle(regStyle);
  for (const k in loadedRegions) if (loadedRegions[k] instanceof L.GeoJSON) loadedRegions[k].setStyle(distStyle);
}
function refresh() {
  if (!regions) return;
  const z = map.getZoom();
  if (z <= 7) regionLabels.addTo(map); else map.removeLayer(regionLabels);
  styleAll(); drawCities(); drawListings(); zoomHint();
  ensureRegions().then(() => { drawDistricts(); updateCrumb(); });
  updateCrumb();
}
let t;
map.on('moveend zoomend', () => { clearTimeout(t); t = setTimeout(refresh, 120); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') { closeSheet(); $('panel').classList.remove('on'); $('modal').classList.remove('on'); pickMode = false; hint(''); } });
}
