/* =========================================================================
   Mechanism: the heart of a water flea (Daphnia), as a cutaway schematic.
   Driver variable theta = beat degrees. One cycle = 360 = one heartbeat.
   phi 0 = heart at its smallest, start of filling (diastole).
   phi SYS = start of the squeeze (systole); 360 = smallest again.
   Anterior (towards the head) is +X. The heart sits on the back, above the gut.
   Geometry is simplified. Checked against sources (Dec 2026): sac-shaped heart with one
   pair of valved lateral ostia; blood leaves through the anterior opening ("aorta") to the
   head; no vessels; contraction runs as a wave from the back to the front; ~320-330 bpm at
   21 C falling to ~50 bpm at 3 C (Elliott & Pinnington 2007); the curve between those two
   points is assumed exponential. Filling ~60% of a beat is rounded, not measured.
   ========================================================================= */
import { HUES, clamp01, smooth } from '../kit.js';

// ---------- geometry (scene units) ----------
const RX = 1.0, RY = 0.74, RZ = 0.7;          // heart half-lengths at full volume
const PR = [1.7, 1.22, 1.38];                  // pericardial space half-lengths
const OST_X = -0.12;                           // ostia sit a little behind the middle
const SYS = 220;                               // squeeze starts here (filling ~60% of a beat, rounded)

// ---------- kinematics: everything from one angle ----------
function vol(phi) {                            // 0 = smallest, 1 = full
  if (phi < SYS) { const t = phi / SYS; return 1 - (1 - t) * (1 - t); }      // fills fast, then slows
  const t = (phi - SYS) / (360 - SYS); return 1 - t * t * (3 - 2 * t);          // squeezes smoothly
}
const sx = (v) => 0.9 + 0.1 * v;               // the heart shortens a little ...
const syz = (v) => 0.72 + 0.28 * v;            // ... and narrows a lot
const ostOpen = (phi) => (phi < SYS ? smooth(0, 26, phi) * (1 - smooth(SYS - 26, SYS, phi)) : 0);
const outFlow = (phi) => (phi >= SYS ? smooth(SYS, SYS + 12, phi) * (1 - smooth(346, 360, phi)) : 0);
const tempC = (x) => 3 + 18 * x;               // slider 0..1 -> 3..21 C
const bpm = (x) => 50 * 6.5 ** ((tempC(x) - 3) / 18);   // 50 bpm at 3 C, 325 at 21 C
const tempLabel = (x) => `${Math.round(tempC(x))} °C`;
const LAG = 80;                                // the squeeze reaches the front this many degrees after the back
const mod360 = (a) => ((a % 360) + 360) % 360;
const volAt = (phi, u) => vol(mod360(phi + LAG * (0.5 - u)));   // u: 0 = back, 1 = front
const pctFull = (phi) => Math.round(45 + 55 * vol(phi));

const C = { fill: HUES.blue, pump: HUES.red };
const CLEAN = typeof location !== 'undefined' && new URLSearchParams(location.search).has('clean');   // episode render: fewer labels
const PORTRAIT = typeof window !== 'undefined' && window.innerHeight > window.innerWidth * 1.4;   // reels: frame tighter

