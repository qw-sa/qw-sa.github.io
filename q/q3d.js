// نموذج ثلاثي الأبعاد تقريبي للحد الأقصى للبناء المسموح على الأرض
import * as THREE from './three.module.min.js';
import { OrbitControls } from './OrbitControls.js';

const box = document.getElementById('v3box');
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
box.appendChild(renderer.domElement);
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xeef3f9);
const cam = new THREE.PerspectiveCamera(40, 1, 0.5, 2000);
const ctl = new OrbitControls(cam, renderer.domElement);
ctl.enableDamping = true; ctl.maxPolarAngle = Math.PI * 0.49; ctl.autoRotate = true; ctl.autoRotateSpeed = 0.8;
ctl.addEventListener('start', () => { ctl.autoRotate = false; });
scene.add(new THREE.HemisphereLight(0xffffff, 0xb9c4d0, 1.6));
const sun = new THREE.DirectionalLight(0xffffff, 1.6);
sun.position.set(-40, 80, -30); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024);
Object.assign(sun.shadow.camera, { left: -80, right: 80, top: 80, bottom: -80 });
scene.add(sun);
let grp = new THREE.Group(); scene.add(grp);
const FH = 3.5; // ارتفاع الدور التقريبي
const PAL = { najdi: [0xd9b98c, 0xe6cba3, 0xf0dcc0], nnajdi: [0xcdb08a, 0xdcc3a0, 0xeadac0], hejazi: [0xf4f1ea, 0xe9e3d6, 0xfffdf8], madinah: [0xeee6d6, 0xe2d7c2, 0xf8f3ea], mecca: [0xeee6d6, 0xe2d7c2, 0xf8f3ea] };
const DEF = [0xe9e2d4, 0xdcd3c1, 0xf6f2ea];

function mat(c, o) { return new THREE.MeshStandardMaterial({ color: c, roughness: 0.9, transparent: o != null, opacity: o == null ? 1 : o }); }
function slab(w, d, h, y, x, z, c, o) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(c, o));
  m.position.set(x, y + h / 2, z); m.castShadow = o == null; m.receiveShadow = true; grp.add(m);
  const e = new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry), new THREE.LineBasicMaterial({ color: 0x5b6573 }));
  e.position.copy(m.position); grp.add(e); return m;
}
function rectLine(x0, z0, x1, z1, c, dashed) {
  const g = new THREE.BufferGeometry().setFromPoints([[x0, z0], [x1, z0], [x1, z1], [x0, z1], [x0, z0]].map(p => new THREE.Vector3(p[0], 0.06, p[1])));
  const m = dashed ? new THREE.LineDashedMaterial({ color: c, dashSize: 0.8, gapSize: 0.5 }) : new THREE.LineBasicMaterial({ color: c });
  const l = new THREE.Line(g, m); if (dashed) l.computeLineDistances(); grp.add(l);
}
function plane(w, d, x, z, c, y) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat(c)); m.rotation.x = -Math.PI / 2; m.position.set(x, y || 0, z); m.receiveShadow = true; grp.add(m);
}
function fit(fw, fd, area) { const k = Math.min(1, Math.sqrt(area / Math.max(1e-6, fw * fd))); return [fw * k, fd * k]; }

let last = '';
window.ardi3d = function (p) {
  const key = JSON.stringify(p); if (key === last) return; last = key;
  scene.remove(grp); grp.traverse(o => { o.geometry && o.geometry.dispose(); }); grp = new THREE.Group(); scene.add(grp);
  const { W, D, sw, cor, sw2, sf, sr, g, u, an, levels, style } = p;
  if (!(W > 0 && D > 0)) return;
  const col = PAL[style] || DEF;
  // الأرض: x من 0 إلى W (الواجهة)، z من 0 (الشارع) إلى D
  plane(W + sw * 2 + 40, D + sw + 40, W / 2, D / 2 - sw / 2, 0xdfe6dc, -0.05);
  plane(W + (cor ? sw2 : 0) + 30, sw, W / 2 + (cor ? sw2 / 2 : 0), -sw / 2, 0x6f7782, 0.0);
  if (cor) plane(sw2, D + sw + 30, W + sw2 / 2, D / 2 - sw / 2 + 15, 0x6f7782, 0.001);
  plane(W, D, W / 2, D / 2, 0xf7f4ec, 0.02);
  rectLine(0, 0, W, D, 0x1f3a5f, false);
  const ex0 = 2, ex1 = W - sr, ez0 = sf, ez1 = D - 2;
  if (ex1 > ex0 && ez1 > ez0) {
    rectLine(ex0, ez0, ex1, ez1, 0xc0392b, true);
    const ew = ex1 - ex0, ed = ez1 - ez0, cx = (ex0 + ex1) / 2, cz = (ez0 + ez1) / 2;
    let y = 0;
    const [gw, gd] = fit(ew, ed, g);
    slab(gw, gd, FH, y, cx, cz, col[0]); y += FH;
    const [uw, ud] = fit(ew, ed, u);
    for (let i = 1; i < levels; i++) { slab(uw, ud, FH, y, cx, cz, col[1]); y += FH; }
    if (an > 0) { const [aw, ad] = fit(uw, ud, an); slab(aw, ad, FH, y, cx, cz + (ud - ad) / 2, col[2]); y += FH; }
    // الحد الأقصى للارتفاع للفلل ١٤م: سطح شفاف للمقارنة
    if (p.maxH) slab(ew, ed, 0.05, p.maxH, cx, cz, 0xc0392b, 0.18);
  }
  const R = Math.max(W, D) * 1.6 + 10;
  ctl.target.set(W / 2, 4, D / 2); cam.position.set(W / 2 - R * 0.75, R * 0.7, -R * 0.65); ctl.update();
  document.getElementById('v3').hidden = false; resize();
};
document.getElementById('v3top').addEventListener('click', () => {
  ctl.autoRotate = false; const t = ctl.target; const R = cam.position.distanceTo(t);
  cam.position.set(t.x, R, t.z + 0.01); ctl.update();
});
document.getElementById('v3spin').addEventListener('click', () => { ctl.autoRotate = !ctl.autoRotate; });
function resize() { const w = box.clientWidth, h = Math.round(Math.min(460, Math.max(280, w * 0.75))); renderer.setSize(w, h); cam.aspect = w / h; cam.updateProjectionMatrix(); }
window.addEventListener('resize', resize);
renderer.setAnimationLoop(() => { ctl.update(); renderer.render(scene, cam); });
if (window.__ardiPending) window.ardi3d(window.__ardiPending);
