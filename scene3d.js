/* ==========================================================================
   ANIRUDH — Custom Real-Time 3D Engine (Zero External Dependencies)
   Interactive perspective-projected 3D sculptures with PBR-inspired lighting,
   Fresnel rim shading, inertial pointer orbit, orbital rings & bokeh field.
   ========================================================================== */

(function () {
  "use strict";

  const THEMES = {
    teal: {
      primary: [71, 227, 198],
      secondary: [229, 201, 159],
      deep: [10, 32, 34],
      wire: [110, 240, 218],
    },
    gold: {
      primary: [232, 195, 130],
      secondary: [152, 184, 214],
      deep: [34, 25, 12],
      wire: [244, 214, 158],
    },
    arctic: {
      primary: [110, 182, 255],
      secondary: [165, 232, 220],
      deep: [12, 22, 42],
      wire: [148, 204, 255],
    },
  };

  let activeTheme = THEMES.teal;

  // --- Vector math helpers ---
  function sub(a, b) {
    return [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  }
  function cross(a, b) {
    return [
      a[1] * b[2] - a[2] * b[1],
      a[2] * b[0] - a[0] * b[2],
      a[0] * b[1] - a[1] * b[0],
    ];
  }
  function dot(a, b) {
    return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  }
  function normalize(v) {
    const l = Math.hypot(v[0], v[1], v[2]) || 1;
    return [v[0] / l, v[1] / l, v[2] / l];
  }
  function rotXY(p, rx, ry, rz) {
    // Rotate around Y
    let x = p[0], y = p[1], z = p[2];
    const cy = Math.cos(ry), sy = Math.sin(ry);
    let x1 = x * cy + z * sy;
    let z1 = -x * sy + z * cy;
    // Rotate around X
    const cx = Math.cos(rx), sx = Math.sin(rx);
    let y2 = y * cx - z1 * sx;
    let z2 = y * sx + z1 * cx;
    // Rotate around Z
    if (rz) {
      const cz = Math.cos(rz), sz = Math.sin(rz);
      const x3 = x1 * cz - y2 * sz;
      const y3 = x1 * sz + y2 * cz;
      return [x3, y3, z2];
    }
    return [x1, y2, z2];
  }

  // --- Geometry generators ---
  function buildTorusKnot(uSegs = 68, vSegs = 12, R = 1.05, r = 0.28, p = 2, q = 3) {
    const vertices = [];
    const faces = [];
    const edges = [];

    function knotPoint(t) {
      const ct = Math.cos(q * t), st = Math.sin(q * t);
      const cp = Math.cos(p * t), sp = Math.sin(p * t);
      const rad = R + 0.38 * ct;
      return [rad * cp, rad * sp, 0.48 * st];
    }

    for (let i = 0; i < uSegs; i++) {
      const t = (i / uSegs) * Math.PI * 2;
      const P = knotPoint(t);
      const Pnext = knotPoint(t + 0.01);
      const T = normalize(sub(Pnext, P));
      const up = Math.abs(T[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1];
      const N = normalize(cross(T, up));
      const B = normalize(cross(T, N));

      for (let j = 0; j < vSegs; j++) {
        const a = (j / vSegs) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        const pulse = 1 + 0.14 * Math.sin(t * 6);
        const vr = r * pulse;
        vertices.push([
          P[0] + vr * (N[0] * ca + B[0] * sa),
          P[1] + vr * (N[1] * ca + B[1] * sa),
          P[2] + vr * (N[2] * ca + B[2] * sa),
        ]);
      }
    }

    for (let i = 0; i < uSegs; i++) {
      const ni = (i + 1) % uSegs;
      for (let j = 0; j < vSegs; j++) {
        const nj = (j + 1) % vSegs;
        const a = i * vSegs + j;
        const b = ni * vSegs + j;
        const c = ni * vSegs + nj;
        const d = i * vSegs + nj;
        faces.push([a, b, c, d]);
        if (j % 2 === 0) edges.push([a, b]);
        if (i % 3 === 0) edges.push([a, d]);
      }
    }
    return { vertices, faces, edges };
  }

  function buildCrystal(radius = 1.38) {
    const phi = (1 + Math.sqrt(5)) / 2;
    const raw = [
      [-1, phi, 0], [1, phi, 0], [-1, -phi, 0], [1, -phi, 0],
      [0, -1, phi], [0, 1, phi], [0, -1, -phi], [0, 1, -phi],
      [phi, 0, -1], [phi, 0, 1], [-phi, 0, -1], [-phi, 0, 1],
    ];
    let vertices = raw.map((v) => {
      const n = normalize(v);
      return [n[0] * radius, n[1] * radius, n[2] * radius];
    });
    let faces = [
      [0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11],
      [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8],
      [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9],
      [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1],
    ];

    // One subdivision pass for sleek faceted geodesic crystal
    const midCache = new Map();
    function getMid(i, j) {
      const key = i < j ? `${i}_${j}` : `${j}_${i}`;
      if (midCache.has(key)) return midCache.get(key);
      const a = vertices[i], b = vertices[j];
      const n = normalize([(a[0] + b[0]) * 0.5, (a[1] + b[1]) * 0.5, (a[2] + b[2]) * 0.5]);
      // Subtle sculptural ripple
      const idx = vertices.length;
      const scale = (i + j) % 2 === 0 ? radius * 1.05 : radius * 0.93;
      vertices.push([n[0] * scale, n[1] * scale, n[2] * scale]);
      midCache.set(key, idx);
      return idx;
    }

    const newFaces = [];
    for (const [a, b, c] of faces) {
      const ab = getMid(a, b);
      const bc = getMid(b, c);
      const ca = getMid(c, a);
      newFaces.push([a, ab, ca], [b, bc, ab], [c, ca, bc], [ab, bc, ca]);
    }
    faces = newFaces;

    // Inner glowing octahedron core
    const base = vertices.length;
    const ir = radius * 0.48;
    vertices.push(
      [ir, 0, 0], [-ir, 0, 0], [0, ir, 0],
      [0, -ir, 0], [0, 0, ir], [0, 0, -ir]
    );
    const coreFaces = [
      [base + 2, base + 4, base + 0], [base + 2, base + 1, base + 4],
      [base + 2, base + 5, base + 1], [base + 2, base + 0, base + 5],
      [base + 3, base + 0, base + 4], [base + 3, base + 4, base + 1],
      [base + 3, base + 1, base + 5], [base + 3, base + 5, base + 0],
    ];

    const edgeSet = new Set();
    const edges = [];
    for (const f of faces) {
      for (let i = 0; i < f.length; i++) {
        const u = f[i], v = f[(i + 1) % f.length];
        const k = u < v ? `${u}_${v}` : `${v}_${u}`;
        if (!edgeSet.has(k)) {
          edgeSet.add(k);
          edges.push([u, v]);
        }
      }
    }
    return { vertices, faces: faces.concat(coreFaces), edges, innerStart: faces.length };
  }

  function buildLattice(radius = 1.42) {
    const vertices = [];
    const edges = [];
    const faces = [];
    const rings = 9;
    const segs = 16;

    for (let i = 1; i < rings; i++) {
      const lat = (i / rings) * Math.PI - Math.PI / 2;
      const y = Math.sin(lat) * radius;
      const rr = Math.cos(lat) * radius;
      for (let j = 0; j < segs; j++) {
        const lon = (j / segs) * Math.PI * 2;
        vertices.push([Math.cos(lon) * rr, y, Math.sin(lon) * rr]);
      }
    }
    const rows = rings - 1;
    for (let i = 0; i < rows; i++) {
      for (let j = 0; j < segs; j++) {
        const cur = i * segs + j;
        const right = i * segs + ((j + 1) % segs);
        edges.push([cur, right]);
        if (i < rows - 1) {
          const down = (i + 1) * segs + j;
          edges.push([cur, down]);
          // Checkerboard translucent glass tiles
          if ((i + j) % 3 === 0) {
            const dr = (i + 1) * segs + ((j + 1) % segs);
            faces.push([cur, right, dr, down]);
          }
        }
      }
    }
    return { vertices, faces, edges, isLattice: true };
  }

  function makeParticles(count, spread) {
    const arr = [];
    for (let i = 0; i < count; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const r = spread * (0.6 + Math.random() * 0.65);
      arr.push({
        pos: [r * Math.sin(phi) * Math.cos(theta), r * Math.sin(phi) * Math.sin(theta), r * Math.cos(phi)],
        size: 1 + Math.random() * 2.2,
        speed: 0.2 + Math.random() * 0.7,
        phase: Math.random() * Math.PI * 2,
        warm: Math.random() > 0.68,
      });
    }
    return arr;
  }

  function makeOrbitRing(radius, segs = 90, tiltX = 0.5, tiltZ = 0.3) {
    const pts = [];
    for (let i = 0; i < segs; i++) {
      const a = (i / segs) * Math.PI * 2;
      pts.push(rotXY([Math.cos(a) * radius, 0, Math.sin(a) * radius], tiltX, 0, tiltZ));
    }
    return pts;
  }

  // --- Shared Painter ---
  function renderScene(ctx, w, h, state, time) {
    ctx.clearRect(0, 0, w, h);

    const cx = w * 0.5;
    const cy = h * 0.5 + (state.scrollOffset || 0);
    const fov = Math.min(w, h) * 1.15;
    const camZ = state.camZ || 4.3;

    const proj = (p) => {
      const z = p[2] + camZ;
      if (z <= 0.15) return null;
      const scale = fov / z;
      return { x: cx + p[0] * scale, y: cy - p[1] * scale, z, scale };
    };

    const geom = state.geometries[state.shape];
    const t = time * 0.001;

    // Gentle auto orbit + drag inertia
    if (!state.dragging) {
      state.velY += (0.0038 - state.velY) * 0.025;
      state.velX *= 0.94;
    }
    state.rotY += state.velY;
    state.rotX = Math.max(-1.2, Math.min(1.2, state.rotX + state.velX));

    const rx = state.rotX + Math.sin(t * 0.42) * 0.09 + state.mouseTiltX;
    const ry = state.rotY + state.mouseTiltY;
    const rz = Math.sin(t * 0.28) * 0.06;

    // Floating bokeh dust field
    if (state.particles) {
      for (const pt of state.particles) {
        const rp = rotXY(pt.pos, rx * 0.28 + t * 0.03, ry * 0.35 + t * 0.05, 0);
        const pp = proj(rp);
        if (!pp) continue;
        const twinkle = 0.45 + 0.55 * Math.sin(t * pt.speed * 2 + pt.phase);
        const alpha = Math.max(0.08, Math.min(0.85, (1.8 / pp.z) * twinkle));
        const col = pt.warm ? activeTheme.secondary : activeTheme.primary;
        ctx.beginPath();
        ctx.fillStyle = `rgba(${col[0]}, ${col[1]}, ${col[2]}, ${alpha.toFixed(3)})`;
        ctx.arc(pp.x, pp.y, pt.size * (pp.scale / fov) * 2.4, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Back-to-front orbital rings
    if (state.rings) {
      state.rings.forEach((ring, idx) => {
        const rSpeed = idx === 0 ? t * 0.24 : -t * 0.18;
        ctx.beginPath();
        let started = false;
        let lastNode = null;
        for (let i = 0; i <= ring.length; i++) {
          const base = ring[i % ring.length];
          const rp = rotXY(base, rx * 0.55, ry * 0.45 + rSpeed, 0);
          const pp = proj(rp);
          if (!pp) continue;
          if (!started) {
            ctx.moveTo(pp.x, pp.y);
            started = true;
          } else {
            ctx.lineTo(pp.x, pp.y);
          }
          if (i === Math.floor((t * 10 + idx * 30) % ring.length)) lastNode = pp;
        }
        const col = idx === 0 ? activeTheme.primary : activeTheme.secondary;
        ctx.strokeStyle = `rgba(${col[0]}, ${col[1]}, ${col[2]}, ${idx === 0 ? 0.26 : 0.16})`;
        ctx.lineWidth = idx === 0 ? 1.25 : 0.9;
        ctx.stroke();

        // Orbiting glowing satellite node
        if (lastNode) {
          const g = ctx.createRadialGradient(lastNode.x, lastNode.y, 0, lastNode.x, lastNode.y, 12);
          g.addColorStop(0, `rgba(${col[0]}, ${col[1]}, ${col[2]}, 0.95)`);
          g.addColorStop(1, `rgba(${col[0]}, ${col[1]}, ${col[2]}, 0)`);
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(lastNode.x, lastNode.y, 12, 0, Math.PI * 2);
          ctx.fill();
        }
      });
    }

    // Transform geometry vertices
    const scaleFactor = state.scale || 1;
    const tVerts = geom.vertices.map((v) => {
      const sv = [v[0] * scaleFactor, v[1] * scaleFactor, v[2] * scaleFactor];
      return rotXY(sv, rx, ry, rz);
    });
    const pVerts = tVerts.map(proj);

    // Dual lighting rig (key + warm rim)
    const keyLight = normalize([0.55, 0.72, 0.85]);
    const rimLight = normalize([-0.75, -0.35, 0.55]);
    const viewDir = [0, 0, 1];

    // Wireframe-only mode
    const wireframeOnly = !!state.wireframeOnly;

    if (!wireframeOnly && geom.faces && geom.faces.length) {
      const faceList = [];
      for (let fi = 0; fi < geom.faces.length; fi++) {
        const f = geom.faces[fi];
        const a = tVerts[f[0]], b = tVerts[f[1]], c = tVerts[f[2]];
        if (!pVerts[f[0]] || !pVerts[f[1]] || !pVerts[f[2]]) continue;

        const n = normalize(cross(sub(b, a), sub(c, a)));
        const zAvg = f.reduce((acc, idx) => acc + tVerts[idx][2], 0) / f.length;
        const isInner = geom.innerStart !== undefined && fi >= geom.innerStart;

        // Backface cull solid opaque faces (keep lattice / crystal glass slightly double-sided)
        const facing = dot(n, viewDir);
        if (!geom.isLattice && !isInner && facing < -0.18) continue;

        const diffKey = Math.max(0, dot(n, keyLight));
        const diffRim = Math.max(0, dot(n, rimLight));
        const halfVec = normalize([keyLight[0], keyLight[1], keyLight[2] + 1]);
        const spec = Math.pow(Math.max(0, dot(n, halfVec)), 18);
        const fresnel = Math.pow(1 - Math.abs(facing), 2.3);

        faceList.push({ f, zAvg, diffKey, diffRim, spec, fresnel, isInner });
      }

      faceList.sort((a, b) => a.zAvg - b.zAvg);

      for (const item of faceList) {
        const { f, diffKey, diffRim, spec, fresnel, isInner } = item;
        ctx.beginPath();
        f.forEach((idx, i) => {
          const pp = pVerts[idx];
          if (!pp) return;
          if (i === 0) ctx.moveTo(pp.x, pp.y);
          else ctx.lineTo(pp.x, pp.y);
        });
        ctx.closePath();

        const p = activeTheme.primary;
        const s = activeTheme.secondary;
        const d = activeTheme.deep;

        if (isInner) {
          const r = Math.min(255, Math.round(p[0] * (0.45 + diffKey * 0.55) + spec * 180));
          const g = Math.min(255, Math.round(p[1] * (0.45 + diffKey * 0.55) + spec * 180));
          const b = Math.min(255, Math.round(p[2] * (0.45 + diffKey * 0.55) + spec * 180));
          ctx.fillStyle = `rgba(${r}, ${g}, ${b}, 0.85)`;
          ctx.fill();
          continue;
        }

        const r = Math.min(255, Math.round(d[0] + p[0] * (diffKey * 0.42 + fresnel * 0.34) + s[0] * diffRim * 0.32 + spec * 220));
        const g = Math.min(255, Math.round(d[1] + p[1] * (diffKey * 0.42 + fresnel * 0.34) + s[1] * diffRim * 0.32 + spec * 225));
        const b = Math.min(255, Math.round(d[2] + p[2] * (diffKey * 0.42 + fresnel * 0.34) + s[2] * diffRim * 0.32 + spec * 235));

        const alpha = geom.isLattice ? 0.24 + fresnel * 0.22 : state.shape === "crystal" ? 0.28 + fresnel * 0.28 + spec * 0.32 : 0.72 + spec * 0.22;
        ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${Math.min(0.94, alpha).toFixed(3)})`;
        ctx.fill();

        ctx.strokeStyle = `rgba(${activeTheme.wire[0]}, ${activeTheme.wire[1]}, ${activeTheme.wire[2]}, ${(0.12 + fresnel * 0.36 + spec * 0.3).toFixed(3)})`;
        ctx.lineWidth = geom.isLattice ? 0.8 : 0.65;
        ctx.stroke();
      }
    }

    // Crisp architectural wireframe layer
    if (wireframeOnly || geom.isLattice) {
      const wCol = activeTheme.wire;
      ctx.lineWidth = wireframeOnly ? 1.15 : 0.9;
      for (const [a, b] of geom.edges) {
        const pa = pVerts[a], pb = pVerts[b];
        if (!pa || !pb) continue;
        const depth = Math.max(0.1, Math.min(0.85, (1.65 / ((pa.z + pb.z) * 0.5)) * (wireframeOnly ? 0.95 : 0.45)));
        ctx.strokeStyle = `rgba(${wCol[0]}, ${wCol[1]}, ${wCol[2]}, ${depth.toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(pa.x, pa.y);
        ctx.lineTo(pb.x, pb.y);
        ctx.stroke();
      }
    }

    // Glowing intersection nodes on Lattice or Wireframe
    if (geom.isLattice || wireframeOnly) {
      const pCol = activeTheme.primary;
      const step = wireframeOnly ? 4 : 2;
      for (let i = 0; i < pVerts.length; i += step) {
        const pp = pVerts[i];
        if (!pp || pp.z > camZ + 1.2) continue;
        const alpha = Math.max(0.15, Math.min(0.88, 1.5 / pp.z));
        ctx.fillStyle = `rgba(${pCol[0]}, ${pCol[1]}, ${pCol[2]}, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(pp.x, pp.y, wireframeOnly ? 1.65 : 1.9, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  // --- Attach Canvas Controller ---
  function createController(canvasId, options) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return null;
    const ctx = canvas.getContext("2d");

    const state = {
      shape: options.shape || "torus",
      wireframeOnly: !!options.wireframeOnly,
      camZ: options.camZ || 4.35,
      scale: options.scale || 1,
      rotX: 0.34,
      rotY: 0.4,
      velX: 0,
      velY: 0.004,
      mouseTiltX: 0,
      mouseTiltY: 0,
      scrollOffset: 0,
      dragging: false,
      lastX: 0,
      lastY: 0,
      geometries: {
        torus: buildTorusKnot(64, 12, 0.98, 0.25, 2, 3),
        crystal: buildCrystal(1.26),
        lattice: buildLattice(1.32),
      },
      particles: options.particles ? makeParticles(44, 2.35) : null,
      rings: options.rings
        ? [makeOrbitRing(1.92, 92, 0.56, 0.28), makeOrbitRing(2.18, 92, -0.44, -0.52)]
        : null,
    };

    let width = 0, height = 0;
    function resize() {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    window.addEventListener("resize", resize);

    // Drag to orbit with smooth inertia
    canvas.addEventListener("pointerdown", (e) => {
      state.dragging = true;
      state.lastX = e.clientX;
      state.lastY = e.clientY;
      canvas.setPointerCapture(e.pointerId);
    });
    canvas.addEventListener("pointermove", (e) => {
      const rect = canvas.getBoundingClientRect();
      if (state.dragging) {
        const dx = e.clientX - state.lastX;
        const dy = e.clientY - state.lastY;
        state.velY = dx * 0.0085;
        state.velX = dy * 0.007;
        state.rotY += state.velY;
        state.rotX = Math.max(-1.2, Math.min(1.2, state.rotX + state.velX));
        state.lastX = e.clientX;
        state.lastY = e.clientY;
      } else {
        const nx = (e.clientX - rect.left) / rect.width - 0.5;
        const ny = (e.clientY - rect.top) / rect.height - 0.5;
        state.mouseTiltY = nx * 0.28;
        state.mouseTiltX = ny * 0.22;
      }
    });
    const endDrag = () => { state.dragging = false; };
    canvas.addEventListener("pointerup", endDrag);
    canvas.addEventListener("pointercancel", endDrag);
    canvas.addEventListener("pointerleave", () => {
      state.dragging = false;
      state.mouseTiltX = 0;
      state.mouseTiltY = 0;
    });

    if (options.scrollParallax) {
      window.addEventListener("scroll", () => {
        const sy = Math.min(window.scrollY, 700);
        state.scrollOffset = -sy * 0.045;
      }, { passive: true });
    }

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let rafId = null;

    function loop(ts) {
      if (width > 0 && height > 0) {
        renderScene(ctx, width, height, state, prefersReduced ? 0 : ts);
      }
      if (!prefersReduced) {
        rafId = requestAnimationFrame(loop);
      }
    }
    loop(0);

    return {
      setShape(shape) {
        if (state.geometries[shape]) state.shape = shape;
        if (prefersReduced) loop(0);
      },
      setWireframe(val) {
        state.wireframeOnly = !!val;
        if (prefersReduced) loop(0);
      },
      redraw() {
        if (prefersReduced) loop(0);
      },
      destroy() {
        if (rafId) cancelAnimationFrame(rafId);
      },
    };
  }

  // Expose public API for app.js
  window.Anirudh3D = {
    hero: null,
    lab: null,
    setTheme(name) {
      activeTheme = THEMES[name] || THEMES.teal;
      if (this.hero) this.hero.redraw();
      if (this.lab) this.lab.redraw();
    },
    init() {
      this.hero = createController("heroCanvas", {
        shape: "torus",
        camZ: 4.35,
        scale: 1.0,
        particles: true,
        rings: true,
        scrollParallax: true,
      });
      this.lab = createController("labCanvas", {
        shape: "crystal",
        camZ: 4.15,
        scale: 0.92,
        particles: false,
        rings: true,
        wireframeOnly: false,
      });
    },
  };
})();
