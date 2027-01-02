'use strict';
/* One board lot is 1,000 shares, so the whole site is one cube of 1,000 blocks.
   Every step is an arrangement of the same blocks. Scrolling blends one arrangement into the next. */
const Cube = (() => {
  const N = 1000, W = 8;                       // per block: x y z, scale, turn x y z, colour index
  const INK = { bone: '#efe9dc', red: '#ff3b2f', green: '#00b57a', gold: '#ffb21a', blue: '#2f6bff', dim: '#59606e', dark: '#171b24' };
  const names = Object.keys(INK);
  const rand = (i, k = 0) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ease = (x) => x * x * x * (x * (x * 6 - 15) + 10);
  const make = (fn) => { const a = new Float32Array(N * W); for (let i = 0; i < N; i++) { const [x, y, z, s = 1, c = 'bone', rx = 0, ry = 0, rz = 0] = fn(i); a.set([x, y, z, s, rx, ry, rz, names.indexOf(c)], i * W); } return a; };
  const cell = (i) => [i % 10 - 4.5, 9 - Math.floor(i / 100) - 4.5, Math.floor(i / 10) % 10 - 4.5];   // top layer first

  const shapes = {
    cube: () => make((i) => [...cell(i)]),
    burst: () => make((i) => {
      const [x, y, z] = cell(i), d = Math.hypot(x, y, z) || 1, k = 1.25 + rand(i, 1) * 1.5 + d * .05;
      return [x * k + (rand(i, 2) - .5) * 4, y * k * 1.15 + (rand(i, 3) - .5) * 4, z * k + (rand(i, 4) - .5) * 4, .55 + rand(i, 5) * .5, i % 9 ? 'bone' : 'red', rand(i, 6) * 5, rand(i, 7) * 5, rand(i, 8) * 5];
    }),
    /* Two books, five prices each. Left wing bids, right wing asks. f=0: the best price of the top book is far away. */
    books: (flip) => {
      const bid = [[28, 13, 19, 7, 11], [20, 45, 50, 26, 63]], ask = [[4, 17, 11, 23, 9], [61, 90, 40, 72, 18]];
      const slots = []; [0, 1].forEach((b) => [bid, ask].forEach((side, s) => { const most = Math.max(...side[b]); side[b].forEach((v, l) => slots.push({ b, s, l, n: Math.max(2, Math.round(v / most * 9)) })); }));
      const list = []; for (const q of slots) for (let d = 0; d < 10; d++) for (let k = 0; k < q.n; k++) list.push({ ...q, d, k });
      return make((i) => {
        const q = list[i % list.length], extra = i >= list.length;
        if (extra) return [0, 0, -4, 0];
        const best = q.l === 0, row = q.b ? -1.5 - q.l * 1.6 : (flip ? 1.5 + q.l * 1.6 : 1.5 + (4 - q.l) * 1.6), lit = best && ((q.b === 0 && q.s === 1) || (q.b === 1 && q.s === 0));
        return [(q.s ? 1 : -1) * (1.1 + q.k * 1.02), row * 1.05, q.d * 1.02 - 4.6, 1, lit ? (q.s ? 'green' : 'red') : best ? 'bone' : 'dim'];
      });
    },
    /* Sweep: 650 offered, 350 kept. Then 10 sold and the rest comes back. */
    offer: () => make((i) => { const [x, y, z] = cell(i); return i < 650 ? [x, y + 3.2, z, 1, 'red'] : [x, y - 1.2, z, 1, 'bone']; }),
    ten: () => make((i) => { const [x, y, z] = cell(i); return i < 10 ? [x * 1.5, 9 + rand(i, 1) * 3, 4 + rand(i, 2) * 4, 1.15, 'green', rand(i, 3), rand(i, 4) * 3, rand(i, 5)] : [x, y, z]; }),
    /* Queue: a line winding away from the viewer. 725 ahead, mine at the near end. */
    queue: () => make((i) => {
      const k = Math.floor(i / 5), lane = i % 5 - 2, t = k / 200, a = t * Math.PI * 3.1, r = 4 + t * 17;
      return [Math.sin(a) * r + Math.cos(a) * lane * -.0 + Math.sin(a) * lane * 1.05, t * 0 - 2, -Math.cos(a) * r - Math.cos(a) * lane * 1.05, 1, i < 275 ? 'blue' : i < 390 ? 'gold' : 'bone', 0, -a, 0];
    }),
    pair: (done) => make((i) => {
      const second = i >= 500, j = i % 500, x = j % 10 - 4.5, z = Math.floor(j / 10) % 10 - 4.5, y = 4 - Math.floor(j / 100) - 2;
      if (!second) return done ? [x * 2.1 + (rand(i, 1) - .5) * 5, 7 + y * 1.3 + rand(i, 2) * 9, z * 2.1, .5, 'green', rand(i, 3) * 4, rand(i, 4) * 4, 0] : [x, y + 4.4, z, 1, i === 499 ? 'dim' : 'green'];
      return [x, y - (done ? 1 : 4.4), z, 1, done ? 'blue' : 'dim'];
    }),
    stop: () => make((i) => { const [x, y, z] = cell(i), shell = Math.max(Math.abs(x), Math.abs(y), Math.abs(z)) > 4; return [x, y, z, shell ? 1 : .9, i % 100 < 50 === (Math.floor(i / 100) % 2 === 0) ? 'gold' : 'dark']; }),
    /* Each share earns the gap. Lit blocks are kept, grey ones pay fees and tax. */
    gap: (kept) => make((i) => { const [x, y, z] = cell(i), pays = i >= 1000 - Math.min(1000, kept.cost); return pays ? [x, y - 2.2, z, 1, 'dim'] : [x, y + 2.2, z, 1, 'red']; }),
    split: (parts) => {
      const of = []; parts.forEach((q, g) => { for (let k = 0; k < q; k++) of.push([g, k, q]); });
      const n = parts.length, cols = Math.min(n, Math.ceil(Math.sqrt(n * .8))), rows = Math.ceil(n / cols), side = 5.4;
      return make((i) => { const [g, k, q] = of[i], w = Math.ceil(Math.cbrt(q)), c = g % cols, r = Math.floor(g / cols);
        return [(c - (cols - 1) / 2) * side + k % w - (w - 1) / 2, ((rows - 1) / 2 - r) * side + Math.floor(k / (w * w)) - (w - 1) / 2, Math.floor(k / w) % w - (w - 1) / 2, 1, g % 2 ? 'bone' : 'gold']; });
    },
    /* The record. Blocks are dealt to days in proportion to what each day made. */
    days: (deal, pick) => make((i) => { const d = deal.of[i]; return [(d.col - (deal.cols - 1) / 2) * 4 + d.k % 3 - 1, Math.floor(d.k / 9) + .5, (d.row - (deal.rows - 1) / 2) * 4 + Math.floor(d.k / 3) % 3 - 1, 1, d.day === pick ? 'gold' : d.v < 0 ? 'green' : 'bone']; }),
    /* Running total: one stair per day, as high as the total was that evening. */
    climb: (sums) => make((i) => { const n = sums.length, day = Math.min(n - 1, Math.floor(i * n / N)), k = i - Math.ceil(day * N / n), a = day / n * Math.PI * 3.4, r = 1.2 + k % 7 * 1.02, w = (Math.floor(k / 7) % 2 - .5) * 1.02, top = Math.max(...sums);
      return [Math.sin(a) * r + Math.cos(a) * w, sums[day] / top * 24 - 12 - Math.floor(k / 14) * 1.02, Math.cos(a) * r - Math.sin(a) * w, 1, day === n - 1 ? 'gold' : 'bone', 0, a, 0]; }),
    five: (pick) => make((i) => { const g = Math.floor(i / 200), k = i % 200, a = (g - 2) * 7.2; return [a + k % 5 - 2, Math.floor(k / 25) - 3.5 + (g === pick ? 2.5 : 0), Math.floor(k / 5) % 5 - 2, 1, g === pick ? 'gold' : 'dim']; }),
  };

  let gl, scene, cam, mesh, key, rim, ground, ok = false, colours, tmp;
  function start(canvas) {
    try { gl = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' }); } catch { return false; }
    gl.toneMapping = THREE.NeutralToneMapping; gl.toneMappingExposure = .92; gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFShadowMap;
    scene = new THREE.Scene(); cam = new THREE.PerspectiveCamera(30, 1, .1, 400);
    const pm = new THREE.PMREMGenerator(gl); scene.environment = pm.fromScene(new THREE.RoomEnvironment(), .04).texture; scene.environmentIntensity = .3;
    mesh = new THREE.InstancedMesh(new THREE.RoundedBoxGeometry(.96, .96, .96, 2, .11), new THREE.MeshPhysicalMaterial({ roughness: .34, metalness: 0, clearcoat: .55, clearcoatRoughness: .3 }), N);
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false;
    mesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(N * 3), 3); scene.add(mesh);
    key = new THREE.DirectionalLight('#fff2dd', 3.1); key.position.set(-16, 30, 14); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -.0006; key.shadow.normalBias = .05; key.shadow.radius = 5;
    Object.assign(key.shadow.camera, { left: -26, right: 26, top: 26, bottom: -26, near: 1, far: 90 }); key.shadow.autoUpdate = false; scene.add(key);
    rim = new THREE.DirectionalLight('#ffd9c2', .7); rim.position.set(20, 4, 6); scene.add(rim);
    ground = new THREE.Mesh(new THREE.PlaneGeometry(300, 300), new THREE.ShadowMaterial({ opacity: .38 })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
    colours = names.map((n) => new THREE.Color(INK[n])); tmp = { m: new THREE.Matrix4(), q: new THREE.Quaternion(), e: new THREE.Euler(), p: new THREE.Vector3(), s: new THREE.Vector3() };
    return ok = true;
  }
  const late = Float32Array.from({ length: N }, (_, i) => rand(i, 9) * .28 + i / N * .22);
  let was = '';
  /* a, b: arrangements. f: how far between them. loose: extra lift and spin on the way. */
  function pose(a, b, f, loose, id) {
    if (id === was) return; was = id;
    const { m, q, e, p, s } = tmp, out = mesh.instanceColor.array;
    for (let i = 0; i < N; i++) {
      const o = i * W, k = f <= 0 ? 0 : f >= 1 ? 1 : ease(clamp((f - late[i]) / .5)), mid = Math.sin(k * Math.PI) * loose, L = (j) => a[o + j] + (b[o + j] - a[o + j]) * k;
      p.set(L(0) + mid * (rand(i, 11) - .5) * 9, L(1) + mid * (rand(i, 12) - .2) * 7, L(2) + mid * (rand(i, 13) - .3) * 9);
      e.set(L(4) + mid * (rand(i, 14) - .5) * 5, L(5) + mid * (rand(i, 15) - .5) * 5, L(6)); q.setFromEuler(e); const z = Math.max(.001, L(3)); s.set(z, z, z); m.compose(p, q, s); m.toArray(mesh.instanceMatrix.array, i * 16);
      const c = colours[a[o + 7]], d = colours[b[o + 7]], g = .86 + rand(i, 20) * .2; out[i * 3] = (c.r + (d.r - c.r) * k) * g; out[i * 3 + 1] = (c.g + (d.g - c.g) * k) * g; out[i * 3 + 2] = (c.b + (d.b - c.b) * k) * g;
    }
    mesh.instanceMatrix.needsUpdate = mesh.instanceColor.needsUpdate = key.shadow.needsUpdate = true; mesh.boundingSphere = null;
  }
  /* view: [turn, tilt, radius that must fit, centre y, screen x, screen y, floor] */
  function look(v, w, h, sway) {
    const [turn, tilt, fit, cy, ox, oy, floor] = v, asp = w / h, half = Math.tan(cam.fov * Math.PI / 360), d = fit / half / Math.min(1, asp), a = (turn + sway) * Math.PI / 180, t = tilt * Math.PI / 180;
    cam.aspect = asp; cam.position.set(Math.sin(a) * Math.cos(t) * d, cy + Math.sin(t) * d, Math.cos(a) * Math.cos(t) * d); cam.lookAt(0, cy, 0); cam.setViewOffset(w, h, -ox * w, oy * h, w, h); cam.updateProjectionMatrix(); ground.position.y = floor;
  }
  let box = '';
  const size = (w, h) => { const r = Math.min(devicePixelRatio || 1, 2), k = w + 'x' + h + r; if (k !== box) { box = k; gl.setPixelRatio(r); gl.setSize(w, h, false); } };
  const draw = () => gl.render(scene, cam);
  const ray = () => tmp.ray || (tmp.ray = new THREE.Raycaster());
  const pick = (x, y, w, h) => { ray().setFromCamera(new THREE.Vector2(x / w * 2 - 1, 1 - y / h * 2), cam); return ray().intersectObject(mesh)[0]?.instanceId; };
  return { N, shapes, start, pose, look, size, draw, pick, get ok() { return ok; } };
})();