export default {
  id: 'heart',
  meta: {
    pageTitle: 'How a Daphnia Heart Beats',
    fig: 'Fig. 03',
    caption: 'Daphnia · heart · ostia · open circulation',
    title: 'How a <em>water flea</em> heart beats',
    lede: 'A tiny sac on the animal\'s back, shown here as a cutaway. It fills through two side valves and squeezes blood forward to the head, about five times a second at room temperature.',
    titleBlock: { title: 'Daphnia heart', dwg: 'DPH-HT-003' },
    alt: 'Interactive 3D cutaway schematic of the heart of a water flea, Daphnia',
    layout: 'figure',
  },
  cycle: 360,
  start: 40,
  phases: [
    { name: 'Relax and fill', nick: 'fill', list: 'Fill', short: 'FILL', key: 'Filling', color: C.fill,
      text: 'The heart muscle relaxes. Elastic strands that hang the heart in the body pull it open again, and the slit-shaped valves on each side, the ostia, swing inwards. Blood (haemolymph) from the space around the heart pours in.' },
    { name: 'Squeeze', nick: 'pump', list: 'Squeeze', short: 'SQUEEZE', key: 'Pushed to the head', color: C.pump,
      text: 'A wave of contraction runs along the wall from the back to the front. The rising pressure presses the ostium lips shut, so nothing leaks out of the sides, and the blood is driven out of the front opening towards the head. There are no blood vessels: it washes freely through the body and drifts back to the heart.' },
  ],
  bounds: () => [0, SYS],
  instances: { count: 1, label: 'Heart', short: 'Heart', offset: [0] },
  driver: {
    inputLabel: 'Water temperature',
    inputHint: 'Daphnia cannot heat itself, so its heart follows the water: about 325 beats a minute at 21 °C, about 50 at 3 °C.',
    input: 1,
    start: 325,
    target: bpm,
    inputFormat: tempLabel,
    inertia: 0.6,                              // the rate follows gradually, not at once
    degPerSec: (r) => (r / 60) * 360,
  },
  speeds: [24, 8, 1],
  speed: 8,
  gauge: { max: 400, minor: 10, major: 50, label: 'HEART · BPM', unit: 'bpm',
    value: (s) => s.rate, readout: (v) => Math.round(v) },
  plot: { label: 'Heart volume through one beat', x: (phi) => phi / 360, y: (phi) => pctFull(phi),
    yUnit: '%', xTicks: ['0°', 'one beat', '360°'], yMin: 100 },
  chart: { label: 'Beat chart', note: 'Blue: the heart fills through its side valves. Red: a squeeze runs from back to front and drives blood to the head.', markers: [] },
  layers: [
    { key: 'peri', label: 'Blood space', on: true },
    { key: 'flow', label: 'Blood flow', on: true },
    { key: 'body', label: 'Body', on: true },
  ],
  view: { target: [0.15, -0.1, 0], dir: [1.6, 1.9, 5.2], radius: 2.55, radiusFigure: CLEAN ? 1.8 : PORTRAIT ? 1.95 : 2.3, radiusCompact: 3.2,
    minDist: 4, maxDist: 30, box: [[-2.4, -1.9, -1.4], [2.9, 1.6, 1.4]] },
  compactCallouts: [1, 2, 3, 4],

  build(kit, { state }) {
    const { THREE, part, toon, M, lineMat, ghostLine, ghostFill, stream, scene } = kit;
    const root = new THREE.Group();
    scene.add(root);
    const C_FILL = new THREE.Color(C.fill), C_PUMP = new THREE.Color(C.pump);
    const tissue = toon('#e9e1e4', { transparent: true, opacity: 0.34, depthWrite: false, polygonOffset: false });
    const bloodMat = toon(C.fill, { transparent: true, opacity: 0.3, depthWrite: false, polygonOffset: false });
    const softLine = new THREE.LineBasicMaterial({ color: kit.INK, transparent: true, opacity: 0.35 });

    // an ellipse as a line loop: plane 'yz', 'xy' or 'xz'
    function ellipse(a, b, plane, mat, c = 0, seg = 64) {
      const pts = [];
      for (let k = 0; k < seg; k++) {
        const t = (k / seg) * Math.PI * 2, u = Math.cos(t) * a, w = Math.sin(t) * b;
        pts.push(plane === 'yz' ? new THREE.Vector3(c, u, w) : plane === 'xy' ? new THREE.Vector3(u, w, c) : new THREE.Vector3(u, c, w));
      }
      const l = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts), mat);
      if (mat.isLineDashedMaterial) l.computeLineDistances();
      return l;
    }

    /* ---------- heart: translucent wall, muscle bands, blood inside ----------
       The wall is deformed every frame: each slice along X takes the volume of its own
       moment in the beat (volAt), so the squeeze travels from the back to the front. */
    const heart = new THREE.Group();
    root.add(heart);
    const sphere = new THREE.SphereGeometry(1, 48, 32);           // shared, undeformed (blood space)
    const unit = sphere.attributes.position.array.slice();       // unit-sphere vertex positions
    const wallGeo = sphere.clone(), bloodGeo = sphere.clone();
    const wall = new THREE.Mesh(wallGeo, tissue);
    heart.add(wall);
    const blood = new THREE.Mesh(bloodGeo, bloodMat);
    blood.renderOrder = 1;
    heart.add(blood);
    const sideProfile = ellipse(1, 1, 'xy', lineMat);              // side profile, deformed per frame
    const topProfile = ellipse(1, 1, 'xz', softLine);              // top profile
    heart.add(sideProfile, topProfile);
    const profUnit = [sideProfile, topProfile].map((l) => l.geometry.attributes.position.array.slice());
    const bands = [-0.72, -0.4, 0.05, 0.42, 0.72].map((f) => {    // muscle bands around the wall
      const k = Math.sqrt(1 - f * f);
      const ring = ellipse(RY * k, RZ * k, 'yz', f === 0.05 ? lineMat : softLine, 0);
      heart.add(ring);
      return { ring, f };
    });
    // a point on the wall: unit-sphere direction (x, y, z), scaled by this slice's volume
    const radial = (x, phi) => syz(volAt(phi, (x + 1) / 2));
    function deform(src, dst, phi, kx, kyz) {
      const g = sx(vol(phi));
      for (let i = 0; i < src.length; i += 3) {
        const x = src[i], r = radial(x, phi);
        dst[i] = x * RX * g * kx; dst[i + 1] = src[i + 1] * RY * r * kyz; dst[i + 2] = src[i + 2] * RZ * r * kyz;
      }
    }

    /* ---------- outflow opening at the front ---------- */
    const outGeo = new THREE.CylinderGeometry(0.17, 0.24, 0.5, 32, 1, true).rotateZ(-Math.PI / 2);   // wide end at the heart
    const outlet = new THREE.Group();
    root.add(outlet);
    outlet.add(new THREE.Mesh(outGeo, tissue));
    outlet.add(ellipse(0.17, 0.17, 'yz', lineMat, 0.25, 40));
    outlet.add(ellipse(0.24, 0.24, 'yz', softLine, -0.25, 40));
    const outLine = new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(-0.25, 0.24, 0), new THREE.Vector3(0.25, 0.17, 0), new THREE.Vector3(-0.25, -0.24, 0), new THREE.Vector3(0.25, -0.17, 0)]), lineMat);
    outlet.add(outLine);

    /* ---------- ostia: a slit on each side with two lips that swing inwards ---------- */
    const LIP_H = 0.15;
    const lipUpGeo = new THREE.BoxGeometry(0.34, LIP_H, 0.035).translate(0, -LIP_H / 2, 0);
    const lipDnGeo = new THREE.BoxGeometry(0.34, LIP_H, 0.035).translate(0, LIP_H / 2, 0);
    const rimGeo = new THREE.TorusGeometry(0.2, 0.022, 8, 40).scale(1, 0.85, 1);
    const ostia = [1, -1].map((side) => {
      const g = new THREE.Group();
      g.rotation.y = side > 0 ? 0 : Math.PI;                    // local +Z points out of the heart
      const up = part(lipUpGeo, M.valve); up.position.y = LIP_H; g.add(up);
      const dn = part(lipDnGeo, M.valve); dn.position.y = -LIP_H; g.add(dn);
      g.add(part(rimGeo, M.rubber, { outline: false }));
      root.add(g);
      return { g, up, dn, side };
    });

    /* ---------- suspensory strands from the heart to the body wall ---------- */
    const strandGeo = new THREE.CylinderGeometry(0.018, 0.018, 1, 8).translate(0, 0.5, 0);
    const Y = new THREE.Vector3(0, 1, 0);
    const strandDirs = [[0.45, 0.85, 0.35], [-0.5, 0.8, -0.3], [0.35, -0.85, -0.4], [-0.45, -0.85, 0.3], [-0.85, 0.3, 0.45]]
      .map((d) => new THREE.Vector3(...d).normalize());
    const strands = strandDirs.map((d) => {
      const s = part(strandGeo, M.dark, { edges: false });
      root.add(s);
      const anchor = new THREE.Vector3(d.x * PR[0], d.y * PR[1], d.z * PR[2]).multiplyScalar(0.97);
      return { s, d, anchor };
    });
    const periGroup = new THREE.Group();
    root.add(periGroup);
    const periFill = new THREE.Mesh(sphere, ghostFill);
    periFill.scale.set(...PR);
    periGroup.add(periFill);
    periGroup.add(ellipse(PR[0], PR[1], 'xy', ghostLine));
    periGroup.add(ellipse(PR[0], PR[2], 'xz', ghostLine));
    periGroup.add(ellipse(PR[1], PR[2], 'yz', ghostLine, -0.3));
    strands.forEach(({ anchor }) => {                           // little anchor dots on the wall
      const dot = part(new THREE.SphereGeometry(0.035, 10, 8), M.dark, { edges: false });
      dot.position.copy(anchor);
      periGroup.add(dot);
    });

    /* ---------- body context: gut below, the back of the carapace above ---------- */
    const body = new THREE.Group();
    root.add(body);
    const gutCurve = new THREE.CatmullRomCurve3([[-2.6, -1.58, 0], [-1.3, -1.52, 0], [0, -1.48, 0], [1.2, -1.4, 0], [2.0, -1.18, 0], [2.55, -0.8, 0]]
      .map((p) => new THREE.Vector3(...p)));
    const gutMat = toon('#dde8d2');
    const gut = part(new THREE.TubeGeometry(gutCurve, 80, 0.16, 24, false), gutMat, { edges: false });
    body.add(gut);
    for (const t of [0, 1]) {                                   // round off both ends (an open tube shows a black hole)
      const cap = part(new THREE.SphereGeometry(0.16, 20, 14), gutMat, { edges: false });
      gutCurve.getPointAt(t, cap.position);
      body.add(cap);
    }
    const backCurve = new THREE.CatmullRomCurve3([[-2.4, 1.32, 0], [-1.2, 1.5, 0], [0, 1.58, 0], [1.3, 1.5, 0], [2.6, 1.15, 0]].map((p) => new THREE.Vector3(...p)));
    const back = new THREE.Line(new THREE.BufferGeometry().setFromPoints(backCurve.getPoints(60)), ghostLine);
    back.computeLineDistances();
    body.add(back);

    /* ---------- blood flow: in through the ostia, out of the front ---------- */
    const flow = new THREE.Group();
    root.add(flow);
    const inStreams = [1, -1].map((z) => stream([
      [-0.75, 0.45, 1.5 * z], [-0.45, 0.15, 1.15 * z], [OST_X, 0, 0.8 * z], [OST_X + 0.05, 0, 0.35 * z], [0.25, 0, 0.05 * z],
    ].map((p) => new THREE.Vector3(...p)), C.fill, { parent: flow, count: 26 }));
    const outStream = stream([[-0.3, 0, 0], [0.5, 0, 0], [1.1, 0.03, 0], [1.6, 0.15, 0], [2.25, 0.45, 0], [2.85, 0.85, 0]]
      .map((p) => new THREE.Vector3(...p)), C.pump, { parent: flow, count: 34 });
    let inAmt = 0, outAmt = 0;

    /* ---------- pose ---------- */
    let lastTheta = state.theta;
    const tmpC = new THREE.Color();
    const a = new THREE.Vector3(), b = new THREE.Vector3();
    function surface(d, phi, out) {                            // a point on the heart wall at this moment
      const r = radial(d.x, phi);
      return out.set(d.x * RX * sx(vol(phi)), d.y * RY * r, d.z * RZ * r);
    }
    function pose(theta, dt, s) {
      const dTheta = theta - lastTheta;
      lastTheta = theta;
      const step = Math.abs(dTheta) < 180 ? dTheta : 0;
      const phi = s.phi[0];
      const v = vol(phi);
      deform(unit, wallGeo.attributes.position.array, phi, 1, 1);
      deform(unit, bloodGeo.attributes.position.array, phi, 0.93, 0.9);
      for (const geo of [wallGeo, bloodGeo]) { geo.attributes.position.needsUpdate = true; geo.computeVertexNormals(); }
      [sideProfile, topProfile].forEach((l, j) => {
        deform(profUnit[j], l.geometry.attributes.position.array, phi, 1, 1);
        l.geometry.attributes.position.needsUpdate = true;
      });
      for (const { ring, f } of bands) {
        const r = radial(f, phi);
        ring.position.x = f * RX * sx(v);
        ring.scale.set(1, r, r);
      }
      outlet.position.x = RX * sx(v) + 0.2;
      // ostia ride on the wall and open while filling
      const o = ostOpen(phi);
      const zWall = RZ * radial(OST_X / RX, phi) * Math.sqrt(1 - (OST_X / RX) ** 2);
      for (const os of ostia) {
        os.g.position.set(OST_X * sx(v), 0, zWall * os.side);
        os.up.rotation.x = 1.05 * o;
        os.dn.rotation.x = -1.05 * o;
      }
      // strands stretch as the heart shrinks (that stored stretch pulls it open again)
      for (const st of strands) {
        surface(st.d, phi, a);
        b.copy(st.anchor).sub(a);
        st.s.position.copy(a);
        st.s.quaternion.setFromUnitVectors(Y, b.clone().normalize());
        st.s.scale.set(1, b.length(), 1);
      }
      // blood inside: phase colour
      const k = smooth(SYS - 4, SYS, phi) * (1 - smooth(357, 360, phi));   // switch quickly: blends read as a third phase
      bloodMat.color.copy(tmpC.copy(C_FILL).lerp(C_PUMP, k));
      bloodMat.opacity = 0.26 + 0.14 * k;
      // streams move with the beat, never with wall time
      inAmt += (o - inAmt) * Math.min(1, dt * 10);
      outAmt += (outFlow(phi) - outAmt) * Math.min(1, dt * 10);
      const fwd = Math.max(0, step);
      inStreams.forEach((st) => { st.advance(fwd * 0.004 * o); st.mat.opacity = inAmt * 0.95; });
      outStream.advance(fwd * 0.009 * outFlow(phi));
      outStream.mat.opacity = outAmt * 0.95;
    }

    return {
      root,
      pose,
      setLayer(key, on) {
        if (key === 'peri') { periGroup.visible = on; strands.forEach((st) => (st.s.visible = on)); }
        if (key === 'flow') flow.visible = on;
        if (key === 'body') body.visible = on;
      },
      callouts: [
        { n: 1, name: 'Heart wall (muscle)', at: (v) => surface(b.set(-0.55, 0.83, 0).normalize(), state.phi[0], v) },
        { n: 2, name: 'Ostium (inlet valve)', at: (v) => ostia[0].g.localToWorld(v.set(0, LIP_H * 0.6, 0.02)) },
        { n: 3, name: 'Front opening (aorta)', at: (v) => outlet.localToWorld(v.set(0.2, 0.18, 0)) },
        { n: 4, name: 'Suspensory strand', at: (v) => strands[0].s.localToWorld(v.set(0, 0.55, 0)) },
        { n: 5, name: 'Blood (haemolymph)', at: (v) => v.set(0.3, -0.3, 0.3) },
        { n: 6, name: 'Blood space (haemocoel)', at: (v) => v.set(-PR[0] * 0.92, -PR[1] * 0.38, 0) },
        { n: 7, name: 'Gut', at: (v) => gutCurve.getPointAt(0.3, v).add(b.set(0, 0, 0.16)) },
        { n: 8, name: 'Back (dorsal body wall)', at: (v) => backCurve.getPointAt(0.25, v) },
      ].filter((c) => !CLEAN || [1, 2, 3, 5].includes(c.n)).map((c, i) => (CLEAN ? { ...c, n: i + 1 } : c)),
      readouts: [
        { label: 'Heart rate', value: ({ s }) => `${Math.round(s.rate)} bpm` },
        { label: 'Heart volume', value: ({ phi }) => `${pctFull(phi)}% of full` },
        { label: 'Ostia', value: ({ phi }) => (ostOpen(phi) > 0.2 ? { text: 'open, blood in', cls: 'on' } : 'shut') },
        { label: 'Front opening', value: ({ phi }) => (outFlow(phi) > 0.2 ? { text: 'blood out', cls: 'hot' } : 'still') },
        { label: 'Water', value: ({ s }) => tempLabel(s.input) },
      ],
    };
  },
};
