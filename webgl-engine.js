// ==========================================================================
// SALTY STUDIO v7 — MILANO BIANCO WebGL / GLSL / Architectural Shadow Engine
// 1. Hero: Sunlit Italian Architectural Villa + Real-Time PCFSoft Shadows + GLSL Laser Restyle
// 2. Showcase: 3D Natural Titanium iPhone Pro + GLSL Chromatic Prism Video Transition + Floating Gallery
// 3. Compare: Real-Time GLSL Liquid Laser Scanner Wipe (Before/After with velocity distortion & RGB split)
// ==========================================================================
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const REDUCED_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function dampAlpha(factor60, dt) {
  if (REDUCED_MOTION) return 1;
  return 1 - Math.pow(1 - factor60, Math.min(Math.max(dt, 0.001), 0.05) * 60);
}

function bindContextLoss(canvas, onLost, onRestored) {
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    onLost?.();
  }, false);
  canvas.addEventListener('webglcontextrestored', () => {
    onRestored?.();
  }, false);
}

export function hasWebGL() {
  try {
    const c = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
  } catch {
    return false;
  }
}

// ==========================================================================
// Shared Sunlit Italian Gallery Studio PMREM Environment (Alabaster + Vermilion)
// ==========================================================================
function createStudioEnv(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0xf4f1eb);

  const panel = (hex, mult, w, h, pos, rot) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(hex).multiplyScalar(mult), side: THREE.DoubleSide })
    );
    m.position.set(...pos);
    m.rotation.set(...rot);
    envScene.add(m);
  };

  panel(0xffffff, 2.2, 16, 8, [0, 8, 2], [Math.PI / 2.1, 0, 0]);
  panel(0xdfecff, 1.65, 5, 11, [-8, 2, 2], [0, Math.PI / 2.2, 0]);
  panel(0xff6b3d, 1.45, 6, 4.5, [7.5, -1.8, 3.5], [0, -Math.PI / 2.4, 0]);
  panel(0xede6da, 1.25, 14, 10, [0, -6.5, 0], [-Math.PI / 2, 0, 0]);
  panel(0xffffff, 1.8, 3, 10, [6, 2.5, 7], [0, -Math.PI / 5, 0]);

  const tex = pmrem.fromScene(envScene, 0.036).texture;
  pmrem.dispose();
  return tex;
}

// ==========================================================================
// Sunlit Mediterranean Architectural Sky & Gallery PMREM Environment
// Gives glass, travertine, oak, zinc roof & azure pool crisp Italian daylight reflections
// ==========================================================================
function createArchVizEnv(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0xf6f3ed);

  const skyDome = new THREE.Mesh(
    new THREE.SphereGeometry(24, 32, 20),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      vertexShader: `
        varying vec3 vDir;
        void main() {
          vDir = normalize(position);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        varying vec3 vDir;
        void main() {
          float h = clamp(vDir.y, -1.0, 1.0);
          vec3 ground = vec3(0.84, 0.81, 0.76);
          vec3 horizon = vec3(0.98, 0.96, 0.92);
          vec3 skyMid = vec3(0.82, 0.89, 0.97);
          vec3 zenith = vec3(0.62, 0.77, 0.95);
          vec3 col = h < 0.0
            ? mix(horizon, ground, smoothstep(0.0, -0.45, h))
            : mix(horizon, mix(skyMid, zenith, smoothstep(0.12, 0.78, h)), smoothstep(0.0, 0.28, h));
          // Crisp golden Mediterranean afternoon sun disc on upper front-left
          float sunGlow = pow(max(0.0, dot(normalize(vDir), normalize(vec3(-0.62, 0.56, 0.54)))), 14.0);
          col += vec3(1.1, 0.92, 0.72) * sunGlow * 0.95;
          gl_FragColor = vec4(col, 1.0);
        }
      `
    })
  );
  envScene.add(skyDome);

  const card = (hex, mult, w, h, pos, rot) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(hex).multiplyScalar(mult), side: THREE.DoubleSide })
    );
    m.position.set(...pos);
    m.rotation.set(...rot);
    envScene.add(m);
  };

  card(0xfff9f0, 1.65, 12, 6, [-6, 8, 6], [Math.PI / 3.0, Math.PI / 5, 0]);
  card(0xd6e6ff, 1.35, 6, 10, [9, 3.5, -5], [0, -Math.PI / 1.7, 0]);
  card(0xff6b3d, 1.15, 5, 3, [7.5, -1.2, 4.5], [0, -Math.PI / 2.6, 0]);

  const tex = pmrem.fromScene(envScene, 0.04).texture;
  pmrem.dispose();
  return tex;
}

function createRoundedRectShape(w, h, r) {
  const s = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  const rad = Math.min(r, w / 2, h / 2);
  s.moveTo(x + rad, y);
  s.lineTo(x + w - rad, y);
  s.quadraticCurveTo(x + w, y, x + w, y + rad);
  s.lineTo(x + w, y + h - rad);
  s.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  s.lineTo(x + rad, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - rad);
  s.lineTo(x, y + rad);
  s.quadraticCurveTo(x, y, x + rad, y);
  return s;
}

function createRoundedScreenGeom(w, h, r) {
  const shape = createRoundedRectShape(w, h, r);
  const geom = new THREE.ShapeGeometry(shape, 24);
  const pos = geom.attributes.position;
  const uvs = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    uvs[i * 2] = (pos.getX(i) + w / 2) / w;
    uvs[i * 2 + 1] = (pos.getY(i) + h / 2) / h;
  }
  geom.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  return geom;
}

function createRadialGlowTexture(c0, c1) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(128, 128, 4, 128, 128, 128);
  g.addColorStop(0, c0);
  g.addColorStop(0.45, c1);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function watchVis(el, cb, margin = '0px') {
  let intersects = false;
  let previous;
  const sync = () => {
    const active = intersects && !document.hidden && !document.querySelector('dialog[open]');
    if (active !== previous) cb(previous = active);
  };
  new IntersectionObserver(([entry]) => {
    intersects = entry.isIntersecting;
    sync();
  }, { rootMargin: margin }).observe(el);
  document.addEventListener('visibilitychange', sync);
  window.addEventListener('salty:dialog', sync);
}

// ==========================================================================
// 1. HERO SCENE — 3D Architectural Villa (Construct + GLSL Laser Restyle + Bloom)
// ==========================================================================
const PARTICLES_VERT = /* glsl */ `
  uniform float uTime;
  uniform float uPixelRatio;
  attribute float aScale;
  attribute float aPhase;
  varying float vAlpha;

  void main() {
    vec3 p = position;
    p.y += sin(uTime * 0.55 + aPhase) * 0.24;
    p.x += cos(uTime * 0.38 + aPhase * 1.3) * 0.18;
    vec4 mvPos = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mvPos;
    gl_PointSize = aScale * uPixelRatio * (16.0 / max(-mvPos.z, 1.0));
    vAlpha = 0.22 + 0.48 * (0.5 + 0.5 * sin(uTime * 1.4 + aPhase));
  }
`;

const PARTICLES_FRAG = /* glsl */ `
  uniform vec3 uColor;
  varying float vAlpha;

  void main() {
    float d = length(gl_PointCoord - vec2(0.5));
    if (d > 0.5) discard;
    float soft = smoothstep(0.5, 0.06, d);
    gl_FragColor = vec4(uColor, soft * vAlpha * 0.42);
  }
`;

const WATER_VERT = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vWorldPos;
  void main() {
    vUv = uv;
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const WATER_FRAG = /* glsl */ `
  uniform float uTime;
  uniform float uLightGlow;
  uniform vec3 uReflectCol;
  varying vec2 vUv;
  varying vec3 vWorldPos;

  float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float vnoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash21(i);
    float b = hash21(i + vec2(1.0, 0.0));
    float c = hash21(i + vec2(0.0, 1.0));
    float d = hash21(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  void main() {
    vec2 uv = vUv;
    // Dual-scale sunlit Italian infinity pool ripples
    float n1 = vnoise(vec2(uv.x * 11.0 + uTime * 0.35, uv.y * 19.0 - uTime * 0.52));
    float n2 = vnoise(vec2(uv.x * 23.0 - uTime * 0.42, uv.y * 34.0 + uTime * 0.68));
    float ripple = (n1 * 0.58 + n2 * 0.42) - 0.5;

    // Crystal-clear Mediterranean azure-slate depth with luminous shallow steps on left
    vec3 deepWater = vec3(0.08, 0.24, 0.34);
    vec3 shallowTint = vec3(0.32, 0.58, 0.68);
    float shallowMask = smoothstep(0.45, 0.04, uv.x);
    vec3 col = mix(deepWater, shallowTint, shallowMask * 0.72);

    // Bright sunlit dancing underwater caustics across the pool floor & steps
    float caustic = pow(max(0.0, 1.0 - abs(n1 - n2) * 3.6), 2.8);
    col += vec3(0.85, 0.96, 1.0) * caustic * (0.28 + shallowMask * 0.35);

    // Subtle warm architectural facade reflection in the water
    float houseReflX = smoothstep(0.62, 0.04, abs(uv.x - 0.24)) + smoothstep(0.48, 0.05, abs(uv.x - 0.68)) * 0.45;
    float houseReflY = smoothstep(1.0, 0.05, uv.y);
    float waveBreak = smoothstep(-0.18, 0.26, ripple);
    col += uReflectCol * houseReflX * houseReflY * (0.06 + 0.14 * waveBreak) * uLightGlow;

    // Bright Italian sky Fresnel sheen
    float skySheen = smoothstep(0.0, 1.0, uv.y) * (0.14 + 0.12 * waveBreak);
    col = mix(col, vec3(0.76, 0.87, 0.96), skySheen * 0.45);

    // Crisp sunlight sparkles on wave crests
    float spec = pow(max(0.0, ripple + 0.36), 10.0) * 0.58;
    col += vec3(1.0, 0.98, 0.94) * spec;

    // Architectural coping overhang shadow rim
    float edgeX = min(uv.x, 1.0 - uv.x);
    float edgeY = min(uv.y, 1.0 - uv.y);
    float edgeShadow = smoothstep(0.0, 0.09, min(edgeX, edgeY));
    col *= (0.58 + 0.42 * edgeShadow);

    // Translucent crystal water revealing real 3D submerged travertine steps underneath
    float alpha = mix(0.78, 0.56, shallowMask * 0.65);
    gl_FragColor = vec4(col, alpha);
  }
`;

// Convert a grayscale heightfield canvas into a genuine tangent-space NormalMap (Sobel filter)
function heightCanvasToNormalMap(heightCanvas, strength = 2.4, repeatX = 2, repeatY = 2) {
  const w = heightCanvas.width;
  const h = heightCanvas.height;
  const src = heightCanvas.getContext('2d').getImageData(0, 0, w, h).data;
  const outCanvas = document.createElement('canvas');
  outCanvas.width = w;
  outCanvas.height = h;
  const outCtx = outCanvas.getContext('2d');
  const outImg = outCtx.createImageData(w, h);
  const dst = outImg.data;

  const sample = (x, y) => {
    const wx = ((x % w) + w) % w;
    const wy = ((y % h) + h) % h;
    return src[(wy * w + wx) * 4] / 255;
  };

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const tl = sample(x - 1, y - 1);
      const t = sample(x, y - 1);
      const tr = sample(x + 1, y - 1);
      const l = sample(x - 1, y);
      const r = sample(x + 1, y);
      const bl = sample(x - 1, y + 1);
      const b = sample(x, y + 1);
      const br = sample(x + 1, y + 1);

      const dx = (tr + 2 * r + br - (tl + 2 * l + bl)) * strength;
      const dy = (bl + 2 * b + br - (tl + 2 * t + tr)) * strength;
      const dz = 1.0;
      const invLen = 1.0 / Math.hypot(dx, dy, dz);

      const idx = (y * w + x) * 4;
      dst[idx] = Math.round((-dx * invLen * 0.5 + 0.5) * 255);
      dst[idx + 1] = Math.round((-dy * invLen * 0.5 + 0.5) * 255);
      dst[idx + 2] = Math.round((dz * invLen * 0.5 + 0.5) * 255);
      dst[idx + 3] = 255;
    }
  }
  outCtx.putImageData(outImg, 0, 0);
  const tex = new THREE.CanvasTexture(outCanvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  return tex;
}

function makeCanvasTex(canvas, repeatX = 2, repeatY = 2, isSRGB = false) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  if (isSRGB) tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// High-Detail Procedural PBR Texture Sets (Albedo + Sobel NormalMap + RoughnessMap)
function createArchitecturalTextures() {
  const size = 512;

  // Deterministic PRNG so textures look handcrafted & consistent every load
  let seed = 13379;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  // --- 1) Architectural Honed Basalt / Large-Format Cladding Stone ---
  const sAlb = document.createElement('canvas');
  const sHgt = document.createElement('canvas');
  const sRgh = document.createElement('canvas');
  sAlb.width = sHgt.width = sRgh.width = size;
  sAlb.height = sHgt.height = sRgh.height = size;
  const sa = sAlb.getContext('2d');
  const sh = sHgt.getContext('2d');
  const sr = sRgh.getContext('2d');

  sa.fillStyle = '#c8cace';
  sa.fillRect(0, 0, size, size);
  sh.fillStyle = '#d4d4d4';
  sh.fillRect(0, 0, size, size);
  sr.fillStyle = '#b4b4b4';
  sr.fillRect(0, 0, size, size);

  // Staggered architectural slabs with subtle tonal & roughness variation
  const rows = 4;
  const rowH = size / rows;
  for (let r = 0; r < rows; r++) {
    const offset = (r % 2) * 128;
    for (let c = -1; c < 3; c++) {
      const x = c * 256 + offset;
      const y = r * rowH;
      const tone = 192 + Math.floor(rand() * 26);
      sa.fillStyle = `rgb(${tone},${tone},${tone + 3})`;
      sa.fillRect(x, y, 256, rowH);

      const rough = 162 + Math.floor(rand() * 34);
      sr.fillStyle = `rgb(${rough},${rough},${rough})`;
      sr.fillRect(x, y, 256, rowH);

      const hVal = 205 + Math.floor(rand() * 24);
      sh.fillStyle = `rgb(${hVal},${hVal},${hVal})`;
      sh.fillRect(x, y, 256, rowH);
    }
  }

  // Organic mineral mottling & subtle stone veining
  for (let i = 0; i < 6500; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const w = 1.5 + rand() * 16;
    const h = 1 + rand() * 5;
    const dark = rand() > 0.45;
    sa.fillStyle = dark ? `rgba(72,74,82,${0.03 + rand() * 0.08})` : `rgba(245,246,250,${0.03 + rand() * 0.07})`;
    sa.fillRect(x, y, w, h);
    sh.fillStyle = dark ? `rgba(145,145,145,${0.08 + rand() * 0.12})` : `rgba(240,240,240,${0.06 + rand() * 0.1})`;
    sh.fillRect(x, y, w, h);
    sr.fillStyle = dark ? `rgba(225,225,225,0.08)` : `rgba(135,135,135,0.07)`;
    sr.fillRect(x, y, w, h);
  }

  // Crisp recessed bevel shadow-gap joints between slabs (darkens albedo + deepens normal + max roughness)
  const drawJoint = (x0, y0, x1, y1) => {
    sa.strokeStyle = 'rgba(26,28,34,0.62)';
    sa.lineWidth = 3;
    sa.beginPath(); sa.moveTo(x0, y0); sa.lineTo(x1, y1); sa.stroke();

    sh.strokeStyle = 'rgba(24,24,24,0.92)';
    sh.lineWidth = 4.5;
    sh.beginPath(); sh.moveTo(x0, y0); sh.lineTo(x1, y1); sh.stroke();

    sr.strokeStyle = 'rgba(248,248,248,0.95)';
    sr.lineWidth = 4;
    sr.beginPath(); sr.moveTo(x0, y0); sr.lineTo(x1, y1); sr.stroke();
  };
  for (let r = 0; r <= rows; r++) drawJoint(0, r * rowH, size, r * rowH);
  for (let r = 0; r < rows; r++) {
    const off = (r % 2) * 128;
    for (let x = off; x < size; x += 256) {
      drawJoint(x, r * rowH, x, (r + 1) * rowH);
    }
  }

  // --- 2) Thermo-Ash / Cedar Wood Planks (Organic wavy grain + plank grooves) ---
  const wAlb = document.createElement('canvas');
  const wHgt = document.createElement('canvas');
  const wRgh = document.createElement('canvas');
  wAlb.width = wHgt.width = wRgh.width = size;
  wAlb.height = wHgt.height = wRgh.height = size;
  const wa = wAlb.getContext('2d');
  const wh = wHgt.getContext('2d');
  const wr = wRgh.getContext('2d');

  const planks = 14;
  const pH = size / planks;
  for (let i = 0; i < planks; i++) {
    const y0 = i * pH;
    const base = 186 + Math.floor(rand() * 38);
    wa.fillStyle = `rgb(${base},${Math.round(base * 0.93)},${Math.round(base * 0.85)})`;
    wa.fillRect(0, y0, size, pH);
    wh.fillStyle = `rgb(${205 + Math.floor(rand() * 20)},${205 + Math.floor(rand() * 20)},${205 + Math.floor(rand() * 20)})`;
    wh.fillRect(0, y0, size, pH);
    const rg = 135 + Math.floor(rand() * 36);
    wr.fillStyle = `rgb(${rg},${rg},${rg})`;
    wr.fillRect(0, y0, size, pH);

    // Flowing organic longitudinal wood grain fibers
    const phase = rand() * Math.PI * 2;
    for (let g = 0; g < 22; g++) {
      const gy = y0 + 2 + (g / 22) * (pH - 4);
      const amp = 0.8 + rand() * 2.2;
      const freq = 0.012 + rand() * 0.018;
      const dark = rand() > 0.3;
      wa.strokeStyle = dark ? `rgba(54,36,22,${0.06 + rand() * 0.11})` : `rgba(246,232,214,${0.05 + rand() * 0.08})`;
      wa.lineWidth = 0.9 + rand() * 1.4;
      wa.beginPath();
      for (let x = 0; x <= size; x += 16) {
        const yy = gy + Math.sin(x * freq + phase + g * 0.4) * amp;
        if (x === 0) wa.moveTo(x, yy); else wa.lineTo(x, yy);
      }
      wa.stroke();

      wh.strokeStyle = dark ? 'rgba(130,130,130,0.22)' : 'rgba(235,235,235,0.16)';
      wh.lineWidth = 1.2;
      wh.beginPath();
      for (let x = 0; x <= size; x += 16) {
        const yy = gy + Math.sin(x * freq + phase + g * 0.4) * amp;
        if (x === 0) wh.moveTo(x, yy); else wh.lineTo(x, yy);
      }
      wh.stroke();
    }

    // Staggered end butt-joint inside plank
    const buttX = ((i * 197 + 83) % (size - 80)) + 40;
    wa.fillStyle = 'rgba(20,14,10,0.72)';
    wa.fillRect(buttX, y0, 2, pH);
    wh.fillStyle = '#181818';
    wh.fillRect(buttX, y0, 2.5, pH);

    // Deep bevelled shadow gap between planks
    wa.fillStyle = 'rgba(14,10,8,0.82)';
    wa.fillRect(0, y0, size, 2.6);
    wh.fillStyle = '#141414';
    wh.fillRect(0, y0, size, 3.6);
    wr.fillStyle = '#f5f5f5';
    wr.fillRect(0, y0, size, 3.5);
  }

  // --- 3) Architectural Matte Standing-Seam Zinc Roof Micro-Texture ---
  const rAlb = document.createElement('canvas');
  const rHgt = document.createElement('canvas');
  const rRgh = document.createElement('canvas');
  rAlb.width = rHgt.width = rRgh.width = 256;
  rAlb.height = rHgt.height = rRgh.height = 256;
  const ra = rAlb.getContext('2d');
  const rh = rHgt.getContext('2d');
  const rr = rRgh.getContext('2d');

  ra.fillStyle = '#c4c7d0';
  ra.fillRect(0, 0, 256, 256);
  rh.fillStyle = '#c8c8c8';
  rh.fillRect(0, 0, 256, 256);
  rr.fillStyle = '#c2c2c2';
  rr.fillRect(0, 0, 256, 256);

  // Fine brushed satin-zinc directional grain + subtle oil-canning sheen
  for (let i = 0; i < 1200; i++) {
    const y = rand() * 256;
    const shade = rand() > 0.5 ? 'rgba(255,255,255,0.035)' : 'rgba(20,22,28,0.05)';
    ra.fillStyle = shade;
    ra.fillRect(0, y, 256, 1 + rand() * 1.5);
    rr.fillStyle = rand() > 0.5 ? 'rgba(210,210,210,0.08)' : 'rgba(155,155,155,0.08)';
    rr.fillRect(0, y, 256, 1 + rand() * 2);
  }

  // --- 4) Dark River-Pebble Gravel & Roof Ballast ---
  const gAlb = document.createElement('canvas');
  const gHgt = document.createElement('canvas');
  gAlb.width = gHgt.width = 256;
  gAlb.height = gHgt.height = 256;
  const ga = gAlb.getContext('2d');
  const gh = gHgt.getContext('2d');
  ga.fillStyle = '#121318';
  ga.fillRect(0, 0, 256, 256);
  gh.fillStyle = '#282828';
  gh.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1600; i++) {
    const x = rand() * 256;
    const y = rand() * 256;
    const rx = 1.6 + rand() * 3.2;
    const ry = 1.2 + rand() * 2.4;
    const v = 28 + Math.floor(rand() * 44);
    ga.fillStyle = `rgb(${v},${v + 1},${v + 4})`;
    ga.beginPath(); ga.ellipse(x, y, rx, ry, rand() * Math.PI, 0, Math.PI * 2); ga.fill();
    const hv = 110 + Math.floor(rand() * 130);
    gh.fillStyle = `rgb(${hv},${hv},${hv})`;
    gh.beginPath(); gh.ellipse(x, y, rx, ry, rand() * Math.PI, 0, Math.PI * 2); gh.fill();
  }

  // --- 5) Soft Procedural Contact Ambient Occlusion Decal ---
  const aoC = document.createElement('canvas');
  aoC.width = 256;
  aoC.height = 256;
  const aoCtx = aoC.getContext('2d');
  const aoGrad = aoCtx.createRadialGradient(128, 128, 18, 128, 128, 126);
  aoGrad.addColorStop(0, 'rgba(0,0,0,0.72)');
  aoGrad.addColorStop(0.55, 'rgba(0,0,0,0.34)');
  aoGrad.addColorStop(1, 'rgba(0,0,0,0)');
  aoCtx.fillStyle = aoGrad;
  aoCtx.fillRect(0, 0, 256, 256);
  const contactAOTex = new THREE.CanvasTexture(aoC);

  return {
    stoneTex: makeCanvasTex(sAlb, 2.2, 2.2, true),
    stoneNormal: heightCanvasToNormalMap(sHgt, 2.4, 2.2, 2.2),
    stoneRough: makeCanvasTex(sRgh, 2.2, 2.2, false),

    woodTex: makeCanvasTex(wAlb, 2.0, 2.0, true),
    woodNormal: heightCanvasToNormalMap(wHgt, 2.6, 2.0, 2.0),
    woodRough: makeCanvasTex(wRgh, 2.0, 2.0, false),

    roofTex: makeCanvasTex(rAlb, 2.5, 2.5, true),
    roofNormal: heightCanvasToNormalMap(rHgt, 1.4, 2.5, 2.5),
    roofRough: makeCanvasTex(rRgh, 2.5, 2.5, false),

    gravelTex: makeCanvasTex(gAlb, 4.0, 4.0, true),
    gravelNormal: heightCanvasToNormalMap(gHgt, 3.0, 4.0, 4.0),

    contactAOTex
  };
}

// Inject real-time GLSL Laser Restyle + Blueprint Grid Sweep into any shadow-receiving PBR Material
function attachRestyleShader(material, sharedUniforms, idKey, prevColorHex, nextColorHex) {
  const localU = {
    uPrevCol: { value: new THREE.Color(prevColorHex) },
    uNextCol: { value: new THREE.Color(nextColorHex) }
  };
  material.customProgramCacheKey = () => `salty_restyle_v3_${idKey}`;
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uScanY = sharedUniforms.uScanY;
    shader.uniforms.uScanWidth = sharedUniforms.uScanWidth;
    shader.uniforms.uScanGlow = sharedUniforms.uScanGlow;
    shader.uniforms.uWireMix = sharedUniforms.uWireMix;
    shader.uniforms.uPrevCol = localU.uPrevCol;
    shader.uniforms.uNextCol = localU.uNextCol;

    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
         varying vec3 vRestyleWorldPos;`
      )
      .replace(
        '#include <project_vertex>',
        `#include <project_vertex>
         vRestyleWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;`
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
         uniform float uScanY;
         uniform float uScanWidth;
         uniform float uScanGlow;
         uniform float uWireMix;
         uniform vec3 uPrevCol;
         uniform vec3 uNextCol;
         varying vec3 vRestyleWorldPos;`
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
         float rEdge = smoothstep(-0.045, 0.045, uScanY - vRestyleWorldPos.y);
         vec3 restyleAlbedo = mix(uPrevCol, uNextCol, rEdge);
         vec3 concreteCol = vec3(0.86, 0.84, 0.80);
         diffuseColor.rgb *= mix(restyleAlbedo, concreteCol, uWireMix);`
      )
      .replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
         float dScan = abs(vRestyleWorldPos.y - uScanY);
         float laserCore = smoothstep(uScanWidth, 0.0, dScan);
         float laserTail = smoothstep(uScanWidth * 3.6, 0.0, dScan) * 0.42;

         // Architectural CAD world-space grid revealed STRICTLY near the laser or in Blueprint mode
         vec3 gPos = abs(fract(vRestyleWorldPos * 4.5 - 0.5) - 0.5);
         float gLine = 1.0 - smoothstep(0.0, 0.042, min(min(gPos.x, gPos.y), gPos.z));
         float gridMask = clamp(uWireMix * 0.62 + laserTail * 1.45 * uScanGlow, 0.0, 1.0);

         vec3 hotLaser = vec3(1.0, 0.22, 0.04);
         vec3 emberEdge = vec3(1.0, 0.48, 0.16);
         totalEmissiveRadiance += hotLaser * (laserCore * 3.2 + laserTail * 0.85) * uScanGlow;
         totalEmissiveRadiance += emberEdge * gLine * gridMask * 0.82;`
      );
  };
  material.needsUpdate = true;
  return localU;
}

const RESTYLE_THEMES = [
  {
    id: 'mramor',
    label: 'ТРАВЕРТИН',
    wall: 0xe6dfd4,
    slat: 0x9b6b45,
    roof: 0x26282f,
    deck: 0xa27955,
    soffit: 0xc29265,
    accent: 0xff4a1f,
    interior: 0xffba74,
    waterRefl: 0xffe4c4
  },
  {
    id: 'kelo',
    label: 'КЕЛО ДЕРЕВО',
    wall: 0xb88f67,
    slat: 0xc8955d,
    roof: 0x22252d,
    deck: 0x8f6b4a,
    soffit: 0xd09e6b,
    accent: 0xff5a26,
    interior: 0xffc078,
    waterRefl: 0xffd7a8
  },
  {
    id: 'obsidian',
    label: 'ГРАФИТ',
    wall: 0x2f323c,
    slat: 0xa9653c,
    roof: 0x1a1d24,
    deck: 0x5c4536,
    soffit: 0xa26942,
    accent: 0xff4a1f,
    interior: 0xffa452,
    waterRefl: 0xffb380
  }
];

function easeOutExpo(x) {
  const c = Math.max(0, Math.min(1, x));
  return c === 1 ? 1 : 1 - Math.pow(2, -10 * c);
}

function easeOutCubic(x) {
  const c = Math.max(0, Math.min(1, x));
  return 1 - Math.pow(1 - c, 3);
}

export function initHeroCinema(canvas, options = {}) {
  if (!canvas || !hasWebGL()) return null;

  const onStateChange = typeof options.onStateChange === 'function' ? options.onStateChange : null;

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance'
  });
  const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
  renderer.setPixelRatio(dpr);
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.06;
  // REAL-TIME ARCHITECTURAL DAYLIGHT SHADOWS (PCFSoftShadowMap)
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  scene.environment = createArchVizEnv(renderer);

  // 50mm architectural perspective lens (tight near/far ratio = 9x sharper depth buffer, zero z-fighting!)
  const camera = new THREE.PerspectiveCamera(31, 1, 0.6, 42);
  camera.position.set(0.0, 2.35, 11.2);

  // ========================================================================
  // SUNLIT ITALIAN ARCHITECTURAL LIGHTING + DUAL SHADOW CASTERS
  // ========================================================================
  const isSmallScreen = (canvas.clientWidth || window.innerWidth) < 768;

  // 1) Bright Italian sky / warm travertine bounce hemisphere fill
  const hemiLight = new THREE.HemisphereLight(0xf2f6ff, 0xd8cec0, 1.15);
  scene.add(hemiLight);

  // 2) Main Mediterranean Afternoon Key Sun DirectionalLight (2048x2048 Soft Shadows!)
  // High-afternoon architectural sun keeps floor shadow compact, sculptural & completely unclipped
  const keyLight = new THREE.DirectionalLight(0xfff5e6, 2.95);
  keyLight.position.set(-4.0, 9.8, 4.4);
  keyLight.castShadow = true;
  const keyShadowRes = isSmallScreen ? 1024 : 2048;
  keyLight.shadow.mapSize.set(keyShadowRes, keyShadowRes);
  keyLight.shadow.camera.near = 1.5;
  keyLight.shadow.camera.far = 24.0;
  keyLight.shadow.camera.left = -6.4;
  keyLight.shadow.camera.right = 6.4;
  keyLight.shadow.camera.top = 6.4;
  keyLight.shadow.camera.bottom = -6.4;
  keyLight.shadow.bias = -0.00045;
  keyLight.shadow.normalBias = 0.025;
  scene.add(keyLight);

  // 3) Soft Mediterranean sky fill rim on the shadow side (clean architectural separation)
  const rimCool = new THREE.DirectionalLight(0xc2dcf8, 0.95);
  rimCool.position.set(7.4, 4.6, -6.2);
  scene.add(rimCool);

  // 4) Subtle warm signature terracotta bounce low on the right
  const rimHot = new THREE.PointLight(0xff6b3d, 5.5, 15, 1.7);
  rimHot.position.set(5.4, -1.2, 4.6);
  scene.add(rimHot);

  // Procedural High-Res PBR Maps (Albedo + Sobel Normal + Roughness + Contact AO)
  const maps = createArchitecturalTextures();
  const restyleUniforms = {
    uScanY: { value: 3.0 },
    uScanWidth: { value: 0.13 },
    uScanGlow: { value: 0.0 },
    uWireMix: { value: 0.0 }
  };

  // Helper to apply real-time shadows cleanly
  const setShadow = (obj, cast = true, receive = true) => {
    obj.castShadow = cast;
    obj.receiveShadow = receive;
    return obj;
  };

  // ========================================================================
  // ARCHITECTURAL PBR MATERIALS (with Normal Maps, Roughness Maps & GLSL Restyle)
  // ========================================================================
  const initTheme = RESTYLE_THEMES[0];

  const wallMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: maps.stoneTex,
    normalMap: maps.stoneNormal,
    normalScale: new THREE.Vector2(0.75, 0.75),
    roughnessMap: maps.stoneRough,
    roughness: 0.86,
    metalness: 0.10,
    envMapIntensity: 0.65
  });
  const wallRestyle = attachRestyleShader(wallMat, restyleUniforms, 'wall', initTheme.wall, initTheme.wall);

  const slatMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: maps.woodTex,
    normalMap: maps.woodNormal,
    normalScale: new THREE.Vector2(0.7, 0.7),
    roughnessMap: maps.woodRough,
    roughness: 0.68,
    metalness: 0.12,
    envMapIntensity: 0.65
  });
  const slatRestyle = attachRestyleShader(slatMat, restyleUniforms, 'slat', initTheme.slat, initTheme.slat);

  const roofMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: maps.roofTex,
    normalMap: maps.roofNormal,
    normalScale: new THREE.Vector2(0.45, 0.45),
    roughnessMap: maps.roofRough,
    roughness: 0.72,
    metalness: 0.34,
    envMapIntensity: 0.45
  });
  const roofRestyle = attachRestyleShader(roofMat, restyleUniforms, 'roof', initTheme.roof, initTheme.roof);

  const deckMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: maps.woodTex,
    normalMap: maps.woodNormal,
    normalScale: new THREE.Vector2(0.85, 0.85),
    roughnessMap: maps.woodRough,
    roughness: 0.72,
    metalness: 0.06,
    envMapIntensity: 0.55
  });
  const deckRestyle = attachRestyleShader(deckMat, restyleUniforms, 'deck', initTheme.deck, initTheme.deck);

  const soffitMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: maps.woodTex,
    normalMap: maps.woodNormal,
    normalScale: new THREE.Vector2(0.55, 0.55),
    roughness: 0.62,
    metalness: 0.05,
    envMapIntensity: 0.45
  });
  const soffitRestyle = attachRestyleShader(soffitMat, restyleUniforms, 'soffit', initTheme.soffit, initTheme.soffit);

  // Anodized matte espresso-anthracite architectural aluminum & steel
  const frameSteelMat = new THREE.MeshStandardMaterial({
    color: 0x24252b,
    metalness: 0.72,
    roughness: 0.36,
    envMapIntensity: 0.9
  });

  // Standing-seam zinc rib material (crisp satin metal)
  const seamRibMat = new THREE.MeshStandardMaterial({
    color: 0x262932,
    metalness: 0.42,
    roughness: 0.62,
    envMapIntensity: 0.45
  });

  // Honed Italian Pietra Chiaro limestone for floating site plinth
  const plinthMat = new THREE.MeshStandardMaterial({
    color: 0xd9d2c7,
    map: maps.stoneTex,
    normalMap: maps.stoneNormal,
    normalScale: new THREE.Vector2(0.65, 0.65),
    roughnessMap: maps.stoneRough,
    roughness: 0.84,
    metalness: 0.04,
    envMapIntensity: 0.45
  });

  // Warm honed Roman travertine for pool coping, planters & firepit hearth
  const copingMat = new THREE.MeshStandardMaterial({
    color: 0xc9c0b3,
    map: maps.stoneTex,
    normalMap: maps.stoneNormal,
    normalScale: new THREE.Vector2(0.55, 0.55),
    roughness: 0.76,
    metalness: 0.05,
    envMapIntensity: 0.5
  });

  // Sunlit pale-grey river-pebble gravel (Zen drainage border & flat-roof ballast)
  const gravelMat = new THREE.MeshStandardMaterial({
    color: 0xa29c93,
    map: maps.gravelTex,
    normalMap: maps.gravelNormal,
    normalScale: new THREE.Vector2(1.1, 1.1),
    roughness: 0.94,
    metalness: 0.02
  });

  // Submerged slate-azure pool basin tiles
  const poolTileMat = new THREE.MeshStandardMaterial({
    color: 0x4b778a,
    map: maps.stoneTex,
    normalMap: maps.stoneNormal,
    normalScale: new THREE.Vector2(0.45, 0.45),
    roughness: 0.40,
    metalness: 0.12
  });

  // Architectural low-iron clear glass (depthWrite: false avoids transparent sort flicker)
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xd6e4f0,
    metalness: 0.04,
    roughness: 0.04,
    transparent: true,
    opacity: 0.28,
    depthWrite: false,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
    reflectivity: 0.9,
    envMapIntensity: 1.45,
    side: THREE.DoubleSide
  });

  // Subtle frosted glass for mezzanine balustrade
  const balustradeGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0xdbe6f0,
    metalness: 0.04,
    roughness: 0.16,
    transparent: true,
    opacity: 0.28,
    depthWrite: false,
    envMapIntensity: 1.0,
    side: THREE.DoubleSide
  });

  // Warm Architectural Interior Materials
  const interiorWallMat = new THREE.MeshStandardMaterial({
    color: 0xe6ddd1,
    roughness: 0.88,
    metalness: 0.02,
    emissive: new THREE.Color(0xffb56b),
    emissiveIntensity: 0.10
  });

  const interiorOakMat = new THREE.MeshStandardMaterial({
    color: 0x9b6e47,
    map: maps.woodTex,
    normalMap: maps.woodNormal,
    normalScale: new THREE.Vector2(0.65, 0.65),
    roughness: 0.62,
    metalness: 0.04
  });

  const interiorFloorMat = new THREE.MeshStandardMaterial({
    color: 0x826349,
    map: maps.woodTex,
    normalMap: maps.woodNormal,
    normalScale: new THREE.Vector2(0.55, 0.55),
    roughness: 0.56,
    metalness: 0.05
  });

  const boucleFabricMat = new THREE.MeshStandardMaterial({
    color: 0xefe9e0,
    roughness: 0.94,
    metalness: 0.0
  });

  const darkFabricMat = new THREE.MeshStandardMaterial({
    color: 0x353331,
    roughness: 0.92,
    metalness: 0.02
  });

  const terracottaPillowMat = new THREE.MeshStandardMaterial({
    color: 0xd6512c,
    roughness: 0.86,
    metalness: 0.0
  });

  const travertineTableMat = new THREE.MeshStandardMaterial({
    color: 0xd5cbbe,
    map: maps.stoneTex,
    normalMap: maps.stoneNormal,
    normalScale: new THREE.Vector2(0.4, 0.4),
    roughness: 0.58,
    metalness: 0.04
  });

  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xd4a46a,
    metalness: 0.86,
    roughness: 0.26,
    envMapIntensity: 1.35
  });

  const rugMat = new THREE.MeshStandardMaterial({
    color: 0x8d857b,
    roughness: 0.98,
    metalness: 0.0
  });

  const volcanicRockMat = new THREE.MeshStandardMaterial({
    color: 0x2b292c,
    roughness: 0.92,
    metalness: 0.05
  });

  // Sunlit Mediterranean olive-sage foliage (sculptural architectural olive/maple trees & grasses)
  const barkMat = new THREE.MeshStandardMaterial({
    color: 0x5c5045,
    roughness: 0.92,
    metalness: 0.02
  });

  const foliageShadowMat = new THREE.MeshStandardMaterial({
    color: 0x394f39,
    roughness: 0.92,
    metalness: 0.01,
    envMapIntensity: 0.22
  });

  const foliageMat = new THREE.MeshStandardMaterial({
    color: 0x4b6349,
    roughness: 0.90,
    metalness: 0.01,
    envMapIntensity: 0.26
  });

  const foliageLightMat = new THREE.MeshStandardMaterial({
    color: 0x67825d,
    roughness: 0.88,
    metalness: 0.01,
    envMapIntensity: 0.28
  });

  const cypressMat = new THREE.MeshStandardMaterial({
    color: 0x3b523c,
    roughness: 0.90,
    metalness: 0.01,
    envMapIntensity: 0.25
  });

  const grassBladeMat = new THREE.MeshStandardMaterial({
    color: 0x58714f,
    roughness: 0.88,
    metalness: 0.0
  });

  const chromeMat = new THREE.MeshStandardMaterial({
    color: 0xe6e8ec,
    metalness: 0.92,
    roughness: 0.16,
    envMapIntensity: 1.5
  });

  const towelMat = new THREE.MeshStandardMaterial({
    color: 0xd95830,
    roughness: 0.92,
    metalness: 0.0
  });

  // Architectural Emissive Lights (subtle sunlit 2700K accents + crisp signature orange)
  const warmLedMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(0xffc88a)
  });

  const sconceGlowMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(0xffbe76)
  });

  const hotLedMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(0xff4a1f)
  });

  const stepLedMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(0xff9c52)
  });

  const fireCoreMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(0xff5e20)
  });

  const emberMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(0xff3c10)
  });

  // Soft Daylight Contact AO decal (natural grounding under furniture, steps & plinth)
  const contactAOMat = new THREE.MeshBasicMaterial({
    map: maps.contactAOTex,
    transparent: true,
    opacity: 0.34,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1
  });

  const addContactAO = (parent, w, d, x, y, z, opacityMult = 1.0) => {
    const mat = opacityMult === 1.0 ? contactAOMat : contactAOMat.clone();
    if (opacityMult !== 1.0) mat.opacity = 0.34 * opacityMult;
    const plane = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat);
    plane.rotation.x = -Math.PI / 2;
    plane.position.set(x, y, z);
    parent.add(plane);
    return plane;
  };

  // Blueprint CAD edges — INVISIBLE (opacity 0.0) in finished mode! Only ignite on Blueprint / Construct / Laser
  const wireEdgeMat = new THREE.LineBasicMaterial({
    color: 0xff5a2b,
    transparent: true,
    opacity: 0.0
  });

  const addEdges = (mesh, threshold = 24) => {
    const edges = new THREE.EdgesGeometry(mesh.geometry, threshold);
    const lines = new THREE.LineSegments(edges, wireEdgeMat);
    lines.scale.setScalar(1.002);
    mesh.add(lines);
    return lines;
  };

  // Main Rig & House Pivot
  const rig = new THREE.Group();
  scene.add(rig);

  const housePivot = new THREE.Group();
  housePivot.rotation.set(0.24, -0.58, 0);
  rig.add(housePivot);

  // Target keyLight straight onto housePivot center so shadow frustum stays tight & crisp
  keyLight.target.position.set(0, -0.1, 0);
  rig.add(keyLight.target);

  // ========================================================================
  // ARCHITECTURAL VILLA 2.0 ASSEMBLY (6 modular stages for Construct + Explode)
  // ========================================================================
  const stageSite = new THREE.Group();
  const stageDeck = new THREE.Group();
  const stageStructure = new THREE.Group();
  const stageSlats = new THREE.Group();
  const stageGlazing = new THREE.Group();
  const stageRoof = new THREE.Group();
  const stageDetails = new THREE.Group();

  housePivot.add(stageSite, stageDeck, stageStructure, stageSlats, stageGlazing, stageRoof, stageDetails);

  // ========================================================================
  // STAGE 0: Two-Tier Floating Basalt Plinth + Zen Gravel + REAL Recessed Pool
  // ========================================================================
  // Lower monolith base (sits beneath the shadow-gap reveal)
  const plinthBase = setShadow(
    new THREE.Mesh(new RoundedBoxGeometry(5.26, 0.20, 4.26, 3, 0.03), plinthMat),
    true, true
  );
  plinthBase.position.set(0.02, -1.16, 0.04);
  addEdges(plinthBase, 30);
  stageSite.add(plinthBase);

  // Recessed shadow-gap channel between plinth base & upper basalt platform
  const plinthReveal = new THREE.Mesh(new THREE.BoxGeometry(5.12, 0.05, 4.12), frameSteelMat);
  plinthReveal.position.set(0.02, -1.045, 0.04);
  stageSite.add(plinthReveal);

  // Upper honed basalt site platform carved cleanly around the 3D pool opening:
  // Total X[-2.64 .. +2.68], Z[-2.12 .. +2.20], Top Y = -0.905, Thickness = 0.14
  // Pool Cavity X[+0.38 .. +2.24], Z[+0.64 .. +1.84]
  const addSiteBlock = (w, d, cx, cz) => {
    const blk = setShadow(new THREE.Mesh(new THREE.BoxGeometry(w, 0.14, d), plinthMat), true, true);
    blk.position.set(cx, -0.975, cz);
    addEdges(blk, 32);
    stageSite.add(blk);
  };
  addSiteBlock(3.02, 4.32, -1.13, 0.04);  // Left main platform
  addSiteBlock(2.30, 2.76, 1.53, -0.74);  // Rear-right platform
  addSiteBlock(0.44, 1.56, 2.46, 1.42);   // Right pool rim platform
  addSiteBlock(1.86, 0.36, 1.31, 2.02);   // Front pool rim platform

  // Slim metallic architectural edge drip flashing around the upper site platform
  const trimFront = new THREE.Mesh(new THREE.BoxGeometry(5.34, 0.018, 0.018), frameSteelMat);
  trimFront.position.set(0.02, -0.914, 2.208);
  const trimBack = trimFront.clone(); trimBack.position.z = -2.128;
  const trimLeft = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.018, 4.34), frameSteelMat);
  trimLeft.position.set(-2.648, -0.914, 0.04);
  const trimRight = trimLeft.clone(); trimRight.position.x = 2.688;
  stageSite.add(trimFront, trimBack, trimLeft, trimRight);

  // Zen Dark-Gravel Perimeter Drainage Trenches + Floating Basalt Stepping Pavers
  const gravelLeft = setShadow(new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.016, 3.84), gravelMat), false, true);
  gravelLeft.position.set(-2.38, -0.898, -0.02);
  const gravelBack = setShadow(new THREE.Mesh(new THREE.BoxGeometry(4.92, 0.016, 0.50), gravelMat), false, true);
  gravelBack.position.set(0.04, -0.898, -1.82);
  stageSite.add(gravelLeft, gravelBack);

  for (let i = 0; i < 4; i++) {
    const paver = setShadow(new THREE.Mesh(new RoundedBoxGeometry(0.34, 0.026, 0.24, 2, 0.008), copingMat), true, true);
    paver.position.set(-2.38, -0.884, 0.92 - i * 0.44);
    stageSite.add(paver);
  }

  // REAL 3D RECESSED INFINITY POOL (X: 0.38..2.24, Z: 0.64..1.84)
  const poolFloor = setShadow(new THREE.Mesh(new THREE.BoxGeometry(1.90, 0.04, 1.24), poolTileMat), false, true);
  poolFloor.position.set(1.31, -1.14, 1.24);
  stageSite.add(poolFloor);

  // Inner tiled pool walls
  const poolWallBack = setShadow(new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.24, 0.03), poolTileMat), false, true);
  poolWallBack.position.set(1.31, -1.01, 0.65);
  const poolWallFront = poolWallBack.clone(); poolWallFront.position.z = 1.83;
  const poolWallLeft = setShadow(new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.24, 1.20), poolTileMat), false, true);
  poolWallLeft.position.set(0.39, -1.01, 1.24);
  const poolWallRight = poolWallLeft.clone(); poolWallRight.position.x = 2.23;
  stageSite.add(poolWallBack, poolWallFront, poolWallLeft, poolWallRight);

  // 3 Submerged slate pool entry steps at shallow left end (visible through translucent water!)
  for (let s = 0; s < 3; s++) {
    const subStep = setShadow(
      new THREE.Mesh(new THREE.BoxGeometry(0.15 + s * 0.14, 0.055, 1.14), poolTileMat),
      false, true
    );
    subStep.position.set(0.47 + s * 0.07, -0.965 - s * 0.055, 1.24);
    stageSite.add(subStep);
  }

  // Overhanging honed basalt pool coping border (casts crisp shadow onto water!)
  const addCoping = (w, d, cx, cz) => {
    const cp = setShadow(new THREE.Mesh(new RoundedBoxGeometry(w, 0.042, d, 2, 0.008), copingMat), true, true);
    cp.position.set(cx, -0.884, cz);
    stageSite.add(cp);
  };
  addCoping(2.12, 0.14, 1.31, 0.59);  // Rear coping
  addCoping(2.12, 0.14, 1.31, 1.89);  // Front coping
  addCoping(0.14, 1.18, 0.32, 1.24);  // Left coping
  addCoping(0.14, 1.18, 2.30, 1.24);  // Right coping

  // Underwater recessed amber LED niche strip along rear inner wall
  const poolLed = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.014, 0.012), stepLedMat);
  poolLed.position.set(1.31, -0.95, 0.67);
  stageSite.add(poolLed);

  // Photorealistic Translucent GLSL Mirror Pool Water Surface
  const waterUniforms = {
    uTime: { value: 0 },
    uLightGlow: { value: 1.0 },
    uReflectCol: { value: new THREE.Color(initTheme.waterRefl) }
  };
  const waterMesh = setShadow(
    new THREE.Mesh(
      new THREE.PlaneGeometry(1.84, 1.18),
      new THREE.ShaderMaterial({
        vertexShader: WATER_VERT,
        fragmentShader: WATER_FRAG,
        uniforms: waterUniforms,
        transparent: true,
        depthWrite: false
      })
    ),
    false, true
  );
  waterMesh.rotation.x = -Math.PI / 2;
  waterMesh.position.set(1.31, -0.916, 1.24);
  stageSite.add(waterMesh);

  // Subtle CAD Architectural Baseline Grid underneath (almost invisible in finished mode, lights up in Blueprint)
  const gridVerts = [];
  const gW = 3.25;
  const gD = 2.75;
  const gY = -1.258;
  for (let x = -3.0; x <= 3.01; x += 0.5) gridVerts.push(x, gY, -gD, x, gY, gD);
  for (let z = -2.5; z <= 2.51; z += 0.5) gridVerts.push(-gW, gY, z, gW, gY, z);
  const cadGridGeom = new THREE.BufferGeometry();
  cadGridGeom.setAttribute('position', new THREE.Float32BufferAttribute(gridVerts, 3));
  const cadGridMat = new THREE.LineBasicMaterial({ color: 0xff4a1f, transparent: true, opacity: 0.065 });
  stageSite.add(new THREE.LineSegments(cadGridGeom, cadGridMat));

  // Precision corner elevation ticks in #ff4a1f
  const tickVerts = [];
  [[-2.82, -2.28], [2.86, -2.28], [-2.82, 2.36], [2.86, 2.36]].forEach(([cx, cz]) => {
    const sx = cx > 0 ? -0.24 : 0.24;
    const sz = cz > 0 ? -0.24 : 0.24;
    tickVerts.push(cx, gY + 0.01, cz, cx + sx, gY + 0.01, cz);
    tickVerts.push(cx, gY + 0.01, cz, cx, gY + 0.01, cz + sz);
  });
  const tickGeom = new THREE.BufferGeometry();
  tickGeom.setAttribute('position', new THREE.Float32BufferAttribute(tickVerts, 3));
  stageSite.add(new THREE.LineSegments(tickGeom, new THREE.LineBasicMaterial({ color: 0xff4a1f, transparent: true, opacity: 0.52 })));

  // Soft Grounding Shadow AO directly under the floating plinth
  addContactAO(stageSite, 5.8, 4.7, 0.02, -1.252, 0.04, 1.15);

  // ========================================================================
  // STAGE 1: Thermo-Timber Terrace Deck, Floating Cantilevered Steps & Planters
  // ========================================================================
  // Recessed dark structural sub-frame creating a genuine architectural shadow-reveal beneath deck (zero overlap)
  const deckSub1 = new THREE.Mesh(new THREE.BoxGeometry(2.42, 0.06, 3.04), frameSteelMat);
  deckSub1.position.set(-0.93, -0.875, 0.04);
  const deckSub2 = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.06, 1.96), frameSteelMat);
  deckSub2.position.set(1.33, -0.875, -0.46);
  stageDeck.add(deckSub1, deckSub2);

  // Main Barnhouse Timber Deck (X: -2.21 .. +0.35, top strictly Y = -0.785 — clean 1cm seam to right deck)
  const deckMain = setShadow(new THREE.Mesh(new RoundedBoxGeometry(2.56, 0.072, 3.18, 2, 0.014), deckMat), true, true);
  deckMain.position.set(-0.93, -0.821, 0.04);
  addEdges(deckMain, 35);
  stageDeck.add(deckMain);

  // Right Poolside Timber Deck (X: +0.36 .. +2.29, zero coplanar overlap with deckMain!)
  const deckRight = setShadow(new THREE.Mesh(new RoundedBoxGeometry(1.93, 0.072, 2.08, 2, 0.014), deckMat), true, true);
  deckRight.position.set(1.325, -0.821, -0.50);
  addEdges(deckRight, 35);
  stageDeck.add(deckRight);

  // Slim matte-black aluminum perimeter fascia edge trim on the timber deck
  const deckRimFront = new THREE.Mesh(new THREE.BoxGeometry(2.56, 0.022, 0.014), frameSteelMat);
  deckRimFront.position.set(-0.93, -0.848, 1.632);
  const deckRimRight = new THREE.Mesh(new THREE.BoxGeometry(1.93, 0.022, 0.014), frameSteelMat);
  deckRimRight.position.set(1.325, -0.848, 0.542);
  stageDeck.add(deckRimFront, deckRimRight);

  // 4 Wide Floating Cantilevered Entrance Steps with dark recessed risers + warm under-tread LEDs
  for (let i = 0; i < 4; i++) {
    const stepW = 1.46 + i * 0.09;
    const stepTopY = -0.802 - i * 0.027;
    const stepZ = 1.69 + i * 0.135;

    const riser = setShadow(new THREE.Mesh(new THREE.BoxGeometry(stepW - 0.10, 0.024, 0.095), frameSteelMat), true, true);
    riser.position.set(-0.92, stepTopY - 0.022, stepZ - 0.022);
    stageDeck.add(riser);

    const tread = setShadow(new THREE.Mesh(new RoundedBoxGeometry(stepW, 0.022, 0.14, 2, 0.006), deckMat), true, true);
    tread.position.set(-0.92, stepTopY - 0.011, stepZ);
    stageDeck.add(tread);

    const led = new THREE.Mesh(new THREE.BoxGeometry(stepW - 0.14, 0.006, 0.008), stepLedMat);
    led.position.set(-0.92, stepTopY - 0.022, stepZ + 0.058);
    stageDeck.add(led);
  }
  addContactAO(stageDeck, 1.85, 0.65, -0.92, -0.901, 1.92, 0.85);

  // Recessed hollow travertine planters with zero coplanar z-fighting & crisp sculptural greenery
  const buildPlanter = (px, pz, w, d) => {
    const grp = new THREE.Group();
    const wallT = 0.042;
    const h = 0.24;
    // Solid lower plinth block (top strictly at y = 0.17, well below rim)
    const base = setShadow(new THREE.Mesh(new RoundedBoxGeometry(w, 0.17, d, 2, 0.012), copingMat), true, true);
    base.position.y = 0.085;
    grp.add(base);
    // 4 raised stone rim walls creating a real recessed planting cavity (y = 0.17 .. 0.24)
    const rimF = setShadow(new THREE.Mesh(new THREE.BoxGeometry(w, 0.072, wallT), copingMat), true, true);
    rimF.position.set(0, 0.204, d / 2 - wallT / 2);
    const rimB = rimF.clone(); rimB.position.z = -d / 2 + wallT / 2;
    const rimL = setShadow(new THREE.Mesh(new THREE.BoxGeometry(wallT, 0.072, d - wallT * 2), copingMat), true, true);
    rimL.position.set(-w / 2 + wallT / 2, 0.204, 0);
    const rimR = rimL.clone(); rimR.position.x = w / 2 - wallT / 2;
    grp.add(rimF, rimB, rimL, rimR);

    // Recessed pebble bed sitting cleanly inside the cavity (top at y = 0.205, 3.5cm below rim — zero z-fighting!)
    const soil = setShadow(new THREE.Mesh(new THREE.BoxGeometry(w - wallT * 2 - 0.008, 0.026, d - wallT * 2 - 0.008), gravelMat), false, true);
    soil.position.y = 0.192;
    grp.add(soil);

    // Sculptural Mediterranean boxwood & agave foliage (stable silhouette, no subpixel shadow shimmer)
    const bushOffsets = [
      { x: 0, z: -d * 0.22, r: Math.min(w, d) * 0.30, y: 0.26, mat: foliageMat },
      { x: 0.02, z: d * 0.18, r: Math.min(w, d) * 0.26, y: 0.25, mat: foliageLightMat },
      { x: -0.02, z: 0.0, r: Math.min(w, d) * 0.24, y: 0.29, mat: foliageLightMat }
    ];
    bushOffsets.forEach((b) => {
      const m = new THREE.Mesh(new THREE.SphereGeometry(b.r, 14, 10), b.mat);
      m.position.set(b.x, b.y, b.z);
      m.scale.set(1.0, 0.78, 1.05);
      m.castShadow = false;
      m.receiveShadow = false;
      grp.add(m);
    });

    // 8 sturdy architectural ornamental grass arches (thick enough to avoid pixel aliasing, no shadow acne)
    const bladeCount = 8;
    for (let b = 0; b < bladeCount; b++) {
      const ang = (b / bladeCount) * Math.PI * 2 + 0.35;
      const bx = Math.cos(ang) * (w * 0.14);
      const bz = Math.sin(ang) * (d * 0.22);
      const bh = 0.22 + (b % 3) * 0.055;
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(bx, 0.20, bz),
        new THREE.Vector3(bx + Math.cos(ang) * 0.055, 0.20 + bh * 0.64, bz + Math.sin(ang) * 0.055),
        new THREE.Vector3(bx + Math.cos(ang) * 0.135, 0.20 + bh, bz + Math.sin(ang) * 0.135)
      ]);
      const blade = new THREE.Mesh(new THREE.TubeGeometry(curve, 7, 0.013, 6, false), grassBladeMat);
      blade.castShadow = false;
      blade.receiveShadow = false;
      grp.add(blade);
    }
    grp.position.set(px, -0.905, pz);
    return grp;
  };
  stageDeck.add(buildPlanter(-2.36, 1.56, 0.42, 0.72));
  stageDeck.add(buildPlanter(2.46, 0.96, 0.34, 0.74));

  // Brushed stainless-steel architectural pool entry ladder on left shallow steps
  const poolLadder = new THREE.Group();
  [-0.14, 0.14].forEach((lz) => {
    const railCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.32, -0.88, 1.24 + lz),
      new THREE.Vector3(0.34, -0.62, 1.24 + lz),
      new THREE.Vector3(0.46, -0.62, 1.24 + lz),
      new THREE.Vector3(0.46, -1.06, 1.24 + lz)
    ]);
    const rail = new THREE.Mesh(new THREE.TubeGeometry(railCurve, 12, 0.011, 8, false), chromeMat);
    poolLadder.add(rail);
  });
  [-0.94, -1.02].forEach((ry) => {
    const rung = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.012, 0.28), chromeMat);
    rung.position.set(0.46, ry, 1.24);
    poolLadder.add(rung);
  });
  stageDeck.add(poolLadder);

  // 2 soft frosted architectural garden globe lanterns nestled in the left gravel walk
  [[-2.38, -0.34, 0.068], [-2.36, 0.24, 0.052]].forEach(([gx, gz, gr]) => {
    const gBase = new THREE.Mesh(new THREE.CylinderGeometry(gr * 0.65, gr * 0.72, 0.02, 12), frameSteelMat);
    gBase.position.set(gx, -0.884, gz);
    const globe = new THREE.Mesh(new THREE.SphereGeometry(gr, 14, 12), sconceGlowMat);
    globe.position.set(gx, -0.874 + gr * 0.85, gz);
    stageDeck.add(gBase, globe);
  });

  // 3 Minimalist Matte-Black Architectural Path Bollard Lights with warm ground pools
  const bollardPoolTex = createRadialGlowTexture('rgba(255, 168, 86, 0.34)', 'rgba(255, 128, 52, 0.06)');
  const bollardPoolMat = new THREE.MeshBasicMaterial({
    map: bollardPoolTex,
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    blending: THREE.AdditiveBlending
  });
  const buildBollard = (bx, bz) => {
    const grp = new THREE.Group();
    const post = setShadow(new THREE.Mesh(new THREE.BoxGeometry(0.046, 0.22, 0.046), frameSteelMat), true, true);
    post.position.y = 0.11;
    grp.add(post);
    const slot = new THREE.Mesh(new THREE.BoxGeometry(0.050, 0.028, 0.032), sconceGlowMat);
    slot.position.y = 0.185;
    grp.add(slot);
    const glowPool = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.46), bollardPoolMat);
    glowPool.rotation.x = -Math.PI / 2;
    glowPool.position.y = 0.005;
    grp.add(glowPool);
    grp.position.set(bx, -0.905, bz);
    return grp;
  };
  stageDeck.add(buildBollard(-1.90, 2.02));
  stageDeck.add(buildBollard(0.06, 2.02));
  stageDeck.add(buildBollard(2.46, 1.98));

  // ========================================================================
  // STAGE 2: True-Thickness Barnhouse Core, Rich 2-Level Interior & Right Wing
  // ========================================================================
  const barnW = 2.34;
  const barnCenterX = -0.92;
  const floorY = -0.785;
  const eaveY = 0.70;
  const peakY = 1.60;
  const wallT = 0.16;

  // Back Gable Wall (true architectural thickness = 0.16)
  const gableShape = new THREE.Shape();
  gableShape.moveTo(-barnW / 2, floorY);
  gableShape.lineTo(barnW / 2, floorY);
  gableShape.lineTo(barnW / 2, eaveY);
  gableShape.lineTo(0, peakY);
  gableShape.lineTo(-barnW / 2, eaveY);
  gableShape.closePath();

  const backGable = setShadow(
    new THREE.Mesh(new THREE.ExtrudeGeometry(gableShape, { depth: wallT, bevelEnabled: true, bevelSize: 0.006, bevelThickness: 0.006, bevelSegments: 2 }), wallMat),
    true, true
  );
  backGable.position.set(barnCenterX, 0, -1.44);
  addEdges(backGable, 24);
  stageStructure.add(backGable);

  // Left Side Wall (X = -2.01, thickness 0.16) WITH GENUINE RECESSED ARCHITECTURAL SLOT WINDOW (zero overlap with backGable!)
  const leftWallX = barnCenterX - barnW / 2 + wallT / 2;
  const wallH = eaveY - floorY;
  // Rear solid pier (Z: -1.265 .. -0.64, sits cleanly in front of backGable front face -1.274)
  const leftRearPier = setShadow(new THREE.Mesh(new THREE.BoxGeometry(wallT, wallH, 0.625), wallMat), true, true);
  leftRearPier.position.set(leftWallX, (floorY + eaveY) / 2, -0.9525);
  addEdges(leftRearPier, 26);
  // Front solid pier (Z: -0.14 .. +0.86)
  const leftFrontPier = setShadow(new THREE.Mesh(new THREE.BoxGeometry(wallT, wallH, 1.00), wallMat), true, true);
  leftFrontPier.position.set(leftWallX, (floorY + eaveY) / 2, 0.36);
  addEdges(leftFrontPier, 26);
  // Window sill wall below slot (Z: -0.64 .. -0.14, Y: floorY .. -0.52)
  const leftWinSill = setShadow(new THREE.Mesh(new THREE.BoxGeometry(wallT, 0.265, 0.50), wallMat), true, true);
  leftWinSill.position.set(leftWallX, floorY + 0.1325, -0.39);
  // Window lintel header above slot (Z: -0.64 .. -0.14, Y: +0.52 .. eaveY)
  const leftWinLintel = setShadow(new THREE.Mesh(new THREE.BoxGeometry(wallT, 0.18, 0.50), wallMat), true, true);
  leftWinLintel.position.set(leftWallX, 0.61, -0.39);
  // Deep recessed black aluminum window frame (sill, header, left/right jambs cleanly inside opening)
  const slotSillMetal = setShadow(new THREE.Mesh(new THREE.BoxGeometry(wallT + 0.026, 0.020, 0.494), frameSteelMat), true, true);
  slotSillMetal.position.set(leftWallX - 0.008, -0.508, -0.39);
  const slotFrameTop = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.026, 0.494), frameSteelMat);
  slotFrameTop.position.set(leftWallX, 0.504, -0.39);
  const slotJambRear = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.99, 0.024), frameSteelMat);
  slotJambRear.position.set(leftWallX, -0.002, -0.625);
  const slotJambFront = slotJambRear.clone();
  slotJambFront.position.z = -0.155;
  const slotGlass = new THREE.Mesh(new THREE.PlaneGeometry(0.45, 0.98), glassMat);
  slotGlass.rotation.y = -Math.PI / 2;
  slotGlass.position.set(leftWallX, -0.002, -0.39);
  stageStructure.add(leftRearPier, leftFrontPier, leftWinSill, leftWinLintel, slotSillMetal, slotFrameTop, slotJambRear, slotJambFront, slotGlass);

  // Right Upper Gable Side Wall (above right pavilion flat roof, cleanly in front of backGable)
  const rightUpperWall = setShadow(new THREE.Mesh(new THREE.BoxGeometry(wallT, 0.30, 2.125), wallMat), true, true);
  rightUpperWall.position.set(barnCenterX + barnW / 2 - wallT / 2, 0.55, -0.2025);
  addEdges(rightUpperWall, 26);
  stageStructure.add(rightUpperWall);

  // --- RICH 2-LEVEL ARCHITECTURAL INTERIOR (Visible Through Double-Height Panoramic Glass!) ---
  const intFloor = setShadow(new THREE.Mesh(new THREE.BoxGeometry(2.06, 0.022, 2.18), interiorFloorMat), false, true);
  intFloor.position.set(barnCenterX, floorY + 0.018, -0.24);
  stageStructure.add(intFloor);

  // Rear interior accent plaster backing + framed architectural artwork (strict Z clearance > 6mm)
  const intBackBacking = setShadow(new THREE.Mesh(new THREE.PlaneGeometry(2.04, 1.56), interiorWallMat), false, true);
  intBackBacking.position.set(barnCenterX, 0.0, -1.262);
  stageStructure.add(intBackBacking);

  const artFrame = setShadow(new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.66, 0.022), frameSteelMat), true, true);
  artFrame.position.set(barnCenterX + 0.18, -0.24, -1.210);
  const artCanvas = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.58, 0.010), boucleFabricMat);
  artCanvas.position.set(barnCenterX + 0.18, -0.24, -1.192);
  const artAccent = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.24, 0.008), terracottaPillowMat);
  artAccent.position.set(barnCenterX + 0.24, -0.20, -1.180);
  stageStructure.add(artFrame, artCanvas, artAccent);

  // 16 Vertical Oak Acoustic Slats lining rear feature wall (clean Z clearance from backing & art)
  for (let s = 0; s < 16; s++) {
    const sx = barnCenterX - 0.94 + (s / 15) * 1.88;
    const batten = setShadow(new THREE.Mesh(new THREE.BoxGeometry(0.042, 1.48, 0.024), interiorOakMat), true, true);
    batten.position.set(sx, -0.04, -1.242);
    stageStructure.add(batten);
  }
  // Hidden warm ceiling cove wash illuminating the acoustic slat wall
  const rearCoveLed = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.016, 0.022), warmLedMat);
  rearCoveLed.position.set(barnCenterX, 0.69, -1.215);
  stageStructure.add(rearCoveLed);

  // 2nd-Floor Mezzanine Loft Gallery (depth Z: -1.25 .. -0.20, Y = +0.11)
  const loftSlab = setShadow(new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.075, 1.05), interiorOakMat), true, true);
  loftSlab.position.set(barnCenterX, 0.11, -0.725);
  stageStructure.add(loftSlab);

  // Recessed linear warm architectural cove cleanly below mezzanine nose
  const loftLedStrip = new THREE.Mesh(new THREE.BoxGeometry(2.00, 0.014, 0.018), warmLedMat);
  loftLedStrip.position.set(barnCenterX, 0.062, -0.22);
  stageStructure.add(loftLedStrip);

  // Frameless Glass Mezzanine Balustrade + Slim Matte-Black Handrail
  const loftGlass = new THREE.Mesh(new THREE.PlaneGeometry(1.42, 0.34), balustradeGlassMat);
  loftGlass.position.set(barnCenterX + 0.30, 0.315, -0.21);
  const loftHandrail = setShadow(new THREE.Mesh(new THREE.BoxGeometry(1.44, 0.016, 0.022), frameSteelMat), true, true);
  loftHandrail.position.set(barnCenterX + 0.30, 0.49, -0.21);
  stageStructure.add(loftGlass, loftHandrail);

  // Minimalist Architectural Open Shelving Unit on Mezzanine Loft with Books, Vase & Backlit Niche
  const loftShelfGroup = new THREE.Group();
  const shelfFrameL = setShadow(new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.56, 0.14), frameSteelMat), true, true);
  shelfFrameL.position.set(-0.58, 0.28, 0);
  const shelfFrameR = shelfFrameL.clone(); shelfFrameR.position.x = 0.58;
  const shelfMidP = shelfFrameL.clone(); shelfMidP.position.x = 0.0;
  loftShelfGroup.add(shelfFrameL, shelfFrameR, shelfMidP);
  [0.01, 0.20, 0.39, 0.56].forEach((sy) => {
    const pl = setShadow(new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.018, 0.14), interiorOakMat), true, true);
    pl.position.set(0, sy, 0);
    loftShelfGroup.add(pl);
  });
  // Architectural books & ceramic sculpture on loft shelves
  const bookMats = [boucleFabricMat, terracottaPillowMat, darkFabricMat, copingMat];
  [[-0.46, 0.21, 0.09], [-0.41, 0.21, 0.11], [-0.36, 0.21, 0.08], [0.16, 0.40, 0.10], [0.21, 0.40, 0.085], [0.26, 0.40, 0.11]].forEach(([bx, by, bh], bi) => {
    const bk = new THREE.Mesh(new THREE.BoxGeometry(0.036, bh, 0.10), bookMats[bi % bookMats.length]);
    bk.position.set(bx, by + bh / 2 + 0.008, 0.005);
    loftShelfGroup.add(bk);
  });
  const loftVase = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.042, 0.11, 12), boucleFabricMat);
  loftVase.position.set(0.42, 0.265, 0.0);
  const loftShelfGlow = new THREE.Mesh(new THREE.BoxGeometry(1.08, 0.012, 0.014), warmLedMat);
  loftShelfGlow.position.set(0, 0.372, -0.05);
  loftShelfGroup.add(loftVase, loftShelfGlow);
  loftShelfGroup.position.set(barnCenterX + 0.25, 0.15, -1.12);
  stageStructure.add(loftShelfGroup);

  // Floating Cantilevered Timber Staircase climbing up the left-rear wall to Mezzanine
  for (let st = 0; st < 7; st++) {
    const tread = setShadow(new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.028, 0.13), interiorOakMat), true, true);
    tread.position.set(-1.66, -0.66 + st * 0.115, 0.10 - st * 0.14);
    stageStructure.add(tread);
  }
  // Diagonal slim steel stair stringer
  const stairLen = Math.hypot(0.84, 0.72);
  const stringer = setShadow(new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.06, stairLen), frameSteelMat), true, true);
  stringer.position.set(-1.44, -0.32, -0.32);
  stringer.rotation.x = Math.atan2(0.72, 0.84);
  stageStructure.add(stringer);

  // TRUE RECESSED ARCHITECTURAL FIREPLACE (Hollow cavity, travertine bench, logs & living flames — ZERO z-fighting!)
  const fpGroup = new THREE.Group();
  // Travertine hearth bench sitting cleanly on interior floor (Y: -0.752 .. -0.62)
  const fpBench = setShadow(new THREE.Mesh(new RoundedBoxGeometry(0.36, 0.132, 0.54, 2, 0.010), copingMat), true, true);
  fpBench.position.set(-1.74, -0.686, 0.26);
  // Real hollow firebox walls (Y: -0.62 .. -0.34)
  const fpBackBox = setShadow(new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.28, 0.44), frameSteelMat), true, true);
  fpBackBox.position.set(-1.865, -0.48, 0.26);
  const fpSideRear = setShadow(new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.28, 0.065), plinthMat), true, true);
  fpSideRear.position.set(-1.715, -0.48, 0.0725);
  const fpSideFront = fpSideRear.clone();
  fpSideFront.position.z = 0.4475;
  // Slim matte-black steel hearth trim lining top & bottom of the open firebox
  const fpTrimBot = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.016, 0.305), frameSteelMat);
  fpTrimBot.position.set(-1.72, -0.612, 0.26);
  const fpTrimTop = fpTrimBot.clone();
  fpTrimTop.position.y = -0.348;
  // Upper honed-stone chimney breast (Y: -0.34 .. +1.23)
  const fpUpperTower = setShadow(new THREE.Mesh(new THREE.BoxGeometry(0.30, 1.57, 0.44), plinthMat), true, true);
  fpUpperTower.position.set(-1.76, 0.445, 0.26);
  // Subtle dark brass flue collar line around chimney breast
  const fpAccentBand = new THREE.Mesh(new THREE.BoxGeometry(0.312, 0.016, 0.452), frameSteelMat);
  fpAccentBand.position.set(-1.76, -0.332, 0.26);
  // Glowing ember bed & miniature logs nestled cleanly INSIDE the open recess (zero coplanar contact!)
  const fpEmbers = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.022, 0.24), emberMat);
  fpEmbers.position.set(-1.73, -0.592, 0.26);
  [-0.055, 0.055].forEach((lz, li) => {
    const fLog = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.016, 0.14, 7), volcanicRockMat);
    fLog.rotation.x = Math.PI / 2 + (li === 0 ? 0.22 : -0.25);
    fLog.rotation.z = li === 0 ? 0.18 : -0.15;
    fLog.position.set(-1.72, -0.570, 0.26 + lz);
    fpGroup.add(fLog);
  });
  const innerFireFlame = new THREE.Group();
  innerFireFlame.position.set(-1.72, -0.56, 0.26);
  const if1 = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.13, 7), fireCoreMat);
  if1.position.set(0, 0.05, 0);
  const if2 = new THREE.Mesh(new THREE.ConeGeometry(0.026, 0.10, 6), warmLedMat);
  if2.position.set(0.012, 0.038, 0.052);
  const if3 = new THREE.Mesh(new THREE.ConeGeometry(0.024, 0.095, 6), fireCoreMat);
  if3.position.set(-0.008, 0.035, -0.054);
  innerFireFlame.add(if1, if2, if3);
  fpGroup.add(fpBench, fpBackBox, fpSideRear, fpSideFront, fpTrimBot, fpTrimTop, fpUpperTower, fpAccentBand, fpEmbers, innerFireFlame);
  stageStructure.add(fpGroup);

  // Living Room Woven Area Rug (clean 8mm clearance above interior floor)
  const areaRug = setShadow(new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.012, 1.12), rugMat), false, true);
  areaRug.position.set(-0.76, floorY + 0.042, 0.18);
  stageStructure.add(areaRug);

  // HOLLOW Architectural Steel Firewood Alcove with visible stacked oak logs & bright cut ends
  const woodRackGroup = new THREE.Group();
  const wrW = 0.16, wrH = 0.42, wrD = 0.42, wrT = 0.016;
  const wrBot = setShadow(new THREE.Mesh(new THREE.BoxGeometry(wrW, wrT, wrD), frameSteelMat), true, true);
  wrBot.position.y = wrT / 2;
  const wrTop = wrBot.clone(); wrTop.position.y = wrH - wrT / 2;
  const wrSideL = setShadow(new THREE.Mesh(new THREE.BoxGeometry(wrW, wrH - wrT * 2, wrT), frameSteelMat), true, true);
  wrSideL.position.set(0, wrH / 2, -wrD / 2 + wrT / 2);
  const wrSideR = wrSideL.clone(); wrSideR.position.z = wrD / 2 - wrT / 2;
  const wrBack = setShadow(new THREE.Mesh(new THREE.BoxGeometry(wrT, wrH - wrT * 2, wrD - wrT * 2), frameSteelMat), true, true);
  wrBack.position.set(-wrW / 2 + wrT / 2, wrH / 2, 0);
  woodRackGroup.add(wrBot, wrTop, wrSideL, wrSideR, wrBack);
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 3; col++) {
      const logZ = -0.125 + col * 0.118 + (row % 2) * 0.022;
      const logY = 0.056 + row * 0.088;
      const log = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.034, 0.132, 8), barkMat);
      log.rotation.z = Math.PI / 2;
      log.position.set(0.008, logY, logZ);
      const cutEnd = new THREE.Mesh(new THREE.CircleGeometry(0.028, 8), interiorOakMat);
      cutEnd.rotation.y = Math.PI / 2;
      cutEnd.position.set(0.076, logY, logZ);
      woodRackGroup.add(log, cutEnd);
    }
  }
  woodRackGroup.position.set(-1.90, floorY, 1.06);
  stageStructure.add(woodRackGroup);

  // L-shaped Sectional Sofa (sculpted multi-cushion bouclé)
  const sofaGroup = new THREE.Group();
  const sBaseMain = setShadow(new THREE.Mesh(new RoundedBoxGeometry(1.06, 0.10, 0.42, 2, 0.02), frameSteelMat), true, true);
  sBaseMain.position.set(0, 0.06, 0);
  const sBaseChaise = setShadow(new THREE.Mesh(new RoundedBoxGeometry(0.42, 0.10, 0.72, 2, 0.02), frameSteelMat), true, true);
  sBaseChaise.position.set(0.32, 0.06, 0.15);
  sofaGroup.add(sBaseMain, sBaseChaise);
  for (let c = 0; c < 3; c++) {
    const cush = setShadow(new THREE.Mesh(new RoundedBoxGeometry(0.33, 0.095, 0.37, 3, 0.03), boucleFabricMat), true, true);
    cush.position.set(-0.34 + c * 0.34, 0.145, 0.01);
    const backC = setShadow(new THREE.Mesh(new RoundedBoxGeometry(0.32, 0.18, 0.095, 3, 0.03), boucleFabricMat), true, true);
    backC.position.set(-0.34 + c * 0.34, 0.24, -0.155);
    backC.rotation.x = -0.14;
    sofaGroup.add(cush, backC);
  }
  const chaiseCush = setShadow(new THREE.Mesh(new RoundedBoxGeometry(0.38, 0.095, 0.34, 3, 0.03), boucleFabricMat), true, true);
  chaiseCush.position.set(0.32, 0.145, 0.35);
  const pillow1 = setShadow(new THREE.Mesh(new RoundedBoxGeometry(0.14, 0.13, 0.06, 3, 0.025), terracottaPillowMat), true, true);
  pillow1.position.set(-0.40, 0.22, -0.07);
  pillow1.rotation.set(-0.2, 0.35, 0.15);
  const pillow2 = setShadow(new THREE.Mesh(new RoundedBoxGeometry(0.13, 0.12, 0.055, 3, 0.025), darkFabricMat), true, true);
  pillow2.position.set(0.36, 0.22, -0.07);
  pillow2.rotation.set(-0.18, -0.4, -0.12);
  sofaGroup.add(chaiseCush, pillow1, pillow2);
  sofaGroup.position.set(-0.62, floorY + 0.034, -0.04);
  stageStructure.add(sofaGroup);

  // Low Sculptural Travertine Coffee Table + Glowing Ceramic Table Lamp + Art Book Stack
  const coffeeTop = setShadow(new THREE.Mesh(new RoundedBoxGeometry(0.56, 0.045, 0.38, 2, 0.014), travertineTableMat), true, true);
  coffeeTop.position.set(-0.88, floorY + 0.18, 0.44);
  const coffeeLeg = setShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.14, 16), travertineTableMat), true, true);
  coffeeLeg.position.set(-0.88, floorY + 0.09, 0.44);
  const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 0.07, 12), brassMat);
  lampBase.position.set(-0.74, floorY + 0.238, 0.42);
  const lampShade = new THREE.Mesh(new THREE.SphereGeometry(0.052, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.65), sconceGlowMat);
  lampShade.position.set(-0.74, floorY + 0.278, 0.42);
  const tableBook = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.016, 0.11), darkFabricMat);
  tableBook.position.set(-1.00, floorY + 0.212, 0.47);
  tableBook.rotation.y = 0.22;
  const tableBowl = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.032, 0.026, 14), terracottaPillowMat);
  tableBowl.position.set(-0.96, floorY + 0.216, 0.35);
  stageStructure.add(coffeeTop, coffeeLeg, lampBase, lampShade, tableBook, tableBowl);

  // Designer Brass Arc Floor Lamp beside sofa + Potted Indoor Olive Tree by panoramic glass
  const arcBase = setShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.074, 0.042, 16), copingMat), true, true);
  arcBase.position.set(-0.12, floorY + 0.052, -0.14);
  const arcCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.12, floorY + 0.07, -0.14),
    new THREE.Vector3(-0.10, floorY + 0.56, -0.12),
    new THREE.Vector3(-0.22, floorY + 0.72, 0.02),
    new THREE.Vector3(-0.34, floorY + 0.66, 0.14)
  ]);
  const arcStem = new THREE.Mesh(new THREE.TubeGeometry(arcCurve, 14, 0.007, 8, false), brassMat);
  const arcDome = new THREE.Mesh(new THREE.SphereGeometry(0.055, 14, 10), sconceGlowMat);
  arcDome.position.set(-0.34, floorY + 0.62, 0.14);
  stageStructure.add(arcBase, arcStem, arcDome);

  const indoorPot = setShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.092, 0.074, 0.17, 14), copingMat), true, true);
  indoorPot.position.set(-0.04, floorY + 0.115, 0.56);
  const indoorTrunk = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.016, 0.36, 8), barkMat);
  indoorTrunk.position.set(-0.04, floorY + 0.34, 0.56);
  const indoorCrown1 = new THREE.Mesh(new THREE.SphereGeometry(0.115, 12, 10), foliageMat);
  indoorCrown1.position.set(-0.04, floorY + 0.54, 0.56);
  const indoorCrown2 = new THREE.Mesh(new THREE.SphereGeometry(0.088, 12, 10), foliageLightMat);
  indoorCrown2.position.set(-0.09, floorY + 0.48, 0.53);
  stageStructure.add(indoorPot, indoorTrunk, indoorCrown1, indoorCrown2);

  // Designer Suspended Linear Brass-and-Black Architectural Chandelier in Double-Height Peak
  const chandBar = setShadow(new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.028, 0.036), brassMat), true, false);
  chandBar.position.set(barnCenterX, 0.78, 0.24);
  const chandGlow = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.012, 0.024), warmLedMat);
  chandGlow.position.set(barnCenterX, 0.764, 0.24);
  [-0.42, 0.42].forEach((cx) => {
    const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.72, 6), frameSteelMat);
    cable.position.set(barnCenterX + cx, 1.14, 0.24);
    stageStructure.add(cable);
  });
  stageStructure.add(chandBar, chandGlow);

  // --- SIGNATURE FRONT FACHWERK COLONNADE (with structural steel base shoes + wall sconces!) ---
  const roofYAtX = (localX) => peakY - (Math.abs(localX) / (barnW / 2)) * (peakY - eaveY);
  const portalXs = [-1.09, -0.39, 0.39, 1.09];
  portalXs.forEach((lx, idx) => {
    const topY = roofYAtX(lx) - 0.03;
    const h = topY - floorY;
    const post = setShadow(new THREE.Mesh(new THREE.BoxGeometry(0.092, h, 0.092), frameSteelMat), true, true);
    post.position.set(barnCenterX + lx, floorY + h / 2, 1.34);
    addEdges(post, 30);
    stageStructure.add(post);

    // Structural bolted steel anchor shoe at column base
    const shoe = setShadow(new THREE.Mesh(new THREE.BoxGeometry(0.145, 0.042, 0.145), copingMat), true, true);
    shoe.position.set(barnCenterX + lx, floorY + 0.021, 1.34);
    stageStructure.add(shoe);

    // Architectural Up/Down Wall Sconce Cylinder (`bra`) on outer portal columns
    if (idx === 0 || idx === 3) {
      const sconceBody = setShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.15, 14), frameSteelMat), true, true);
      sconceBody.position.set(barnCenterX + lx, -0.02, 1.408);
      const capTop = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.012, 12), sconceGlowMat);
      capTop.position.set(barnCenterX + lx, 0.058, 1.408);
      const capBot = capTop.clone();
      capBot.position.y = -0.098;
      stageStructure.add(sconceBody, capTop, capBot);
    }
  });

  // Front horizontal portal tie-beam + side eaves beams + architectural corner knee-braces
  const portalBeam = setShadow(new THREE.Mesh(new THREE.BoxGeometry(barnW + 0.08, 0.095, 0.098), frameSteelMat), true, true);
  portalBeam.position.set(barnCenterX, eaveY - 0.06, 1.34);
  stageStructure.add(portalBeam);

  [-1.09, 1.09].forEach((lx) => {
    const tie = setShadow(new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.095, 0.56), frameSteelMat), true, true);
    tie.position.set(barnCenterX + lx, eaveY - 0.06, 1.08);
    stageStructure.add(tie);
  });

  // --- RIGHT PAVILION: Modern Flat-Roof Dining/Lounge Wing (clean corners, zero wall overlap!) ---
  const wingBackWall = setShadow(new THREE.Mesh(new THREE.BoxGeometry(1.875, 1.20, 0.16), wallMat), true, true);
  wingBackWall.position.set(1.1925, -0.185, -1.32);
  addEdges(wingBackWall, 24);
  stageStructure.add(wingBackWall);

  const wingSideWall = setShadow(new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.20, 0.955), wallMat), true, true);
  wingSideWall.position.set(2.05, -0.185, -0.7575);
  addEdges(wingSideWall, 24);
  stageStructure.add(wingSideWall);

  // Wing Interior Oak Floor + Minimalist Kitchen/Bar Feature Wall + Dining Table & 4 Chairs
  const wingFloor = setShadow(new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.022, 1.14), interiorFloorMat), false, true);
  wingFloor.position.set(1.12, floorY + 0.018, -0.70);
  stageStructure.add(wingFloor);

  // Fluted dark cabinetry & illuminated warm marble backsplash strip along back wall
  const cabLow = setShadow(new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.34, 0.24), frameSteelMat), true, true);
  cabLow.position.set(1.10, floorY + 0.18, -1.10);
  const cabTop = setShadow(new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.38, 0.20), interiorOakMat), true, true);
  cabTop.position.set(1.10, floorY + 0.88, -1.12);
  const backsplash = new THREE.Mesh(new THREE.BoxGeometry(1.54, 0.28, 0.02), travertineTableMat);
  backsplash.position.set(1.10, floorY + 0.50, -1.21);
  const cabLed = new THREE.Mesh(new THREE.BoxGeometry(1.50, 0.012, 0.015), warmLedMat);
  cabLed.position.set(1.10, floorY + 0.68, -1.04);
  stageStructure.add(cabLow, cabTop, backsplash, cabLed);

  // Sculptural Dark-Stone Dining Table + 4 Minimalist Chairs + Linear Pendant
  const dTableTop = setShadow(new THREE.Mesh(new RoundedBoxGeometry(0.92, 0.036, 0.48, 2, 0.01), travertineTableMat), true, true);
  dTableTop.position.set(1.08, floorY + 0.33, -0.58);
  const dLeg1 = setShadow(new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.30, 0.32), frameSteelMat), true, true);
  dLeg1.position.set(0.76, floorY + 0.16, -0.58);
  const dLeg2 = dLeg1.clone(); dLeg2.position.x = 1.40;
  stageStructure.add(dTableTop, dLeg1, dLeg2);

  [0.88, 1.28].forEach((cx) => {
    [-0.86, -0.30].forEach((cz) => {
      const seat = setShadow(new THREE.Mesh(new RoundedBoxGeometry(0.20, 0.035, 0.20, 2, 0.01), darkFabricMat), true, true);
      seat.position.set(cx, floorY + 0.20, cz);
      const back = setShadow(new THREE.Mesh(new RoundedBoxGeometry(0.20, 0.19, 0.032, 2, 0.01), interiorOakMat), true, true);
      back.position.set(cx, floorY + 0.30, cz + (cz < -0.58 ? -0.09 : 0.09));
      stageStructure.add(seat, back);
    });
  });

  // Trio of sculptural brass pendant lamps over the dining table
  [0.82, 1.08, 1.34].forEach((px) => {
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.28, 6), frameSteelMat);
    cord.position.set(px, 0.24, -0.58);
    const dome = setShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.048, 0.055, 12), brassMat), true, false);
    dome.position.set(px, 0.10, -0.58);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.022, 10, 8), warmLedMat);
    bulb.position.set(px, 0.072, -0.58);
    stageStructure.add(cord, dome, bulb);
  });

  // Cantilever steel corner post by poolside deck with anchor base shoe
  const wingCornerPost = setShadow(new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.20, 0.08), frameSteelMat), true, true);
  wingCornerPost.position.set(2.07, -0.185, 0.44);
  const wingCornerShoe = setShadow(new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.038, 0.13), copingMat), true, true);
  wingCornerShoe.position.set(2.07, floorY + 0.019, 0.44);
  stageStructure.add(wingCornerPost, wingCornerShoe);

  // ========================================================================
  // STAGE 2B: Cascading Vertical Architectural Slats + SHADOW-CASTING PERGOLA
  // ========================================================================
  const slatMeshes = [];

  // 12 Vertical architectural cedar slats wrapping right exterior wall
  for (let i = 0; i < 12; i++) {
    const slat = setShadow(new THREE.Mesh(new THREE.BoxGeometry(0.042, 1.18, 0.068), slatMat), true, true);
    const zPos = -1.24 + i * 0.096;
    const baseY = -0.185;
    slat.position.set(2.16, baseY, zPos);
    slat.userData.baseY = baseY;
    slat.userData.delay = i / 28;
    stageSlats.add(slat);
    slatMeshes.push(slat);
  }

  // 6 Vertical architectural privacy louvers along left front terrace
  for (let i = 0; i < 6; i++) {
    const slat = setShadow(new THREE.Mesh(new THREE.BoxGeometry(0.04, 1.44, 0.065), slatMat), true, true);
    const zPos = 0.24 + i * 0.145;
    slat.position.set(-2.12, -0.06, zPos);
    slat.userData.baseY = -0.06;
    slat.userData.delay = (12 + i) / 28;
    stageSlats.add(slat);
    slatMeshes.push(slat);
  }

  // SHOWSTOPPER: Cantilevered Architectural Pergola Frame + 9 Shadow-Casting Louver Blades
  // Extends forward over poolside terrace & mirror pool edge (Z: -0.04 .. +0.72, Y = +0.40)
  // Throws razor-sharp parallel architectural shadows across the timber deck, lounge chairs & water!
  const pergSideL = setShadow(new THREE.Mesh(new THREE.BoxGeometry(0.064, 0.084, 0.78), frameSteelMat), true, true);
  pergSideL.position.set(0.30, 0.40, 0.34);
  const pergSideR = setShadow(new THREE.Mesh(new THREE.BoxGeometry(0.064, 0.084, 0.78), frameSteelMat), true, true);
  pergSideR.position.set(2.07, 0.40, 0.34);
  const pergFrontBeam = setShadow(new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.084, 0.064), frameSteelMat), true, true);
  pergFrontBeam.position.set(1.185, 0.40, 0.71);
  stageSlats.add(pergSideL, pergSideR, pergFrontBeam);

  for (let p = 0; p < 9; p++) {
    const pz = 0.02 + p * 0.082;
    const blade = setShadow(new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.062, 0.024), slatMat), true, true);
    blade.position.set(1.185, 0.405, pz);
    blade.userData.baseY = 0.405;
    blade.userData.delay = (18 + p) / 27;
    stageSlats.add(blade);
    slatMeshes.push(blade);
  }

  // Delicate warm evening café string lights tucked beneath pergola front beam
  for (let gl = 0; gl < 7; gl++) {
    const gx = 0.44 + (gl / 6) * 1.48;
    const sag = Math.sin((gl / 6) * Math.PI) * 0.045;
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.014, 8, 6), sconceGlowMat);
    bulb.position.set(gx, 0.345 - sag, 0.67);
    stageSlats.add(bulb);
  }

  // ========================================================================
  // STAGE 3: Curtain-Wall Panoramic Glazing, Recessed Mullions & Sliding Door
  // (Glass panes castShadow=false so warm interior SpotLight shines through mullions onto terrace!)
  // ========================================================================
  const frontGlassShape = new THREE.Shape();
  frontGlassShape.moveTo(-barnW / 2 + 0.09, floorY + 0.02);
  frontGlassShape.lineTo(barnW / 2 - 0.09, floorY + 0.02);
  frontGlassShape.lineTo(barnW / 2 - 0.09, eaveY - 0.02);
  frontGlassShape.lineTo(0, peakY - 0.07);
  frontGlassShape.lineTo(-barnW / 2 + 0.09, eaveY - 0.02);
  frontGlassShape.closePath();

  const frontGlass = new THREE.Mesh(new THREE.ShapeGeometry(frontGlassShape), glassMat);
  frontGlass.position.set(barnCenterX, 0, 0.85);
  stageGlazing.add(frontGlass);

  // Deep black anodized aluminum mullions & transoms (castShadow=true for real mullion shadows on deck!)
  [-1.08, -0.39, 0.39, 1.08].forEach((lx) => {
    const topY = roofYAtX(lx) - 0.05;
    const h = topY - floorY;
    const mul = setShadow(new THREE.Mesh(new THREE.BoxGeometry(0.044, h, 0.068), frameSteelMat), true, true);
    mul.position.set(barnCenterX + lx, floorY + h / 2, 0.86);
    stageGlazing.add(mul);
  });
  const transom1 = setShadow(new THREE.Mesh(new THREE.BoxGeometry(barnW - 0.14, 0.048, 0.068), frameSteelMat), true, true);
  transom1.position.set(barnCenterX, 0.11, 0.86);
  const transom2 = setShadow(new THREE.Mesh(new THREE.BoxGeometry(barnW - 0.14, 0.048, 0.068), frameSteelMat), true, true);
  transom2.position.set(barnCenterX, eaveY - 0.04, 0.86);
  const floorTrack = new THREE.Mesh(new THREE.BoxGeometry(barnW - 0.14, 0.022, 0.085), frameSteelMat);
  floorTrack.position.set(barnCenterX, floorY + 0.011, 0.86);
  stageGlazing.add(transom1, transom2, floorTrack);

  // Subtle vertical brushed-brass architectural pull handle on central sliding terrace door
  const doorHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.30, 8), brassMat);
  doorHandle.position.set(barnCenterX + 0.32, -0.36, 0.905);
  stageGlazing.add(doorHandle);

  // Right Pavilion Corner Panoramic Sliding Glass (Z = -0.14, facing poolside deck & mirror pool)
  const wingFrontGlass = new THREE.Mesh(new THREE.PlaneGeometry(1.82, 1.18), glassMat);
  wingFrontGlass.position.set(1.14, -0.19, -0.14);
  const wingRightGlass = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 1.18), glassMat);
  wingRightGlass.rotation.y = Math.PI / 2;
  wingRightGlass.position.set(2.04, -0.19, -0.22);
  stageGlazing.add(wingFrontGlass, wingRightGlass);

  [0.26, 0.86, 1.46, 2.04].forEach((gx) => {
    const mul = setShadow(new THREE.Mesh(new THREE.BoxGeometry(0.036, 1.20, 0.056), frameSteelMat), true, true);
    mul.position.set(gx, -0.185, -0.135);
    stageGlazing.add(mul);
  });
  const wingTrackTop = setShadow(new THREE.Mesh(new THREE.BoxGeometry(1.84, 0.04, 0.062), frameSteelMat), true, true);
  wingTrackTop.position.set(1.15, 0.39, -0.135);
  stageGlazing.add(wingTrackTop);

  // ========================================================================
  // STAGE 4: Precision Standing-Seam Gable Roof, Gutters, Downspouts,
  //          Parapet Flat Roof with Ballast Gravel & Glowing Glass Skylight
  // ========================================================================
  const slopeAngle = Math.atan2(peakY - eaveY, barnW / 2);
  const slopeLen = Math.hypot(barnW / 2 + 0.34, peakY - eaveY + 0.25);
  const roofDepth = 3.24; // generous front terrace & rear eaves overhang
  const roofCenterZ = 0.02;

  [-1, 1].forEach((dir) => {
    const slopePivot = new THREE.Group();
    slopePivot.position.set(barnCenterX, peakY + 0.07, roofCenterZ);
    slopePivot.rotation.z = -dir * slopeAngle;

    // Thick matte standing-seam zinc roof plate
    const roofPlate = setShadow(new THREE.Mesh(new THREE.BoxGeometry(slopeLen, 0.088, roofDepth), roofMat), true, true);
    roofPlate.position.set(dir * (slopeLen / 2 - 0.03), 0.022, 0);
    addEdges(roofPlate, 28);
    slopePivot.add(roofPlate);

    // Warm grooved cedar underside soffit (catches warm bounce light from living room!)
    const soffitPlate = setShadow(new THREE.Mesh(new THREE.BoxGeometry(slopeLen - 0.06, 0.032, roofDepth - 0.06), soffitMat), false, true);
    soffitPlate.position.set(dir * (slopeLen / 2 - 0.03), -0.034, 0);
    slopePivot.add(soffitPlate);

    // Crisp architectural metal fascia / verge flashing along front & back gable edges
    const frontVerge = setShadow(new THREE.Mesh(new THREE.BoxGeometry(slopeLen + 0.02, 0.132, 0.032), frameSteelMat), true, true);
    frontVerge.position.set(dir * (slopeLen / 2 - 0.03), 0.012, roofDepth / 2 + 0.008);
    const backVerge = frontVerge.clone();
    backVerge.position.z = -roofDepth / 2 - 0.008;
    slopePivot.add(frontVerge, backVerge);

    // 17 fine-scale realistic 3D standing-seam ribs along each slope
    for (let s = 0; s < 17; s++) {
      const sz = -roofDepth / 2 + 0.09 + (s / 16) * (roofDepth - 0.18);
      const rib = setShadow(new THREE.Mesh(new THREE.BoxGeometry(slopeLen - 0.03, 0.024, 0.015), seamRibMat), true, true);
      rib.position.set(dir * (slopeLen / 2 - 0.03), 0.076, sz);
      slopePivot.add(rib);
    }

    // 6 exposed architectural rafters tucked beneath the front terrace overhang
    for (let r = 0; r < 6; r++) {
      const rz = 0.88 + r * 0.135;
      const rafter = setShadow(new THREE.Mesh(new THREE.BoxGeometry(slopeLen - 0.16, 0.056, 0.038), frameSteelMat), true, true);
      rafter.position.set(dir * (slopeLen / 2 - 0.05), -0.068, rz);
      slopePivot.add(rafter);
    }

    // Real architectural box rain gutter running cleanly along the eave edge
    const gutter = setShadow(new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.062, roofDepth + 0.04), frameSteelMat), true, true);
    gutter.position.set(dir * (slopeLen - 0.01), -0.022, 0);
    slopePivot.add(gutter);

    // Architectural twin-rail snow guards along lower slope edge for realistic scale
    [0.098, 0.132].forEach((sy) => {
      const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, roofDepth - 0.28, 6), frameSteelMat);
      rail.rotation.x = Math.PI / 2;
      rail.position.set(dir * (slopeLen - 0.34), sy, 0);
      slopePivot.add(rail);
    });
    for (let br = 0; br < 5; br++) {
      const bz = -roofDepth / 2 + 0.34 + (br / 4) * (roofDepth - 0.68);
      const bracket = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.066, 0.014), frameSteelMat);
      bracket.position.set(dir * (slopeLen - 0.34), 0.104, bz);
      slopePivot.add(bracket);
    }

    // Recessed warm architectural linear LED tucked smoothly inside eave overhang
    const eaveLed = new THREE.Mesh(new THREE.BoxGeometry(0.015, 0.012, roofDepth - 0.22), hotLedMat);
    eaveLed.position.set(dir * (slopeLen - 0.14), -0.052, 0);
    slopePivot.add(eaveLed);

    stageRoof.add(slopePivot);
  });

  // Folded architectural metal ridge cap along the gable peak
  const ridgeCap = setShadow(new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.068, roofDepth + 0.04), frameSteelMat), true, true);
  ridgeCap.position.set(barnCenterX, peakY + 0.115, roofCenterZ);
  stageRoof.add(ridgeCap);

  // Real matte-black vertical rainwater downspout with brackets, upper elbow & bottom discharge spout
  const dsElbow = setShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.34, 10), frameSteelMat), true, true);
  dsElbow.position.set(-2.16, 0.56, 1.38);
  dsElbow.rotation.z = -0.58;
  const dsPipe = setShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 1.34, 10), frameSteelMat), true, true);
  dsPipe.position.set(-2.06, -0.21, 1.38);
  const dsOut = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.14, 10), frameSteelMat);
  dsOut.position.set(-2.10, -0.86, 1.38);
  dsOut.rotation.z = 0.85;
  [-0.64, -0.18, 0.28].forEach((by) => {
    const clamp = new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.018, 0.056), frameSteelMat);
    clamp.position.set(-2.05, by, 1.38);
    stageRoof.add(clamp);
  });
  stageRoof.add(dsElbow, dsPipe, dsOut);

  // Matte-Black Steel Architectural Chimney Flue aligned cleanly above interior fireplace breast (-1.76, 0.26)
  const chimney = setShadow(new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.96, 0.24), frameSteelMat), true, true);
  chimney.position.set(-1.74, 1.44, 0.24);
  addEdges(chimney, 30);
  const chimneyCollar = setShadow(new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.05, 0.32), copingMat), true, true);
  chimneyCollar.position.set(-1.74, 1.02, 0.24);
  const chimneyCap = setShadow(new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.032, 0.32), frameSteelMat), true, true);
  chimneyCap.position.set(-1.74, 1.97, 0.24);
  // 4 corner standoffs holding the floating chimney rain cap
  [[-0.10, -0.10], [0.10, -0.10], [-0.10, 0.10], [0.10, 0.10]].forEach(([sx, sz]) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.06, 0.016), frameSteelMat);
    leg.position.set(-1.74 + sx, 1.94, 0.24 + sz);
    stageRoof.add(leg);
  });
  stageRoof.add(chimney, chimneyCollar, chimneyCap);

  // --- RIGHT PAVILION ARCHITECTURAL FLAT ROOF (Raised Parapet + Gravel Ballast + Glowing Skylight!) ---
  // Structural deck slab + warm wood underside soffit
  const wingSlab = setShadow(new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.10, 1.50), roofMat), true, true);
  wingSlab.position.set(1.18, 0.44, -0.70);
  addEdges(wingSlab, 28);
  const wingSoffit = setShadow(new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.028, 1.44), soffitMat), false, true);
  wingSoffit.position.set(1.18, 0.382, -0.70);
  stageRoof.add(wingSlab, wingSoffit);

  // Raised perimeter parapet walls (clean non-overlapping corners!)
  const addParapet = (w, d, cx, cz) => {
    const par = setShadow(new THREE.Mesh(new THREE.BoxGeometry(w, 0.12, d), roofMat), true, true);
    par.position.set(cx, 0.54, cz);
    const cap = setShadow(new THREE.Mesh(new THREE.BoxGeometry(w + 0.012, 0.022, d + 0.012), frameSteelMat), true, true);
    cap.position.set(cx, 0.611, cz);
    stageRoof.add(par, cap);
  };
  addParapet(2.06, 0.10, 1.18, -1.40);  // Rear parapet (Z: -1.45 .. -1.35)
  addParapet(2.06, 0.10, 1.18, 0.00);   // Front parapet (Z: -0.05 .. +0.05)
  addParapet(0.10, 1.28, 2.16, -0.70);  // Right parapet (Z: -1.34 .. -0.06 — clean corner clearance)

  // Recessed dark gravel ballast roof membrane inside the parapet walls
  const roofGravel = setShadow(new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.022, 1.26), gravelMat), false, true);
  roofGravel.position.set(1.16, 0.502, -0.70);
  stageRoof.add(roofGravel);

  // TRUE HOLLOW ARCHITECTURAL FRAMED GLASS SKYLIGHT (4 frame rails + recessed warm glow bed + elevated glass, ZERO z-fighting!)
  const skW = 0.96, skD = 0.64, skT = 0.052;
  const skFront = setShadow(new THREE.Mesh(new THREE.BoxGeometry(skW, 0.072, skT), frameSteelMat), true, true);
  skFront.position.set(1.14, 0.548, -0.68 + skD / 2 - skT / 2);
  const skBack = skFront.clone(); skBack.position.z = -0.68 - skD / 2 + skT / 2;
  const skLeft = setShadow(new THREE.Mesh(new THREE.BoxGeometry(skT, 0.072, skD - skT * 2), frameSteelMat), true, true);
  skLeft.position.set(1.14 - skW / 2 + skT / 2, 0.548, -0.68);
  const skRight = skLeft.clone(); skRight.position.x = 1.14 + skW / 2 - skT / 2;
  const skyGlowMat = new THREE.MeshBasicMaterial({
    map: createRadialGlowTexture('rgba(255, 198, 132, 0.95)', 'rgba(190, 108, 48, 0.45)'),
    color: 0xffc88a
  });
  const skyGlowBed = new THREE.Mesh(new THREE.PlaneGeometry(skW - skT * 2 - 0.01, skD - skT * 2 - 0.01), skyGlowMat);
  skyGlowBed.rotation.x = -Math.PI / 2;
  skyGlowBed.position.set(1.14, 0.526, -0.68);
  const skyGlass = new THREE.Mesh(new THREE.PlaneGeometry(skW - skT * 2, skD - skT * 2), glassMat);
  skyGlass.rotation.x = -Math.PI / 2;
  skyGlass.position.set(1.14, 0.574, -0.68);
  const skyMullion = setShadow(new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.024, skD - skT * 2), frameSteelMat), true, true);
  skyMullion.position.set(1.14, 0.580, -0.68);
  stageRoof.add(skFront, skBack, skLeft, skRight, skyGlowBed, skyGlass, skyMullion);

  // Subtle concealed warm fascia LED grazing the right facade
  const wingLedFront = new THREE.Mesh(new THREE.BoxGeometry(1.84, 0.014, 0.014), hotLedMat);
  wingLedFront.position.set(1.18, 0.376, 0.02);
  stageRoof.add(wingLedFront);

  // ========================================================================
  // STAGE 5: Real Shadow-Casting Interior Window SpotLight, Outdoor Designer
  //          Lounge Furniture, Volcanic-Stone Fire-Pit & Sculptural Tree
  // ========================================================================
  // SHADOW-CASTING WARM INTERIOR SPOTLIGHT (casts real window-mullion & column shadows onto terrace!)
  const interiorSpot = new THREE.SpotLight(0xff9b48, 14.5, 8.6, Math.PI * 0.44, 0.68, 1.5);
  interiorSpot.position.set(barnCenterX, 0.38, -0.88);
  interiorSpot.target.position.set(barnCenterX, -0.82, 2.35);
  interiorSpot.castShadow = true;
  const spotShadowRes = isSmallScreen ? 512 : 1024;
  interiorSpot.shadow.mapSize.set(spotShadowRes, spotShadowRes);
  interiorSpot.shadow.camera.near = 0.5;
  interiorSpot.shadow.camera.far = 9.0;
  interiorSpot.shadow.bias = -0.0008;
  interiorSpot.shadow.normalBias = 0.02;
  stageDetails.add(interiorSpot, interiorSpot.target);

  // Balanced warm architectural interior fill (zero white blowout on sofa/table!)
  const barnInnerLight = new THREE.PointLight(0xffa048, 3.8, 5.2, 1.7);
  barnInnerLight.position.set(barnCenterX, 0.24, -0.04);
  stageDetails.add(barnInnerLight);

  const wingInnerLight = new THREE.PointLight(0xff9d46, 3.4, 3.6, 1.8);
  wingInnerLight.position.set(1.10, -0.02, -0.68);
  stageDetails.add(wingInnerLight);

  // Subtle submerged pool glow illuminating the recessed underwater steps
  const poolUnderLight = new THREE.PointLight(0xff9444, 2.0, 2.6, 2.0);
  poolUnderLight.position.set(1.08, -0.98, 0.86);
  stageDetails.add(poolUnderLight);

  // --- SLEEK MINOTTI-STYLE OUTDOOR LOUNGE CHAIRS (Slim steel legs + teak arms + tailored charcoal cushions) ---
  const buildLoungeChair = (cx, cz, rotY) => {
    const ch = new THREE.Group();
    // 4 slim matte-black architectural steel legs
    [[-0.17, -0.16], [0.17, -0.16], [-0.17, 0.16], [0.17, 0.16]].forEach(([lx, lz]) => {
      const leg = setShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.009, 0.13, 8), frameSteelMat), true, true);
      leg.position.set(lx, 0.065, lz);
      ch.add(leg);
    });
    // Slim under-seat black steel frame + thin teak architectural armrests
    const subFrame = setShadow(new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.022, 0.36), frameSteelMat), true, true);
    subFrame.position.set(0, 0.125, 0);
    ch.add(subFrame);
    [-0.185, 0.185].forEach((ax) => {
      const armPostF = setShadow(new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.13, 0.018), frameSteelMat), true, true);
      armPostF.position.set(ax, 0.185, 0.14);
      const armPostB = setShadow(new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.13, 0.018), frameSteelMat), true, true);
      armPostB.position.set(ax, 0.185, -0.14);
      const armCap = setShadow(new THREE.Mesh(new RoundedBoxGeometry(0.028, 0.018, 0.34, 2, 0.006), interiorOakMat), true, true);
      armCap.position.set(ax, 0.252, 0);
      ch.add(armPostF, armPostB, armCap);
    });
    // Tailored low charcoal seat & sloped backrest cushion + small terracotta accent pillow
    const seatBase = setShadow(new THREE.Mesh(new RoundedBoxGeometry(0.35, 0.062, 0.36, 3, 0.022), darkFabricMat), true, true);
    seatBase.position.set(0, 0.162, 0.01);
    seatBase.rotation.x = -0.07;
    const backCush = setShadow(new THREE.Mesh(new RoundedBoxGeometry(0.34, 0.21, 0.068, 3, 0.024), darkFabricMat), true, true);
    backCush.position.set(0, 0.265, -0.135);
    backCush.rotation.x = -0.26;
    const accentP = setShadow(new THREE.Mesh(new RoundedBoxGeometry(0.13, 0.10, 0.044, 2, 0.018), terracottaPillowMat), true, true);
    accentP.position.set(0.05, 0.225, -0.075);
    accentP.rotation.set(-0.22, -0.25, 0.08);
    ch.add(seatBase, backCush, accentP);
    addContactAO(ch, 0.50, 0.50, 0, 0.004, 0, 0.65);
    ch.position.set(cx, floorY, cz);
    ch.rotation.y = rotY;
    return ch;
  };
  stageDetails.add(buildLoungeChair(0.76, 0.24, -0.45));
  stageDetails.add(buildLoungeChair(1.48, 0.18, -0.92));

  // Minimalist cylindrical honed-basalt side table + tiny architectural glass-and-brass patio lantern
  const sideTable = setShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.125, 0.20, 20), copingMat), true, true);
  sideTable.position.set(1.12, floorY + 0.10, 0.30);
  const lanternBase = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.034, 0.014, 12), frameSteelMat);
  lanternBase.position.set(1.12, floorY + 0.207, 0.30);
  const lanternCandle = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.015, 0.045, 10), sconceGlowMat);
  lanternCandle.position.set(1.12, floorY + 0.236, 0.30);
  addContactAO(stageDetails, 0.36, 0.36, 1.12, floorY + 0.004, 0.30, 0.72);
  stageDetails.add(sideTable, lanternBase, lanternCandle);

  // --- SCULPTURAL VOLCANIC-STONE OUTDOOR FIRE-PIT HEARTH ---
  const firePitGroup = new THREE.Group();
  const fpPedestal = setShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.22, 0.06, 22), frameSteelMat), true, true);
  fpPedestal.position.y = 0.03;
  const fpBowl = setShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.30, 0.20, 0.14, 24), copingMat), true, true);
  fpBowl.position.y = 0.12;
  const fpEmberBed = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.18, 0.03, 18), emberMat);
  fpEmberBed.position.y = 0.182;
  firePitGroup.add(fpPedestal, fpBowl, fpEmberBed);

  // 14 Dark volcanic lava rocks nestled around the glowing ember bed
  for (let v = 0; v < 14; v++) {
    const va = (v / 14) * Math.PI * 2;
    const vr = 0.08 + (v % 3) * 0.055;
    const rock = setShadow(new THREE.Mesh(new THREE.DodecahedronGeometry(0.036 + (v % 2) * 0.012, 0), volcanicRockMat), true, true);
    rock.position.set(Math.cos(va) * vr, 0.20 + (v % 2) * 0.012, Math.sin(va) * vr);
    rock.rotation.set(v * 0.7, v * 1.1, v * 0.4);
    rock.scale.set(1.15, 0.72, 1.0);
    firePitGroup.add(rock);
  }
  addContactAO(firePitGroup, 0.72, 0.72, 0, 0.004, 0, 0.85);
  firePitGroup.position.set(-0.04, floorY, 1.16);
  stageDetails.add(firePitGroup);

  // Multi-tongue living architectural flame
  const fireFlame = new THREE.Group();
  fireFlame.position.set(-0.04, floorY + 0.23, 1.16);
  const f1 = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.15, 7), fireCoreMat);
  f1.position.y = 0.04;
  const f2 = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.11, 6), warmLedMat);
  f2.position.set(0.032, 0.02, 0.018);
  f2.rotation.z = -0.18;
  const f3 = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.095, 6), fireCoreMat);
  f3.position.set(-0.028, 0.015, -0.022);
  f3.rotation.z = 0.22;
  fireFlame.add(f1, f2, f3);
  stageDetails.add(fireFlame);

  const fireLight = new THREE.PointLight(0xff5a20, 3.8, 3.6, 1.8);
  fireLight.position.set(-0.04, floorY + 0.44, 1.16);
  stageDetails.add(fireLight);

  // Minimalist poolside sun-lounger with terracotta folded towel at right terrace edge
  const lounger = new THREE.Group();
  const lFrame = setShadow(new THREE.Mesh(new RoundedBoxGeometry(0.36, 0.032, 0.88, 2, 0.008), interiorOakMat), true, true);
  lFrame.position.set(0, 0.095, 0);
  [[-0.14, -0.34], [0.14, -0.34], [-0.14, 0.34], [0.14, 0.34]].forEach(([lx, lz]) => {
    const leg = setShadow(new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.09, 0.024), frameSteelMat), true, true);
    leg.position.set(lx, 0.045, lz);
    lounger.add(leg);
  });
  const lPad = setShadow(new THREE.Mesh(new RoundedBoxGeometry(0.32, 0.044, 0.56, 3, 0.018), boucleFabricMat), true, true);
  lPad.position.set(0, 0.132, 0.14);
  const lBack = setShadow(new THREE.Mesh(new RoundedBoxGeometry(0.32, 0.044, 0.30, 3, 0.018), boucleFabricMat), true, true);
  lBack.position.set(0, 0.21, -0.24);
  lBack.rotation.x = 0.52;
  const lTowel = setShadow(new THREE.Mesh(new RoundedBoxGeometry(0.33, 0.026, 0.18, 2, 0.01), towelMat), true, true);
  lTowel.position.set(0, 0.162, 0.26);
  lounger.add(lFrame, lPad, lBack, lTowel);
  addContactAO(lounger, 0.46, 0.96, 0, 0.004, 0, 0.65);
  lounger.position.set(1.94, floorY, 0.02);
  lounger.rotation.y = -0.18;
  stageDetails.add(lounger);

  // Minimalist poolside side-table with tray & two espresso cups beside sun-lounger
  const poolTable = setShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.075, 0.14, 14), frameSteelMat), true, true);
  poolTable.position.set(1.74, floorY + 0.07, 0.36);
  const poolTray = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.072, 0.010, 14), brassMat);
  poolTray.position.set(1.74, floorY + 0.146, 0.36);
  const cup1 = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.013, 0.024, 10), boucleFabricMat);
  cup1.position.set(1.72, floorY + 0.163, 0.35);
  const cup2 = cup1.clone(); cup2.position.set(1.76, floorY + 0.163, 0.38);
  stageDetails.add(poolTable, poolTray, cup1, cup2);

  // --- REFINED SCULPTURAL MULTI-STEM ARCHITECTURAL OLIVE / PINE TREES + ITALIAN CYPRESS ---
  const swayCanopies = [];
  const leafClusterGeom = (() => {
    const g = new THREE.IcosahedronGeometry(1.0, 1);
    const pos = g.attributes.position;
    for (let k = 0; k < pos.count; k++) {
      const vx = pos.getX(k);
      const vy = pos.getY(k);
      const vz = pos.getZ(k);
      const n = 1.0 + 0.16 * Math.sin(vx * 4.7 + vy * 3.1) * Math.cos(vz * 4.3);
      pos.setXYZ(k, vx * n, vy * n * 0.82, vz * n);
    }
    g.computeVertexNormals();
    return g;
  })();

  const buildSculpturalTree = (tx, tz, scale = 1.0, seed = 0) => {
    const tree = new THREE.Group();
    const stems = [
      [
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(-0.08, 0.48, 0.04),
        new THREE.Vector3(-0.22, 1.04, 0.10),
        new THREE.Vector3(-0.34, 1.48, 0.16)
      ],
      [
        new THREE.Vector3(0.02, 0, -0.02),
        new THREE.Vector3(0.14, 0.56, -0.06),
        new THREE.Vector3(0.28, 1.18, -0.12),
        new THREE.Vector3(0.36, 1.72, -0.08)
      ],
      [
        new THREE.Vector3(-0.02, 0.25, 0.02),
        new THREE.Vector3(-0.04, 0.78, -0.14),
        new THREE.Vector3(-0.10, 1.32, -0.26)
      ]
    ];
    stems.forEach((pts, idx) => {
      const curve = new THREE.CatmullRomCurve3(pts);
      const trunk = setShadow(new THREE.Mesh(new THREE.TubeGeometry(curve, 16, idx === 1 ? 0.036 : 0.027, 8, false), barkMat), true, true);
      tree.add(trunk);
    });

    // Organic layered Mediterranean olive/pine foliage clusters (zero flat pancake spheres)
    const canopyPivot = new THREE.Group();
    const boughs = [
      { c: [-0.36, 1.48, 0.18], r: 0.30, n: 7 },
      { c: [-0.12, 1.60, 0.02], r: 0.28, n: 6 },
      { c: [0.34, 1.74, -0.08], r: 0.34, n: 8 },
      { c: [0.10, 1.82, -0.14], r: 0.26, n: 6 },
      { c: [-0.12, 1.34, -0.26], r: 0.26, n: 6 },
      { c: [0.16, 1.46, 0.14], r: 0.22, n: 5 }
    ];
    const leafMats = [foliageShadowMat, foliageMat, foliageLightMat];
    boughs.forEach((b, bi) => {
      for (let i = 0; i < b.n; i++) {
        const ang = (i / b.n) * Math.PI * 2 + bi * 1.15 + seed;
        const rad = i === 0 ? 0.03 : b.r * (0.48 + ((i * 37 + bi * 17) % 10) * 0.055);
        const yOff = i === 0 ? 0.09 : ((i % 3) - 1) * 0.075;
        const mat = yOff > 0.04 ? leafMats[2] : yOff < -0.03 ? leafMats[0] : leafMats[1];
        const tuft = setShadow(new THREE.Mesh(leafClusterGeom, mat), true, true);
        const sx = (0.14 + ((i * 19 + bi * 11) % 7) * 0.018) * (i === 0 ? 1.25 : 1.0);
        const sy = sx * (0.68 + ((i + bi) % 3) * 0.12);
        const sz = sx * (0.86 + ((i * 3 + bi) % 3) * 0.12);
        tuft.position.set(
          b.c[0] + Math.cos(ang) * rad,
          b.c[1] + yOff,
          b.c[2] + Math.sin(ang) * rad
        );
        tuft.scale.set(sx, sy, sz);
        tuft.rotation.set(ang * 0.4, ang, (i - bi) * 0.35);
        canopyPivot.add(tuft);
      }
    });
    tree.add(canopyPivot);
    swayCanopies.push({ pivot: canopyPivot, phase: seed * 1.7 + tx });

    const treeSpot = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.032, 0.016, 12), warmLedMat);
    treeSpot.position.set(0.06, 0.01, 0.08);
    tree.add(treeSpot);

    tree.position.set(tx, -0.905, tz);
    tree.scale.setScalar(scale);
    return tree;
  };
  stageDetails.add(buildSculpturalTree(-2.38, -1.04, 1.02, 0.4));
  stageDetails.add(buildSculpturalTree(2.38, -1.68, 0.72, 2.1));

  // Slender Tuscan cypress silhouettes flanking the rear terrace corner (textured organic clusters)
  const buildCypress = (cx, cz, h) => {
    const cy = new THREE.Group();
    const trunk = setShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.028, 0.36, 8), barkMat), true, true);
    trunk.position.y = 0.18;
    cy.add(trunk);
    const canopyPivot = new THREE.Group();
    const tiers = 9;
    for (let t = 0; t < tiers; t++) {
      const frac = t / (tiers - 1);
      const r = (1 - frac * 0.68) * 0.145;
      const m = setShadow(new THREE.Mesh(leafClusterGeom, t > 5 ? foliageLightMat : t > 2 ? foliageMat : cypressMat), true, true);
      m.scale.set(r, r * 1.55, r);
      m.position.set(Math.sin(t * 2.1) * 0.018, 0.38 + frac * (h - 0.52), Math.cos(t * 1.9) * 0.018);
      m.rotation.y = t * 1.1;
      canopyPivot.add(m);
    }
    cy.add(canopyPivot);
    swayCanopies.push({ pivot: canopyPivot, phase: cx * 3.1 + cz });
    cy.position.set(cx, -0.905, cz);
    return cy;
  };
  stageDetails.add(buildCypress(0.24, -1.78, 1.72));
  stageDetails.add(buildCypress(0.56, -1.86, 1.38));

  // --- DELICATE LIVING ATMOSPHERE: CHIMNEY SMOKE WISPS + FIREPIT EMBERS ---
  const smokeTex = createRadialGlowTexture('rgba(232, 226, 218, 0.30)', 'rgba(232, 226, 218, 0.0)');
  const smokeGroup = new THREE.Group();
  const smokePuffs = [];
  for (let i = 0; i < 9; i++) {
    const mat = new THREE.SpriteMaterial({
      map: smokeTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.0
    });
    const sp = new THREE.Sprite(mat);
    smokeGroup.add(sp);
    smokePuffs.push({ sprite: sp, mat, offset: i / 9, driftSeed: i * 1.37 });
  }
  stageDetails.add(smokeGroup);

  const emberSparks = [];
  const emberGeom = new THREE.OctahedronGeometry(0.013, 0);
  for (let i = 0; i < 8; i++) {
    const mat = new THREE.MeshBasicMaterial({
      color: i % 2 === 0 ? 0xff7b2f : 0xffb24c,
      transparent: true,
      opacity: 0.0
    });
    const mesh = new THREE.Mesh(emberGeom, mat);
    stageDetails.add(mesh);
    emberSparks.push({ mesh, mat, offset: i / 8, angle: i * 1.618 });
  }

  // Holographic CAD Ghost Blueprint Shell (ONLY visible while actively building in Construct mode!)
  const ghostGuideMat = new THREE.LineBasicMaterial({
    color: 0xff4a1f,
    transparent: true,
    opacity: 0.0
  });
  const ghostGroup = new THREE.Group();
  const addGhostBox = (w, h, d, x, y, z) => {
    const seg = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(w, h, d)), ghostGuideMat);
    seg.position.set(x, y, z);
    ghostGroup.add(seg);
  };
  addGhostBox(barnW, eaveY - floorY, 2.30, barnCenterX, (floorY + eaveY) / 2, -0.29);
  addGhostBox(1.94, 1.24, 1.48, 1.16, -0.18, -0.68);
  const ghostGablePts = [
    barnCenterX - barnW / 2, eaveY, 0.86, barnCenterX, peakY, 0.86,
    barnCenterX, peakY, 0.86, barnCenterX + barnW / 2, eaveY, 0.86,
    barnCenterX - barnW / 2, eaveY, -1.44, barnCenterX, peakY, -1.44,
    barnCenterX, peakY, -1.44, barnCenterX + barnW / 2, eaveY, -1.44,
    barnCenterX, peakY, -1.44, barnCenterX, peakY, 1.48
  ];
  const ghostGableGeom = new THREE.BufferGeometry();
  ghostGableGeom.setAttribute('position', new THREE.Float32BufferAttribute(ghostGablePts, 3));
  ghostGroup.add(new THREE.LineSegments(ghostGableGeom, ghostGuideMat));
  housePivot.add(ghostGroup);

  // --- SLEEK RAZOR-THIN PERIMETER LASER TRACKER (NO giant flat red glass sheet!) ---
  const scannerGroup = new THREE.Group();
  const scanFrameGeom = new THREE.EdgesGeometry(new THREE.BoxGeometry(5.36, 0.012, 4.34));
  const scanFrameMat = new THREE.LineBasicMaterial({
    color: 0xff5a28,
    transparent: true,
    opacity: 0.0
  });
  scannerGroup.add(new THREE.LineSegments(scanFrameGeom, scanFrameMat));
  housePivot.add(scannerGroup);

  // Soft feathered architectural floating ground shadows directly beneath the plinth
  // (keeps the #FAF9F6 gallery canvas immaculate with zero rectangular plane cutoffs!)
  const floatShadowTight = new THREE.Mesh(
    new THREE.PlaneGeometry(6.6, 5.4),
    new THREE.MeshBasicMaterial({
      map: createRadialGlowTexture('rgba(34, 28, 22, 0.24)', 'rgba(34, 28, 22, 0.06)'),
      transparent: true,
      depthWrite: false
    })
  );
  floatShadowTight.rotation.x = -Math.PI / 2;
  floatShadowTight.position.set(0.18, -1.272, -0.06);
  housePivot.add(floatShadowTight);

  const floatShadowSoft = new THREE.Mesh(
    new THREE.PlaneGeometry(9.2, 7.4),
    new THREE.MeshBasicMaterial({
      map: createRadialGlowTexture('rgba(34, 28, 22, 0.11)', 'rgba(34, 28, 22, 0.02)'),
      transparent: true,
      depthWrite: false
    })
  );
  floatShadowSoft.rotation.x = -Math.PI / 2;
  floatShadowSoft.position.set(0.52, -1.278, -0.22);
  housePivot.add(floatShadowSoft);

  // --- ARCHITECTURAL TURNTABLE BASE RING & BACKGROUND MERIDIAN (Refined, Ultra-Fine Champagne Hairlines) ---
  const titaniumMat = new THREE.MeshPhysicalMaterial({
    color: 0xc8c0b4,
    metalness: 0.55,
    roughness: 0.36,
    transparent: true,
    opacity: 0.46,
    envMapIntensity: 0.85
  });
  const hotFilamentMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(0xff4a1f),
    transparent: true,
    opacity: 0.62
  });

  // 1) Precision Architectural Turntable Halo seated cleanly BELOW the floating plinth
  const ringGroup1 = new THREE.Group();
  ringGroup1.add(new THREE.Mesh(new THREE.TorusGeometry(3.88, 0.008, 12, 160), titaniumMat));
  const fil1 = new THREE.Mesh(new THREE.TorusGeometry(3.88, 0.007, 10, 128, Math.PI * 0.36), hotFilamentMat);
  fil1.position.z = 0.012;
  ringGroup1.add(fil1);
  for (let i = 0; i < 36; i++) {
    const a = (i / 36) * Math.PI * 2;
    const tick = new THREE.Mesh(
      new THREE.BoxGeometry(0.009, i % 9 === 0 ? 0.085 : 0.036, 0.01),
      i % 9 === 0 ? hotFilamentMat : titaniumMat
    );
    tick.position.set(Math.cos(a) * 3.96, Math.sin(a) * 3.96, 0);
    tick.rotation.z = a - Math.PI / 2;
    ringGroup1.add(tick);
  }
  ringGroup1.rotation.x = Math.PI / 2;
  ringGroup1.position.set(0.02, -1.26, 0.04);
  housePivot.add(ringGroup1);

  // 2) Subtle Wide Background Horizon Meridian Arc (sits behind the villa — delicate hairline)
  const ringGroup2 = new THREE.Group();
  ringGroup2.add(new THREE.Mesh(new THREE.TorusGeometry(4.55, 0.006, 10, 160), titaniumMat));
  const fil2 = new THREE.Mesh(new THREE.TorusGeometry(4.55, 0.006, 10, 128, Math.PI * 0.2), hotFilamentMat);
  fil2.rotation.z = 0.85;
  ringGroup2.add(fil2);
  ringGroup2.position.set(0.15, 0.15, -2.35);
  ringGroup2.rotation.set(0.28, -0.35, -0.18);
  rig.add(ringGroup2);

  // Soft sunlit terracotta ambient reflection under the plinth
  const floorGlow = new THREE.Mesh(
    new THREE.PlaneGeometry(6.8, 4.8),
    new THREE.MeshBasicMaterial({
      map: createRadialGlowTexture('rgba(255, 74, 31, 0.10)', 'rgba(255, 74, 31, 0.02)'),
      transparent: true,
      depthWrite: false
    })
  );
  floorGlow.rotation.x = -Math.PI / 2;
  floorGlow.position.set(0, -1.68, 0);
  rig.add(floorGlow);

  // Subtle floating terracotta/stone micro-sparks (NormalBlending so clearly visible on pure #FAF9F6!)
  const pCount = 120;
  const pPos = new Float32Array(pCount * 3);
  const pScale = new Float32Array(pCount);
  const pPhase = new Float32Array(pCount);
  for (let i = 0; i < pCount; i++) {
    const r = 3.8 + Math.random() * 5.6;
    const theta = Math.random() * Math.PI * 2;
    const phi = (Math.random() - 0.5) * Math.PI * 0.70;
    pPos[i * 3] = Math.cos(theta) * Math.cos(phi) * r;
    pPos[i * 3 + 1] = Math.sin(phi) * r * 0.60;
    pPos[i * 3 + 2] = Math.sin(theta) * Math.cos(phi) * r - 1.4;
    pScale[i] = 0.7 + Math.random() * 1.75;
    pPhase[i] = Math.random() * Math.PI * 2;
  }
  const pGeom = new THREE.BufferGeometry();
  pGeom.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  pGeom.setAttribute('aScale', new THREE.BufferAttribute(pScale, 1));
  pGeom.setAttribute('aPhase', new THREE.BufferAttribute(pPhase, 1));

  const pUniforms = {
    uTime: { value: 0 },
    uPixelRatio: { value: dpr },
    uColor: { value: new THREE.Color(0xff4a1f) }
  };
  const particles = new THREE.Points(
    pGeom,
    new THREE.ShaderMaterial({
      vertexShader: PARTICLES_VERT,
      fragmentShader: PARTICLES_FRAG,
      uniforms: pUniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.NormalBlending
    })
  );
  scene.add(particles);

  // ========================================================================
  // ANIMATION STATE MACHINE (Auto Showcase + Interactive Mode/Restyle Triggers)
  // ========================================================================
  let scrollP = 0;
  let introZ = 13.6;
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  let isVisible = true;
  let rafId = 0;
  const clock = new THREE.Clock();

  let activeMode = 'restyle'; // 'blueprint' | 'construct' | 'restyle'
  let autoCycle = true;
  let themeIdx = 0;
  let buildProgress = 1.0;
  let buildRunning = false;
  let wireTarget = 0.0;
  let wireCurrent = 0.0;
  let scanActive = false;
  let scanProgress = 1.0;
  let nextAutoActionAt = 5.8;
  let elapsedTotal = 0;

  const applyThemeColors = (prevIdx, nextIdx) => {
    const pT = RESTYLE_THEMES[prevIdx];
    const nT = RESTYLE_THEMES[nextIdx];
    wallRestyle.uPrevCol.value.setHex(pT.wall);
    wallRestyle.uNextCol.value.setHex(nT.wall);
    slatRestyle.uPrevCol.value.setHex(pT.slat);
    slatRestyle.uNextCol.value.setHex(nT.slat);
    roofRestyle.uPrevCol.value.setHex(pT.roof);
    roofRestyle.uNextCol.value.setHex(nT.roof);
    deckRestyle.uPrevCol.value.setHex(pT.deck);
    deckRestyle.uNextCol.value.setHex(nT.deck);
    soffitRestyle.uPrevCol.value.setHex(pT.soffit);
    soffitRestyle.uNextCol.value.setHex(nT.soffit);
    hotLedMat.color.setHex(nT.accent).multiplyScalar(1.42);
    interiorSpot.color.setHex(nT.interior);
    barnInnerLight.color.setHex(nT.interior);
    wingInnerLight.color.setHex(nT.interior);
    waterUniforms.uReflectCol.value.setHex(nT.waterRefl);
  };

  const notifyHud = () => {
    if (!onStateChange) return;
    onStateChange({
      mode: activeMode,
      themeId: RESTYLE_THEMES[themeIdx].id,
      themeLabel: RESTYLE_THEMES[themeIdx].label
    });
  };

  const triggerRestyleSweep = (targetIdx, fromConcrete = false) => {
    const prevIdx = themeIdx;
    themeIdx = ((targetIdx % RESTYLE_THEMES.length) + RESTYLE_THEMES.length) % RESTYLE_THEMES.length;
    applyThemeColors(prevIdx, themeIdx);
    if (fromConcrete) {
      wallRestyle.uPrevCol.value.setHex(0x282b34);
      slatRestyle.uPrevCol.value.setHex(0x2d303a);
      roofRestyle.uPrevCol.value.setHex(0x1e2028);
      deckRestyle.uPrevCol.value.setHex(0x252730);
    }
    scanActive = true;
    scanProgress = 0.0;
    wireTarget = 0.0;
    activeMode = 'restyle';
    notifyHud();
  };

  const startConstructSequence = () => {
    activeMode = 'construct';
    buildProgress = 0.0;
    buildRunning = true;
    wireTarget = 0.0;
    scanActive = false;
    restyleUniforms.uScanY.value = 3.2;
    restyleUniforms.uScanGlow.value = 0.0;
    notifyHud();
  };

  const setBlueprintMode = () => {
    activeMode = 'blueprint';
    buildProgress = 1.0;
    buildRunning = false;
    wireTarget = 1.0;
    scanActive = true;
    scanProgress = 0.0;
    notifyHud();
  };

  applyThemeColors(0, 0);
  restyleUniforms.uScanY.value = 3.4;
  restyleUniforms.uScanGlow.value = 0.0;
  scannerGroup.visible = false;
  notifyHud();

  const onResize = () => {
    const w = canvas.clientWidth || window.innerWidth;
    const h = canvas.clientHeight || window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / Math.max(h, 1);
    camera.updateProjectionMatrix();

    if (w >= 1280) {
      rig.position.set(2.74, -0.16, 0);
      rig.scale.setScalar(0.80);
    } else if (w >= 960) {
      rig.position.set(2.15, -0.18, 0);
      rig.scale.setScalar(0.67);
    } else if (w >= 821) {
      rig.position.set(1.75, -0.22, 0);
      rig.scale.setScalar(0.58);
    } else {
      rig.position.set(0, -0.78, 0);
      rig.scale.setScalar(0.46);
    }
  };
  onResize();
  window.addEventListener('resize', onResize, { passive: true });
  window.addEventListener('pointermove', (e) => {
    pointer.tx = (e.clientX / window.innerWidth - 0.5) * 2;
    pointer.ty = (e.clientY / window.innerHeight - 0.5) * 2;
  }, { passive: true });

  // Interactive 360-degree Drag-to-Orbit with inertia (preserves vertical page scroll on touch!)
  const heroSection = canvas.closest('.hero') || canvas;
  let orbitY = 0;
  let orbitX = 0;
  let orbitVelY = 0;
  let orbitVelX = 0;
  let dragActive = false;
  let dragMode = null; // null | 'orbit' | 'scroll'
  let dragPointerId = null;
  let dragStartX = 0;
  let dragStartY = 0;
  let dragLastX = 0;
  let dragLastY = 0;

  heroSection.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if (e.target.closest?.('a, button, input, .hero__stage-hud')) return;
    dragActive = true;
    dragPointerId = e.pointerId;
    dragStartX = dragLastX = e.clientX;
    dragStartY = dragLastY = e.clientY;
    dragMode = e.pointerType === 'mouse' ? 'orbit' : null;
    orbitVelY = 0;
    orbitVelX = 0;
    if (dragMode === 'orbit') heroSection.classList.add('is-dragging');
  }, { passive: true });

  window.addEventListener('pointermove', (e) => {
    if (!dragActive || e.pointerId !== dragPointerId) return;
    const totalDx = e.clientX - dragStartX;
    const totalDy = e.clientY - dragStartY;
    if (dragMode === null) {
      if (Math.hypot(totalDx, totalDy) < 7) return;
      if (Math.abs(totalDx) > Math.abs(totalDy) * 1.1) {
        dragMode = 'orbit';
        heroSection.classList.add('is-dragging');
      } else {
        dragMode = 'scroll';
        dragActive = false;
        return;
      }
    }
    if (dragMode !== 'orbit') return;
    const dx = e.clientX - dragLastX;
    const dy = e.clientY - dragLastY;
    dragLastX = e.clientX;
    dragLastY = e.clientY;
    const sens = e.pointerType === 'touch' ? 0.0105 : 0.0072;
    orbitY += dx * sens;
    orbitX = Math.max(-0.22, Math.min(0.32, orbitX + dy * sens * 0.45));
    orbitVelY = dx * sens;
    orbitVelX = dy * sens * 0.35;
  }, { passive: true });

  const endOrbitDrag = (e) => {
    if (!dragActive || (e && e.pointerId !== dragPointerId)) return;
    dragActive = false;
    dragMode = null;
    dragPointerId = null;
    heroSection.classList.remove('is-dragging');
  };
  window.addEventListener('pointerup', endOrbitDrag, { passive: true });
  window.addEventListener('pointercancel', endOrbitDrag, { passive: true });

  const applyAssemblyTransforms = (bp, explode) => {
    // 0) Site plinth settles first
    const p0 = easeOutCubic(bp / 0.24);
    stageSite.position.y = (1 - p0) * -0.55 - explode * 0.22;
    stageSite.scale.setScalar(0.86 + 0.14 * p0);

    // 1) Deck rises smoothly onto plinth
    const p1 = easeOutCubic((bp - 0.1) / 0.24);
    stageDeck.position.y = (1 - p1) * -0.45 - explode * 0.08;
    stageDeck.visible = p1 > 0.01;

    // 2) Structural walls, interior & fachwerk colonnade settle cleanly into place
    const p2 = easeOutExpo((bp - 0.22) / 0.34);
    stageStructure.position.y = (1 - p2) * 1.15;
    stageStructure.scale.y = Math.max(0.01, p2);
    stageStructure.visible = p2 > 0.01;

    // 2B) Architectural slats & pergola louver blades cascade cleanly into place
    const pSlats = Math.max(0, Math.min(1, (bp - 0.38) / 0.34));
    stageSlats.visible = pSlats > 0.01;
    slatMeshes.forEach((slat) => {
      const localP = easeOutExpo((pSlats - slat.userData.delay * 0.45) / 0.55);
      slat.position.y = slat.userData.baseY + (1 - localP) * 0.85 + explode * 0.14;
      slat.scale.y = Math.max(0.01, localP);
    });

    // 3) Panoramic glazing slides smoothly into mullions
    const p3 = easeOutExpo((bp - 0.5) / 0.26);
    stageGlazing.position.y = (1 - p3) * 0.65 + explode * 0.18;
    stageGlazing.visible = p3 > 0.01;
    glassMat.opacity = 0.34 * p3 * (1.0 - wireCurrent * 0.62);

    // 4) Standing-seam roof, skylight & parapet descend with precision (+ scroll explode)
    const p4 = easeOutExpo((bp - 0.6) / 0.32);
    stageRoof.position.y = (1 - p4) * 1.55 + explode * 0.62;
    stageRoof.visible = p4 > 0.01;

    // 5) Warm interior SpotLight, outdoor furniture, fire-pit & trees ignite at finale
    const p5 = easeOutCubic((bp - 0.78) / 0.22);
    stageDetails.visible = p5 > 0.02;
    stageDetails.scale.setScalar(0.86 + 0.14 * p5);
    const lightFade = p5 * (1.0 - wireCurrent * 0.82);
    interiorSpot.intensity = 9.5 * lightFade;
    barnInnerLight.intensity = 3.2 * lightFade;
    wingInnerLight.intensity = 2.8 * lightFade;
    poolUnderLight.intensity = 1.4 * lightFade;
    fireLight.intensity = (2.8 + Math.sin(elapsedTotal * 7.5) * 0.5) * lightFade;
    interiorWallMat.emissiveIntensity = 0.09 * lightFade;
    waterUniforms.uLightGlow.value = p5 * (1.0 - wireCurrent * 0.65);

    // Ghost CAD wireframe guide glows strictly while constructing
    const ghostOp = buildRunning ? Math.max(0.08, (1.0 - bp) * 0.62) : 0.0;
    ghostGuideMat.opacity = ghostOp;
    ghostGroup.visible = ghostOp > 0.01;
  };

  const renderFrame = () => {
    const dt = Math.min(clock.getDelta(), 0.05);
    const dtScale = dt * 60;
    const m = REDUCED_MOTION ? 0 : 1;
    elapsedTotal += dt * m;

    const ptrAlpha = dampAlpha(0.055, dt);
    pointer.x += (pointer.tx - pointer.x) * ptrAlpha;
    pointer.y += (pointer.ty - pointer.y) * ptrAlpha;

    if (!REDUCED_MOTION) {
      if (buildRunning) {
        buildProgress = Math.min(1.0, buildProgress + dt * 0.38);
        if (buildProgress >= 1.0) {
          buildRunning = false;
          triggerRestyleSweep(themeIdx, true);
          nextAutoActionAt = elapsedTotal + 6.0;
        }
      }

      if (autoCycle && !buildRunning && activeMode !== 'blueprint' && elapsedTotal > nextAutoActionAt) {
        const nextIdx = (themeIdx + 1) % RESTYLE_THEMES.length;
        if (nextIdx === 0) {
          themeIdx = 0;
          startConstructSequence();
        } else {
          triggerRestyleSweep(nextIdx, false);
          nextAutoActionAt = elapsedTotal + 6.0;
        }
      }

      wireCurrent += (wireTarget - wireCurrent) * Math.min(1, dt * 4.5);
      restyleUniforms.uWireMix.value = wireCurrent;

      if (scanActive) {
        scanProgress += dt * (activeMode === 'blueprint' ? 0.38 : 0.88);
        if (scanProgress >= 1.0) {
          if (activeMode === 'blueprint') {
            scanProgress = 0.0;
          } else {
            scanActive = false;
            scanProgress = 1.0;
            applyThemeColors(themeIdx, themeIdx);
          }
        }
        const sp = Math.min(1, scanProgress);
        const scanY = -1.24 + easeOutCubic(sp) * 3.24;
        restyleUniforms.uScanY.value = scanY;
        const fadeIn = Math.min(1, sp / 0.12);
        const fadeOut = Math.min(1, (1 - sp) / 0.18);
        const edgeFade = Math.max(0, Math.min(fadeIn, fadeOut));
        restyleUniforms.uScanGlow.value = edgeFade;
        scannerGroup.visible = edgeFade > 0.02;
        scannerGroup.position.y = scanY;
        scanFrameMat.opacity = edgeFade * 0.36;
      } else {
        restyleUniforms.uScanY.value = 3.4;
        restyleUniforms.uScanGlow.value *= 0.85;
        scannerGroup.visible = false;
      }
    }

    // ZERO distracting orange CAD wireframe edges in finished photographic mode!
    // Edges ONLY appear during Blueprint, active Construct, or active Laser Restyle scan
    const constructBoost = buildRunning ? 0.62 * (1.0 - buildProgress * 0.6) : 0.0;
    const scanBoost = restyleUniforms.uScanGlow.value * 0.28;
    const targetWireOp = Math.min(0.85, wireCurrent * 0.72 + constructBoost + scanBoost);
    wireEdgeMat.opacity += (targetWireOp - wireEdgeMat.opacity) * dampAlpha(0.16, dt);
    wireEdgeMat.visible = wireEdgeMat.opacity > 0.008;
    cadGridMat.opacity = 0.055 + wireCurrent * 0.28 + scanBoost * 0.16;

    applyAssemblyTransforms(buildProgress, scrollP);

    // Living fire flames (outdoor fire-pit + interior recessed fireplace) & water ripple
    fireFlame.scale.set(
      1.0 + Math.sin(elapsedTotal * 9.0) * 0.14,
      1.0 + Math.cos(elapsedTotal * 11.2) * 0.24,
      1.0 + Math.sin(elapsedTotal * 8.1) * 0.14
    );
    innerFireFlame.scale.set(
      1.0 + Math.cos(elapsedTotal * 8.4) * 0.10,
      1.0 + Math.sin(elapsedTotal * 10.6) * 0.20,
      1.0 + Math.cos(elapsedTotal * 7.6) * 0.10
    );
    waterUniforms.uTime.value = elapsedTotal;
    pUniforms.uTime.value = elapsedTotal;

    // Gentle breeze swaying organic foliage clusters
    for (let i = 0; i < swayCanopies.length; i++) {
      const sc = swayCanopies[i];
      sc.pivot.rotation.z = Math.sin(elapsedTotal * 1.15 + sc.phase) * 0.028 * m;
      sc.pivot.rotation.x = Math.cos(elapsedTotal * 0.92 + sc.phase * 0.7) * 0.020 * m;
    }

    // Chimney smoke wisps & floating firepit embers (softly muted in Blueprint mode)
    const atmoVis = Math.max(0, (1.0 - wireCurrent * 1.15) * (stageDetails.visible ? 1 : 0));
    for (let i = 0; i < smokePuffs.length; i++) {
      const p = smokePuffs[i];
      const life = (elapsedTotal * 0.14 + p.offset) % 1;
      p.sprite.position.set(
        -1.74 + life * 0.34 + Math.sin(elapsedTotal * 0.8 + p.driftSeed) * 0.06 * life,
        2.02 + life * 1.18,
        0.24 - life * 0.18 + Math.cos(elapsedTotal * 0.7 + p.driftSeed) * 0.05 * life
      );
      const sz = 0.16 + life * 0.56;
      p.sprite.scale.set(sz, sz, 1);
      const fade = Math.sin(life * Math.PI);
      p.mat.opacity = fade * fade * 0.42 * atmoVis;
    }
    for (let i = 0; i < emberSparks.length; i++) {
      const em = emberSparks[i];
      const life = (elapsedTotal * 0.42 + em.offset) % 1;
      const swirl = elapsedTotal * 2.2 + em.angle;
      const rad = 0.03 + life * 0.11;
      em.mesh.position.set(
        -0.04 + Math.cos(swirl) * rad,
        floorY + 0.25 + life * 0.74,
        1.16 + Math.sin(swirl) * rad
      );
      const s = (1 - life * 0.75) * (0.75 + 0.35 * Math.sin(elapsedTotal * 11 + i));
      em.mesh.scale.setScalar(Math.max(0.01, s));
      em.mat.opacity = Math.sin(life * Math.PI) * 0.88 * atmoVis;
    }

    // Apply 360-degree drag-to-orbit inertia when released (frame-rate independent 60/120/144Hz)
    if (!dragActive) {
      orbitY += orbitVelY * dtScale;
      orbitX = Math.max(-0.22, Math.min(0.32, orbitX + orbitVelX * dtScale));
      orbitVelY *= Math.pow(0.935, dtScale);
      orbitVelX *= Math.pow(0.88, dtScale);
      if (Math.abs(orbitVelY) < 0.0001) orbitVelY = 0;
      if (Math.abs(orbitVelX) < 0.0001) orbitVelX = 0;
    }

    // Gentle floating levitation & 3/4 architectural turntable following cursor + 360° user orbit
    housePivot.position.y = Math.sin(elapsedTotal * 0.85) * 0.055 * m;
    const targetRotY = -0.56 + orbitY + Math.sin(elapsedTotal * 0.24) * 0.13 * m + pointer.x * 0.28 + scrollP * 0.55;
    const targetRotX = 0.23 + orbitX + pointer.y * 0.10 - scrollP * 0.08;
    const rotFollow = dampAlpha(dragActive ? 0.28 : 0.075, dt);
    housePivot.rotation.y += (targetRotY - housePivot.rotation.y) * rotFollow;
    housePivot.rotation.x += (targetRotX - housePivot.rotation.x) * rotFollow;

    // Camera smooth dolly-in on load + architectural push-in on scroll
    const targetZ = 11.05 - scrollP * 2.5;
    introZ += (targetZ - introZ) * dampAlpha(0.075, dt);
    camera.position.z = REDUCED_MOTION ? targetZ : introZ;
    camera.position.x = pointer.x * 0.36;
    camera.position.y = 2.30 - pointer.y * 0.24 - scrollP * 0.32;
    camera.lookAt(rig.position.x * 0.14, rig.position.y * 0.14, 0);

    // Turntable base ring glides smoothly beneath the plinth
    ringGroup1.rotation.z = elapsedTotal * 0.12 * m + scrollP * 0.7;
    ringGroup2.rotation.z = -0.18 - elapsedTotal * 0.07 * m - scrollP * 0.45;
    ringGroup2.rotation.y = -0.35 + pointer.x * 0.14;

    particles.rotation.y = elapsedTotal * 0.028 * m + pointer.x * 0.05;

    renderer.render(scene, camera);

    if (isVisible && !REDUCED_MOTION) {
      rafId = requestAnimationFrame(renderFrame);
    } else {
      rafId = 0;
    }
  };

  let contextLost = false;
  bindContextLoss(
    canvas,
    () => {
      contextLost = true;
      if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
    },
    () => {
      contextLost = false;
      if (isVisible && !rafId) { clock.getDelta(); renderFrame(); }
    }
  );

  watchVis(canvas, (vis) => {
    isVisible = vis;
    if (vis && !rafId && !contextLost) {
      clock.getDelta();
      renderFrame();
    }
  });
  renderFrame();

  return {
    setScrollProgress(p) {
      scrollP = Math.max(0, Math.min(1, p));
      if (REDUCED_MOTION) renderFrame();
    },
    triggerReveal() {
      introZ = 14.8;
    },
    setMode(mode) {
      autoCycle = false;
      if (mode === 'blueprint') {
        setBlueprintMode();
      } else if (mode === 'construct') {
        startConstructSequence();
      } else if (mode === 'restyle') {
        buildProgress = 1.0;
        buildRunning = false;
        triggerRestyleSweep(themeIdx + 1, false);
      }
      if (REDUCED_MOTION) {
        if (mode === 'blueprint') {
          wireCurrent = 1.0;
          restyleUniforms.uWireMix.value = 1.0;
        } else {
          wireCurrent = 0.0;
          restyleUniforms.uWireMix.value = 0.0;
          applyThemeColors(themeIdx, themeIdx);
        }
        renderFrame();
      }
    },
    getState() {
      return {
        mode: activeMode,
        themeId: RESTYLE_THEMES[themeIdx].id,
        themeLabel: RESTYLE_THEMES[themeIdx].label,
        buildProgress
      };
    }
  };
}

// ==========================================================================
// 2. PINNED 3D CINEMA STAGE — 3D iPhone Pro + GLSL Chromatic Prism Wipe
//    + Floating 3D Companion Cards + Dynamic Accent Lighting + Bloom
// ==========================================================================
const SCREEN_WIPE_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const SCREEN_WIPE_FRAG = /* glsl */ `
  uniform sampler2D uTexA;
  uniform sampler2D uTexB;
  uniform float uMix;
  uniform float uDir;
  varying vec2 vUv;

  // 4-tap rotated-grid supersampling prevents moire & stair-stepping when downsampling 1080x1920 video on a tilted 3D screen
  vec3 sampleCrisp(sampler2D tex, vec2 uv) {
    vec2 dx = dFdx(uv);
    vec2 dy = dFdy(uv);
    vec2 o1 = 0.25 * dx + 0.125 * dy;
    vec2 o2 = -0.125 * dx + 0.25 * dy;
    vec3 s = texture2D(tex, clamp(uv + o1, 0.001, 0.999)).rgb
           + texture2D(tex, clamp(uv - o1, 0.001, 0.999)).rgb
           + texture2D(tex, clamp(uv + o2, 0.001, 0.999)).rgb
           + texture2D(tex, clamp(uv - o2, 0.001, 0.999)).rgb;
    return s * 0.25;
  }

  void main() {
    float p = clamp(uMix, 0.0, 1.0);
    float wave = sin(p * 3.14159265);
    vec2 uvA = vUv + vec2(0.0, p * 0.14 * uDir);
    vec2 uvB = vUv - vec2(0.0, (1.0 - p) * 0.14 * uDir);

    vec3 col;
    if (p >= 0.999) {
      col = sampleCrisp(uTexB, vUv);
    } else {
      float chroma = wave * 0.020;
      vec3 colA = vec3(
        texture2D(uTexA, clamp(uvA + vec2(chroma, 0.0), 0.001, 0.999)).r,
        texture2D(uTexA, clamp(uvA, 0.001, 0.999)).g,
        texture2D(uTexA, clamp(uvA - vec2(chroma, 0.0), 0.001, 0.999)).b
      );
      vec3 colB = vec3(
        texture2D(uTexB, clamp(uvB + vec2(chroma, 0.0), 0.001, 0.999)).r,
        texture2D(uTexB, clamp(uvB, 0.001, 0.999)).g,
        texture2D(uTexB, clamp(uvB - vec2(chroma, 0.0), 0.001, 0.999)).b
      );
      float edge = smoothstep(p - 0.18, p + 0.18, vUv.y + sin(vUv.x * 8.0) * 0.03 * wave);
      col = mix(colB, colA, edge);
      float seam = exp(-pow((vUv.y - p) * 14.0, 2.0)) * wave;
      col += vec3(1.0, 0.34, 0.14) * seam * 0.45;
    }

    // Both posterTex and videoTex stay in native sRGB (NoColorSpace) so VideoTexture never gets double-gamma washed out
    gl_FragColor = vec4(col, 1.0);
  }
`;

const SIDE_CARD_FRAG = /* glsl */ `
  uniform sampler2D uMap;
  uniform float uDim;
  varying vec2 vUv;

  void main() {
    vec3 col = texture2D(uMap, vUv).rgb * uDim;
    gl_FragColor = vec4(col, 1.0);
  }
`;

export function initShowcaseCinema(canvas, items, options = {}) {
  if (!canvas || !hasWebGL() || !items.length) return null;

  const onLoadingChange = typeof options.onLoadingChange === 'function' ? options.onLoadingChange : null;

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance'
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.06;
  const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());

  const scene = new THREE.Scene();
  scene.environment = createStudioEnv(renderer);

  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 60);
  camera.position.set(0, 0.08, 8.75);

  const keyLight = new THREE.DirectionalLight(0xffffff, 2.2);
  keyLight.position.set(4, 6, 7);
  scene.add(keyLight);

  const rimLeft = new THREE.DirectionalLight(0xd2e0ff, 1.6);
  rimLeft.position.set(-5, 2, -3);
  scene.add(rimLeft);

  const accentLight = new THREE.PointLight(0xff4a1f, 22, 16, 1.6);
  accentLight.position.set(0, -2.5, 2.2);
  scene.add(accentLight);

  const sideRimLight = new THREE.PointLight(0xff4a1f, 14, 12, 1.6);
  sideRimLight.position.set(2.4, 0.4, -1.2);
  scene.add(sideRimLight);

  // Build Precision Titanium iPhone Pro Rig
  const phoneRig = new THREE.Group();
  scene.add(phoneRig);

  const phoneW = 1.94;
  const phoneH = 3.72;
  const phoneR = 0.28;
  const phoneD = 0.15;

  const bodyShape = createRoundedRectShape(phoneW, phoneH, phoneR);
  const bodyGeom = new THREE.ExtrudeGeometry(bodyShape, {
    depth: phoneD,
    bevelEnabled: true,
    bevelThickness: 0.032,
    bevelSize: 0.032,
    bevelSegments: 6,
    curveSegments: 24
  });
  bodyGeom.center();

  const titaniumMat = new THREE.MeshPhysicalMaterial({
    color: 0xc2bcb3,
    metalness: 0.90,
    roughness: 0.22,
    clearcoat: 0.8,
    clearcoatRoughness: 0.14,
    envMapIntensity: 1.35
  });
  phoneRig.add(new THREE.Mesh(bodyGeom, titaniumMat));

  // Luminous thin rim line along the right titanium edge
  const bezelGeom = createRoundedScreenGeom(phoneW - 0.08, phoneH - 0.08, phoneR - 0.04);
  const bezelMesh = new THREE.Mesh(
    bezelGeom,
    new THREE.MeshPhysicalMaterial({ color: 0x050507, metalness: 0.12, roughness: 0.06, clearcoat: 1.0 })
  );
  bezelMesh.position.z = phoneD / 2 + 0.034;
  phoneRig.add(bezelMesh);

  // Media Loader: Warm Studio Placeholder + Instant Poster + Decoded VideoTexture Upgrade
  const loader = new THREE.TextureLoader();
  const placeholderTex = new THREE.DataTexture(new Uint8Array([233, 228, 220, 255]), 1, 1);
  placeholderTex.colorSpace = THREE.NoColorSpace;
  placeholderTex.needsUpdate = true;

  let lastLoading = false;
  const setLoading = (flag) => {
    if (flag === lastLoading) return;
    lastLoading = flag;
    onLoadingChange?.(flag);
  };

  let sideCardsReady = false;
  const getPoster = (e) => (e && e.posterReady ? e.posterTex : placeholderTex);
  const getBestTex = (e) => (e && e.videoReady ? e.videoTex : getPoster(e));

  const warmVideo = (entry) => {
    if (!entry || REDUCED_MOTION) return;
    if (!entry.video.hasAttribute('src')) {
      entry.video.preload = 'auto';
      entry.video.src = entry.videoUrl;
      entry.video.load();
    }
  };

  const warmNeighbors = (idx) => {
    if (REDUCED_MOTION) return;
    const nextIdx = (idx + 1) % entries.length;
    const prevIdx = (idx - 1 + entries.length) % entries.length;
    warmVideo(entries[nextIdx]);
    warmVideo(entries[prevIdx]);
  };

  const entries = items.map((item, idx) => {
    const posterUrl = item.phonePoster || item.poster;
    const videoUrl = item.phoneVideo || item.video;

    const video = document.createElement('video');
    video.muted = true;
    video.loop = true;
    video.playsInline = true;
    video.preload = 'none';
    video.crossOrigin = 'anonymous';

    const videoTex = new THREE.VideoTexture(video);
    videoTex.colorSpace = THREE.NoColorSpace;
    videoTex.minFilter = THREE.LinearFilter;
    videoTex.magFilter = THREE.LinearFilter;
    videoTex.anisotropy = maxAniso;
    videoTex.generateMipmaps = false;

    const entry = {
      item,
      posterUrl,
      videoUrl,
      posterTex: placeholderTex,
      posterReady: false,
      video,
      videoTex,
      videoReady: false,
      frameReq: null
    };

    entry.posterTex = loader.load(posterUrl, (tex) => {
      tex.colorSpace = THREE.NoColorSpace;
      tex.minFilter = THREE.LinearMipmapLinearFilter;
      tex.magFilter = THREE.LinearFilter;
      tex.anisotropy = maxAniso;
      entry.posterReady = true;
      if (idx === currentIdx && !entry.videoReady) {
        if (screenUniforms.uTexB.value === placeholderTex) screenUniforms.uTexB.value = tex;
        if (screenUniforms.uTexA.value === placeholderTex) screenUniforms.uTexA.value = tex;
      }
      if (sideCardsReady) updateSideCards();
      if (REDUCED_MOTION && isVisible) renderFrame();
    });
    entry.posterTex.colorSpace = THREE.NoColorSpace;
    entry.posterTex.anisotropy = maxAniso;

    const commitVideoFrame = () => {
      entry.frameReq = null;
      if (video.readyState >= 2 && video.videoWidth > 0) {
        entry.videoReady = true;
        if (idx === currentIdx) {
          screenUniforms.uTexB.value = videoTex;
          setLoading(false);
          warmNeighbors(idx);
        }
      }
    };
    const scheduleCommit = () => {
      if (entry.videoReady) {
        if (idx === currentIdx) {
          screenUniforms.uTexB.value = videoTex;
          setLoading(false);
        }
        return;
      }
      if (video.requestVideoFrameCallback) {
        if (entry.frameReq === null) {
          entry.frameReq = video.requestVideoFrameCallback(commitVideoFrame);
        }
      } else {
        commitVideoFrame();
      }
    };
    video.addEventListener('playing', scheduleCommit);
    video.addEventListener('loadeddata', () => {
      if (!video.paused) scheduleCommit();
    });
    video.addEventListener('waiting', () => {
      if (idx === currentIdx && isVisible && !REDUCED_MOTION) setLoading(true);
    });
    video.addEventListener('error', () => {
      if (idx === currentIdx) setLoading(false);
    });
    return entry;
  });

  // Active Screen with Custom GLSL Chromatic Prism Wipe Shader
  const screenW = phoneW - 0.19;
  const screenH = phoneH - 0.21;
  const screenUniforms = {
    uTexA: { value: getPoster(entries[0]) },
    uTexB: { value: getPoster(entries[0]) },
    uMix: { value: 1.0 },
    uDir: { value: 1.0 }
  };
  const screenMat = new THREE.ShaderMaterial({
    vertexShader: SCREEN_WIPE_VERT,
    fragmentShader: SCREEN_WIPE_FRAG,
    uniforms: screenUniforms,
    toneMapped: false
  });
  const screenMesh = new THREE.Mesh(createRoundedScreenGeom(screenW, screenH, phoneR - 0.1), screenMat);
  screenMesh.position.z = phoneD / 2 + 0.039;
  phoneRig.add(screenMesh);

  // Dynamic Island
  const island = new THREE.Mesh(
    createRoundedScreenGeom(0.45, 0.105, 0.052),
    new THREE.MeshBasicMaterial({ color: 0x050507 })
  );
  island.position.set(0, screenH / 2 - 0.135, phoneD / 2 + 0.044);
  phoneRig.add(island);

  // Side Titanium Hardware Buttons
  const btnMat = new THREE.MeshPhysicalMaterial({ color: 0xd6d1c9, metalness: 0.92, roughness: 0.18 });
  const pwr = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.44, 0.06), btnMat);
  pwr.position.set(phoneW / 2 + 0.036, 0.45, 0);
  phoneRig.add(pwr);
  const vUp = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.28, 0.06), btnMat);
  vUp.position.set(-phoneW / 2 - 0.036, 0.65, 0);
  phoneRig.add(vUp);
  const vDn = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.28, 0.06), btnMat);
  vDn.position.set(-phoneW / 2 - 0.036, 0.25, 0);
  phoneRig.add(vDn);

  // Back Plate + Triple Pro Camera Array
  const backMesh = new THREE.Mesh(
    createRoundedScreenGeom(phoneW - 0.08, phoneH - 0.08, phoneR - 0.04),
    new THREE.MeshPhysicalMaterial({ color: 0x0f0f14, metalness: 0.45, roughness: 0.3, clearcoat: 0.6 })
  );
  backMesh.rotation.y = Math.PI;
  backMesh.position.z = -(phoneD / 2 + 0.034);
  phoneRig.add(backMesh);

  const camBump = new THREE.Mesh(
    new RoundedBoxGeometry(0.76, 0.78, 0.06, 4, 0.14),
    titaniumMat
  );
  camBump.position.set(0.42, 1.24, -(phoneD / 2 + 0.054));
  phoneRig.add(camBump);

  const lensGeom = new THREE.CylinderGeometry(0.135, 0.135, 0.045, 24);
  const lensMat = new THREE.MeshPhysicalMaterial({ color: 0x05050a, metalness: 0.95, roughness: 0.05, clearcoat: 1.0 });
  [[0.24, 1.42], [0.24, 1.06], [0.58, 1.24]].forEach(([lx, ly]) => {
    const l = new THREE.Mesh(lensGeom, lensMat);
    l.rotation.x = Math.PI / 2;
    l.position.set(lx, ly, -(phoneD / 2 + 0.084));
    phoneRig.add(l);
  });

  // Floating 3D Companion Preview Slabs (Prev & Next Case in Deep 3D Space!)
  const makeSideCard = (xPos, rotY) => {
    const g = new THREE.Group();
    const frame = new THREE.Mesh(
      new RoundedBoxGeometry(1.32, 2.28, 0.05, 3, 0.08),
      new THREE.MeshPhysicalMaterial({ color: 0xe2dcd3, metalness: 0.25, roughness: 0.35 })
    );
    g.add(frame);
    const imgMat = new THREE.ShaderMaterial({
      vertexShader: SCREEN_WIPE_VERT,
      fragmentShader: SIDE_CARD_FRAG,
      uniforms: {
        uMap: { value: getPoster(entries[0]) },
        uDim: { value: 0.90 }
      },
      toneMapped: false
    });
    const img = new THREE.Mesh(createRoundedScreenGeom(1.22, 2.18, 0.07), imgMat);
    img.position.z = 0.028;
    g.add(img);
    g.position.set(xPos, 0.15, -2.35);
    g.rotation.y = rotY;
    scene.add(g);
    return { group: g, imgMat, baseX: xPos, baseY: 0.15 };
  };
  const leftCard = makeSideCard(-3.15, 0.42);
  const rightCard = makeSideCard(3.15, -0.42);
  sideCardsReady = true;

  // Soft sunlit architectural floor shadow & subtle warm bounce under phone
  const floorGlowMat = new THREE.MeshBasicMaterial({
    map: createRadialGlowTexture('rgba(20, 18, 16, 0.22)', 'rgba(255, 74, 31, 0.06)'),
    color: new THREE.Color(0xffffff),
    transparent: true,
    depthWrite: false
  });
  const underGlow = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 1.6), floorGlowMat);
  underGlow.rotation.x = -Math.PI / 2;
  underGlow.position.set(0, -1.96, 0);
  scene.add(underGlow);

  // Per-case color palette & signature 3D angles
  const accentColors = [
    new THREE.Color(0xff4a1f), // KELO: warm fire orange
    new THREE.Color(0xff9b3d), // MRAMOR: warm architectural gold
    new THREE.Color(0xff5226), // KRES L75: sunset timber orange
    new THREE.Color(0xff602e), // TELEI: studio vermilion
    new THREE.Color(0x38bdf8), // LEGENDA: icy winter steam cyan
    new THREE.Color(0xff3b2f)  // EVADESIGN: electric coral
  ];
  const poses = [
    { rx: 0.04, ry: -0.22, rz: 0.02 },
    { rx: -0.05, ry: 0.24, rz: -0.028 },
    { rx: 0.06, ry: -0.19, rz: 0.03 },
    { rx: -0.04, ry: 0.21, rz: -0.024 },
    { rx: 0.05, ry: -0.24, rz: 0.022 },
    { rx: 0.02, ry: 0.18, rz: -0.02 }
  ];

  let currentIdx = 0;
  let wipeProgress = 1.0;
  let scrollTwist = 0;
  let curRot = { x: 0.04, y: -0.22, z: 0.02 };
  let tgtRot = { x: 0.04, y: -0.22, z: 0.02 };
  let curAccent = accentColors[0].clone();
  let tgtAccent = accentColors[0].clone();
  const pointer = { x: 0, y: 0 };
  let isVisible = false;
  let rafId = 0;
  const clock = new THREE.Clock();

  function updateSideCards() {
    const prevIdx = (currentIdx - 1 + entries.length) % entries.length;
    const nextIdx = (currentIdx + 1) % entries.length;
    leftCard.imgMat.uniforms.uMap.value = getPoster(entries[prevIdx]);
    rightCard.imgMat.uniforms.uMap.value = getPoster(entries[nextIdx]);
  }

  // Do not request clips while the visitor scrolls rapidly through several cases.
  let playTimer;
  function syncCaseVideo() {
    clearTimeout(playTimer);
    entries.forEach((entry, i) => {
      if (!isVisible || i !== currentIdx) entry.video.pause();
    });
    if (!isVisible || REDUCED_MOTION) {
      setLoading(false);
      return;
    }
    const entry = entries[currentIdx];
    const isPlayingReady = entry.videoReady && entry.video.readyState >= 3 && !entry.video.paused;
    setLoading(!isPlayingReady);
    const start = () => {
      if (!isVisible || entry !== entries[currentIdx]) return;
      warmVideo(entry);
      entry.video.play().then(() => {
        if (entry === entries[currentIdx] && entry.videoReady) {
          screenUniforms.uTexB.value = entry.videoTex;
          setLoading(false);
          warmNeighbors(currentIdx);
        }
      }).catch(() => {
        if (entry === entries[currentIdx]) setLoading(false);
      });
    };
    if (entry.videoReady || entry.video.readyState >= 2) start();
    else playTimer = setTimeout(start, 45);
  }

  function activateCase(idx, withWipe = true) {
    const safeIdx = ((idx % entries.length) + entries.length) % entries.length;
    const prevIdx = currentIdx;
    currentIdx = safeIdx;

    const prevEntry = entries[prevIdx];
    const nextEntry = entries[safeIdx];

    // Setup GLSL transition textures (never fall back to unready black texture)
    screenUniforms.uTexA.value = getBestTex(prevEntry);
    screenUniforms.uTexB.value = getBestTex(nextEntry);
    screenUniforms.uDir.value = safeIdx >= prevIdx ? 1.0 : -1.0;
    wipeProgress = !REDUCED_MOTION && withWipe && safeIdx !== prevIdx ? 0.0 : 1.0;
    screenUniforms.uMix.value = wipeProgress;

    syncCaseVideo();

    const pose = poses[safeIdx % poses.length];
    tgtRot = { x: pose.rx, y: pose.ry, z: pose.rz };
    if (!REDUCED_MOTION && withWipe && safeIdx !== prevIdx) {
      const dir = safeIdx > prevIdx ? 1 : -1;
      curRot.y -= dir * 0.92;
    }
    tgtAccent = accentColors[safeIdx % accentColors.length];
    updateSideCards();
  }

  activateCase(0, false);
  // Pre-buffer the active lightweight clip immediately once showcase mounts ahead of viewport
  warmVideo(entries[0]);

  const onResize = () => {
    const w = canvas.clientWidth || window.innerWidth;
    const h = canvas.clientHeight || window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / Math.max(h, 1);
    camera.updateProjectionMatrix();

    leftCard.group.visible = true;
    rightCard.group.visible = true;

    const halfTan = Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5));
    let sideX, sideY, sideZ, sideScale, sideRot;

    if (w < 640) {
      phoneRig.scale.setScalar(0.58);
      phoneRig.position.y = 0.86;
      underGlow.position.y = -0.52;
      underGlow.scale.set(0.62, 0.62, 1);

      sideZ = -1.65;
      sideScale = 0.62;
      sideY = 0.84;
      sideRot = 0.48;
      const halfVis = (camera.position.z - sideZ) * halfTan * camera.aspect;
      // Keep ~30-35% of both companion phones peeking cleanly at left/right screen edges
      sideX = Math.max(1.16, halfVis + 0.06);
    } else if (w < 980) {
      phoneRig.scale.setScalar(0.84);
      phoneRig.position.y = 0.28;
      underGlow.position.y = -1.68;
      underGlow.scale.set(0.86, 0.86, 1);

      sideZ = -2.1;
      sideScale = 0.80;
      sideY = 0.28;
      sideRot = 0.44;
      const halfVis = (camera.position.z - sideZ) * halfTan * camera.aspect;
      sideX = Math.max(1.95, Math.min(2.85, halfVis * 0.86));
    } else {
      phoneRig.scale.setScalar(0.92);
      phoneRig.position.y = 0.16;
      underGlow.position.y = -1.96;
      underGlow.scale.set(1, 1, 1);

      sideZ = -2.35;
      sideScale = 1.0;
      sideY = 0.15;
      sideRot = 0.42;
      sideX = 3.15;
    }

    leftCard.baseX = -sideX;
    leftCard.baseY = sideY;
    leftCard.group.position.set(-sideX, sideY, sideZ);
    leftCard.group.scale.setScalar(sideScale);
    leftCard.group.rotation.y = sideRot;

    rightCard.baseX = sideX;
    rightCard.baseY = sideY;
    rightCard.group.position.set(sideX, sideY, sideZ);
    rightCard.group.scale.setScalar(sideScale);
    rightCard.group.rotation.y = -sideRot;
  };
  onResize();
  window.addEventListener('resize', onResize, { passive: true });
  window.addEventListener('pointermove', (e) => {
    pointer.x = (e.clientX / window.innerWidth - 0.5) * 2;
    pointer.y = (e.clientY / window.innerHeight - 0.5) * 2;
  }, { passive: true });

  const renderFrame = () => {
    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.elapsedTime;
    const m = REDUCED_MOTION ? 0 : 1;

    // Smooth GLSL wipe progress
    if (wipeProgress < 1.0) {
      wipeProgress = Math.min(1.0, wipeProgress + dt * 2.15);
      // Ease out cubic
      const eased = 1 - Math.pow(1 - wipeProgress, 3);
      screenUniforms.uMix.value = eased;
    }

    // Smooth dynamic accent lighting transition (frame-rate independent)
    curAccent.lerp(tgtAccent, dampAlpha(0.06, dt));
    accentLight.color.copy(curAccent);
    sideRimLight.color.copy(curAccent);
    floorGlowMat.color.copy(curAccent);

    const desY = tgtRot.y + pointer.x * 0.24 + scrollTwist;
    const desX = tgtRot.x + pointer.y * 0.12;
    const desZ = tgtRot.z + Math.sin(t * 0.85) * 0.015 * m;

    const rotA = dampAlpha(0.085, dt);
    curRot.x += (desX - curRot.x) * rotA;
    curRot.y += (desY - curRot.y) * rotA;
    curRot.z += (desZ - curRot.z) * rotA;

    phoneRig.rotation.set(curRot.x, curRot.y, curRot.z);
    phoneRig.position.x = pointer.x * 0.09;
    const baseY = window.innerWidth < 640 ? 0.86 : window.innerWidth < 980 ? 0.28 : 0.16;
    phoneRig.position.y = baseY + Math.sin(t * 1.35) * 0.045 * m;

    // Parallax float on companion 3D cards
    if (leftCard.group.visible) {
      const sideShift = (window.innerWidth < 640 ? 0.04 : 0.18) * pointer.x + scrollTwist * (window.innerWidth < 640 ? 0.2 : 0.6);
      leftCard.group.position.x = leftCard.baseX - sideShift;
      leftCard.group.position.y = leftCard.baseY + Math.sin(t * 1.1) * 0.06 * m;
      rightCard.group.position.x = rightCard.baseX - sideShift;
      rightCard.group.position.y = rightCard.baseY + Math.cos(t * 1.1) * 0.06 * m;
    }

    const active = entries[currentIdx];
    if (active && active.videoReady && active.video.readyState >= 2) {
      if (screenUniforms.uTexB.value !== active.videoTex) {
        screenUniforms.uTexB.value = active.videoTex;
      }
      // THREE.VideoTexture marks only newly decoded frames for upload.
    }

    renderer.render(scene, camera);

    if (isVisible && !REDUCED_MOTION) {
      rafId = requestAnimationFrame(renderFrame);
    } else {
      rafId = 0;
    }
  };

  let contextLost = false;
  bindContextLoss(
    canvas,
    () => {
      contextLost = true;
      if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
    },
    () => {
      contextLost = false;
      if (isVisible && !rafId) { clock.getDelta(); renderFrame(); }
    }
  );

  watchVis(canvas, (vis) => {
    isVisible = vis;
    syncCaseVideo();
    if (vis && !contextLost) {
      if (!rafId) {
        clock.getDelta();
        renderFrame();
      }
    }
  });

  return {
    setCase(idx, withWipe = true) {
      activateCase(idx, withWipe);
      if (REDUCED_MOTION) renderFrame();
    },
    setLocalProgress(localP) {
      scrollTwist = (localP - 0.5) * 0.44;
      if (REDUCED_MOTION) renderFrame();
    }
  };
}

// ==========================================================================
// 3. WEBGL GLSL LIQUID LASER SCANNER — Interactive Before / After
// ==========================================================================
const BA_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const BA_FRAG = /* glsl */ `
  uniform sampler2D uBefore;
  uniform sampler2D uAfter;
  uniform vec2 uRes;
  uniform vec2 uImgRes;
  uniform float uPos;
  uniform float uVel;
  uniform float uTime;
  varying vec2 vUv;

  vec2 coverUv(vec2 uv, vec2 planeRes, vec2 texRes) {
    float pRatio = planeRes.x / max(planeRes.y, 1.0);
    float tRatio = texRes.x / max(texRes.y, 1.0);
    vec2 scale = pRatio > tRatio
      ? vec2(1.0, tRatio / pRatio)
      : vec2(pRatio / tRatio, 1.0);
    return (uv - 0.5) * scale + 0.5;
  }

  void main() {
    vec2 uv = coverUv(vUv, uRes, uImgRes);

    // Center-pinned elastic wave: beam always passes dead-center through the handle at y = 0.5
    float centerPin = sin((vUv.y - 0.5) * 3.1415926);
    float bend = centerPin * clamp(uVel, -0.9, 0.9) * 0.012;
    float lineX = clamp(uPos + bend, 0.0, 1.0);
    float dist = vUv.x - lineX;

    // Physical refractive pinch right near the scanner line
    float nearLine = exp(-pow(dist * 26.0, 2.0));
    float disp = nearLine * (0.009 + min(abs(uVel), 1.2) * 0.032) * sign(dist);
    float chroma = nearLine * (0.004 + min(abs(uVel), 1.2) * 0.015);

    vec2 uvBefore = clamp(uv + vec2(disp, 0.0), 0.001, 0.999);
    vec2 uvAfter  = clamp(uv - vec2(disp, 0.0), 0.001, 0.999);

    vec3 colBefore = vec3(
      texture2D(uBefore, clamp(uvBefore + vec2(chroma, 0.0), 0.001, 0.999)).r,
      texture2D(uBefore, uvBefore).g,
      texture2D(uBefore, clamp(uvBefore - vec2(chroma, 0.0), 0.001, 0.999)).b
    );

    vec3 colAfter = vec3(
      texture2D(uAfter, clamp(uvAfter + vec2(chroma, 0.0), 0.001, 0.999)).r,
      texture2D(uAfter, uvAfter).g,
      texture2D(uAfter, clamp(uvAfter - vec2(chroma, 0.0), 0.001, 0.999)).b
    );

    // Subtle cool desaturation on "Before" side makes "After" pop even harder
    float mask = smoothstep(-0.004, 0.004, dist);
    vec3 col = mix(colBefore, colAfter, mask);

    // Signature hot #ff4a1f glowing laser seam
    float coreBeam = exp(-pow(dist * 260.0, 2.0));
    float haloBeam = exp(-pow(dist * 34.0, 2.0)) * (0.45 + abs(uVel) * 1.4);
    col += vec3(1.0, 0.30, 0.12) * haloBeam;
    col += vec3(1.0, 0.78, 0.65) * coreBeam * 0.95;

    gl_FragColor = vec4(col, 1.0);
    #include <colorspace_fragment>
  }
`;

export function initCompareGLSL(canvas, initialBefore, initialAfter, onPosUpdate, onReadyChange) {
  if (!canvas || !hasWebGL()) return null;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setClearColor(0xebe6de, 1);
  const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());

  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const loader = new THREE.TextureLoader();

  const imgRes = new THREE.Vector2(9, 16);
  let generation = 0;
  let loadedInGen = 0;
  let pairReady = false;

  const loadTex = (url) => {
    const id = generation;
    const texture = loader.load(
      url,
      (loaded) => {
        if (id !== generation) return;
        imgRes.set(loaded.image.width, loaded.image.height);
        loadedInGen++;
        if (loadedInGen >= 2) {
          pairReady = true;
          const cw = canvas.clientWidth, ch = canvas.clientHeight;
          if (cw && ch) {
            renderer.setSize(cw, ch, false);
            uniforms.uRes.value.set(cw, ch);
            renderer.render(scene, camera);
          }
          onReadyChange?.(true);
          requestDraw();
        }
      },
      undefined,
      () => {
        if (id !== generation) return;
        pairReady = false;
        onReadyChange?.(false);
      }
    );
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.minFilter = THREE.LinearFilter;
    texture.magFilter = THREE.LinearFilter;
    texture.anisotropy = maxAniso;
    texture.generateMipmaps = false;
    return texture;
  };

  const uniforms = {
    uBefore: { value: loadTex(initialBefore) },
    uAfter: { value: loadTex(initialAfter) },
    uRes: { value: new THREE.Vector2(450, 800) },
    uImgRes: { value: imgRes },
    uPos: { value: 0.52 },
    uVel: { value: 0.0 },
    uTime: { value: 0.0 }
  };

  const quad = new THREE.Mesh(
    new THREE.PlaneGeometry(2, 2),
    new THREE.ShaderMaterial({ vertexShader: BA_VERT, fragmentShader: BA_FRAG, uniforms })
  );
  scene.add(quad);

  let targetPos = 0.52;
  let currentPos = 0.52;
  let isVisible = false;
  let rafId = 0;
  function requestDraw() {
    if (isVisible && pairReady && !rafId) rafId = requestAnimationFrame(renderFrame);
  }
  function renderFrame() {
    rafId = 0;
    if (!isVisible || !pairReady) return;
    const velocity = REDUCED_MOTION ? 0 : (targetPos - currentPos) * 18;
    currentPos = targetPos;
    uniforms.uPos.value = currentPos;
    const speed = uniforms.uVel.value * .78 + velocity * .22;
    uniforms.uVel.value = Math.abs(speed) > .0005 ? speed : 0;
    onPosUpdate?.(currentPos);
    renderer.render(scene, camera);
    if (uniforms.uVel.value) requestDraw();
  }
  new ResizeObserver(() => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    uniforms.uRes.value.set(w, h);
    if (pairReady) renderer.render(scene, camera);
    requestDraw();
  }).observe(canvas);
  bindContextLoss(
    canvas,
    () => {
      if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
      onReadyChange?.(false);
    },
    () => {
      if (pairReady) {
        onReadyChange?.(true);
        requestDraw();
      }
    }
  );
  watchVis(canvas, (vis) => {
    isVisible = vis;
    if (vis) requestDraw();
  }, '360px 0px');
  return {
    setPos(p01) {
      targetPos = Math.max(0, Math.min(1, p01));
      requestDraw();
    },
    setImages(beforeUrl, afterUrl) {
      generation++;
      loadedInGen = 0;
      pairReady = false;
      onReadyChange?.(false);
      uniforms.uBefore.value.dispose();
      uniforms.uAfter.value.dispose();
      uniforms.uBefore.value = loadTex(beforeUrl);
      uniforms.uAfter.value = loadTex(afterUrl);
    }
  };
}

// ==========================================================================
// 4. 3D EXPLODED CINEMA RIG — Storyboard panels and 29-bar waveform
// ==========================================================================
export function initProcessExplodedRig(canvas, posters, options = {}) {
  if (!canvas || !hasWebGL()) return null;

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance'
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.04;

  const scene = new THREE.Scene();
  scene.environment = createStudioEnv(renderer);

  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 45);
  camera.position.set(0, 0, 7.1);

  const keyLight = new THREE.DirectionalLight(0xfffaf2, 2.2);
  keyLight.position.set(4, 6, 5);
  scene.add(keyLight);

  const fillLight = new THREE.HemisphereLight(0xf6f4ef, 0xd8d0c4, 1.0);
  scene.add(fillLight);

  const hotLight = new THREE.PointLight(0xff4a1f, 8, 14, 1.6);
  hotLight.position.set(0, -1.5, 2.8);
  scene.add(hotLight);

  const root = new THREE.Group();
  scene.add(root);

  // Datum grid lives BELOW the prints. No independent wire cube cutting through a photograph.
  const floorGrid = new THREE.GridHelper(4.8, 16, 0xff4a1f, 0xd4cdc2);
  floorGrid.position.y = -1.54;
  floorGrid.position.z = -0.5;
  floorGrid.scale.z = 0.52;
  floorGrid.material.transparent = true;
  floorGrid.material.depthWrite = false;
  root.add(floorGrid);

  // One rounded path per 9:16 photograph. Its vertices are the rim's inner edge;
  // the solid back is extruded away from the face. Both surfaces stay coplanar at z=0.
  const height = 2.44, width = height * 9 / 16, radius = .045, rim = .022;
  const photoShape = createRoundedRectShape(width, height, radius);
  const frameShape = createRoundedRectShape(width + 2 * rim, height + 2 * rim, radius + rim);
  const backing = new THREE.ExtrudeGeometry(frameShape, { depth: .065, bevelEnabled: false, curveSegments: 24 });
  backing.translate(0, 0, -.066);
  frameShape.holes.push(photoShape);
  const border = new THREE.ShapeGeometry(frameShape, 24);
  const face = createRoundedScreenGeom(width, height, radius);
  const frameMat = new THREE.MeshPhysicalMaterial({color: 0x343135, metalness: .7, roughness: .28, clearcoat: .55});
  const loader = new THREE.TextureLoader();
  let centerPictureMesh = null;
  let centerPosterMat = null;
  const slabs = posters.slice(0, 3).map((src, i) => {
    const slab = new THREE.Group();
    const map = loader.load(src, (texture) => {
      // Center crop only if a future poster differs from the native screen aspect.
      const ratio = texture.image.width / texture.image.height / (width / height);
      texture.repeat.set(Math.min(1, 1 / ratio), Math.min(1, ratio));
      texture.offset.set((1 - texture.repeat.x) / 2, (1 - texture.repeat.y) / 2);
      if (REDUCED_MOTION) renderFrame();
    });
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    const mat = new THREE.MeshBasicMaterial({map, toneMapped: false});
    const picture = new THREE.Mesh(face, mat);
    if (i === 1) {
      centerPictureMesh = picture;
      centerPosterMat = mat;
    }
    const outline = new THREE.Mesh(border, new THREE.MeshBasicMaterial({
      color: i === 1 ? 0xff4a1f : 0x877e72, toneMapped: false
    }));
    slab.add(new THREE.Mesh(backing, frameMat), picture, outline);
    root.add(slab);
    return slab;
  });

  // Live 9:16 VideoTexture on the center 3D slab during Stages 03 (Motion & Sound) and 04 (Master)
  const videoSrc = options.videoSrc || '';
  let slabVideo = null;
  let slabVideoMat = null;
  let slabVideoReady = false;
  if (videoSrc && !REDUCED_MOTION) {
    slabVideo = document.createElement('video');
    slabVideo.muted = true;
    slabVideo.loop = true;
    slabVideo.playsInline = true;
    slabVideo.preload = 'none';
    slabVideo.crossOrigin = 'anonymous';
    const vTex = new THREE.VideoTexture(slabVideo);
    vTex.colorSpace = THREE.SRGBColorSpace;
    vTex.minFilter = THREE.LinearFilter;
    vTex.magFilter = THREE.LinearFilter;
    slabVideoMat = new THREE.MeshBasicMaterial({ map: vTex, toneMapped: false });
    slabVideo.addEventListener('playing', () => {
      slabVideoReady = true;
      if (centerPictureMesh && stage >= 2) {
        centerPictureMesh.material = slabVideoMat;
      }
    });
  }

  // Smooth interactive 3D tilt following cursor/pointer inside the card
  const tiltTarget = { x: 0, y: 0 };
  const tiltCur = { x: 0, y: 0 };
  const cardEl = canvas.parentElement || canvas;
  cardEl.addEventListener('pointermove', (e) => {
    const r = cardEl.getBoundingClientRect();
    if (!r.width || !r.height) return;
    tiltTarget.x = ((e.clientX - r.left) / r.width - 0.5) * 2;
    tiltTarget.y = ((e.clientY - r.top) / r.height - 0.5) * 2;
  }, { passive: true });
  cardEl.addEventListener('pointerleave', () => {
    tiltTarget.x = 0;
    tiltTarget.y = 0;
  }, { passive: true });

  // Layer 4: 29-Bar Crisp Electric Vermilion 3D Audio Waveform Arc (Italian Industrial Sculpture)
  const barsGroup = new THREE.Group();
  barsGroup.position.set(0, -1.12, 0.85);
  barsGroup.visible = false;
  const bars = [];
  const barCount = 29;
  const barGeom = new RoundedBoxGeometry(0.065, 1, 0.065, 2, 0.015);
  const barMat = new THREE.MeshStandardMaterial({
    color: 0xff4a1f,
    emissive: 0xff4a1f,
    emissiveIntensity: 0.35,
    roughness: 0.32,
    metalness: 0.15
  });
  for (let i = 0; i < barCount; i++) {
    const b = new THREE.Mesh(barGeom, barMat);
    const n = (i - (barCount - 1) / 2) / ((barCount - 1) / 2); // -1..1
    b.position.x = n * 1.95;
    b.position.z = -Math.abs(n) * 0.35; // gentle cinema arc
    barsGroup.add(b);
    bars.push(b);
  }
  root.add(barsGroup);

  // Layer 5: Master Cinema Halo Ring (illuminates on Stage 3 Master Ready)
  const masterRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.75, 0.024, 16, 100),
    new THREE.MeshBasicMaterial({ color: 0xff4a1f, transparent: true, opacity: 0.0 })
  );
  masterRing.position.z = -0.35;
  root.add(masterRing);

  let stage = 0;
  let isVisible = false;
  let rafId = 0;
  const clock = new THREE.Clock();

  const syncCenterVideo = () => {
    if (!slabVideo || !centerPictureMesh) return;
    const dialogOpen = Boolean(document.querySelector('dialog[open]'));
    const shouldPlay = isVisible && stage >= 2 && !document.hidden && !dialogOpen;
    if (shouldPlay) {
      if (!slabVideo.hasAttribute('src')) slabVideo.src = videoSrc;
      if (slabVideoReady && slabVideoMat) centerPictureMesh.material = slabVideoMat;
      slabVideo.play().catch(() => {});
    } else {
      if (!slabVideo.paused) slabVideo.pause();
      if (stage < 2 && centerPosterMat) centerPictureMesh.material = centerPosterMat;
    }
  };
  window.addEventListener('salty:dialog', syncCenterVideo);

  const onResize = () => {
    const w = canvas.clientWidth || 640;
    const h = canvas.clientHeight || 500;
    renderer.setSize(w, h, false);
    camera.aspect = w / Math.max(h, 1);
    const halfFov = THREE.MathUtils.degToRad(camera.fov / 2);
    camera.position.z = Math.max(7.1, 2.86 / (camera.aspect * Math.tan(halfFov)));
    camera.updateProjectionMatrix();
    if (REDUCED_MOTION) renderFrame();
  };


  let frameDt = 1 / 60;
  const lerp = (a, b, f) => REDUCED_MOTION ? b : a + (b - a) * dampAlpha(f, frameDt);

  const renderFrame = () => {
    frameDt = Math.min(clock.getDelta(), 0.05);
    const t = REDUCED_MOTION ? 0 : clock.elapsedTime;
    const m = REDUCED_MOTION ? 0 : 1;

    tiltCur.x = lerp(tiltCur.x, tiltTarget.x, 0.08);
    tiltCur.y = lerp(tiltCur.y, tiltTarget.y, 0.08);

    const targetRootY = (stage === 0 ? 0.38 : stage === 1 ? -0.045 : stage === 2 ? 0.24 : 0.0) + tiltCur.x * 0.26 * m;
    const targetRootX = (stage === 0 ? 0.24 : stage === 2 ? 0.08 : 0.04) + tiltCur.y * 0.14 * m;
    root.rotation.y = lerp(root.rotation.y, targetRootY + Math.sin(t * 0.5) * 0.095 * m, 0.07);
    root.rotation.x = lerp(root.rotation.x, targetRootX + Math.cos(t * 0.4) * 0.04 * m, 0.07);

    floorGrid.material.opacity = lerp(floorGrid.material.opacity, stage === 0 ? .7 : stage === 1 ? .24 : 0, .1);
    floorGrid.visible = floorGrid.material.opacity > .005;

    // Exploded view slab choreography
    slabs.forEach((slab, i) => {
      const off = i - 1; // -1, 0, 1
      let tx = 0, ty = 0, tz = 0, ry = 0, sc = 1;
      if (stage === 0) {
        tx = off * 0.34;
        ty = 0;
        tz = -i * .23;
        ry = .06;
        sc = .85;
      } else if (stage === 1) {
        // Full 3D Exploded Storyboard Fan
        tx = off * 1.68;
        ty = -Math.abs(off) * 0.12;
        tz = -Math.abs(off) * 0.42;
        ry = -off * .28;
        sc = 0.96;
      } else if (stage === 2) {
        // Z-Depth Stacked Motion Layers + Live Audio
        tx = off * 0.58;
        ty = 0.32 + off * 0.08;
        tz = off * 0.65;
        ry = -0.34 + off * 0.06;
        sc = 0.88;
      } else {
        // Stage 3: Locked Cinema Master Monolith
        tx = off * 0.03;
        ty = 0.05;
        tz = i === 1 ? 0.26 : -0.22 - i * .12;
        ry = 0;
        sc = i === 1 ? 1.14 : 0.86;
      }

      slab.position.x = lerp(slab.position.x, tx, 0.085);
      slab.position.y = lerp(slab.position.y, ty + Math.sin(t * 1.5 + i) * 0.045 * m, 0.085);
      slab.position.z = lerp(slab.position.z, tz, 0.085);
      slab.rotation.y = lerp(slab.rotation.y, ry, 0.085);
      slab.scale.setScalar(lerp(slab.scale.x, sc, 0.085));
    });

    // Bloom 3D audio bars
    barsGroup.visible = stage >= 2;
    const amp = stage === 2 ? 0.92 : stage === 3 ? 0.25 : 0.01;
    if (barsGroup.visible) {
      bars.forEach((b, i) => {
        const w = 1 - Math.abs(i - (barCount - 1) / 2) / (barCount / 2);
        const h = Math.max(0.05, (0.14 + Math.abs(Math.sin(t * 5.2 + i * 0.52)) * 0.96) * w * amp);
        b.scale.y = lerp(b.scale.y, h, 0.18);
        b.position.y = b.scale.y * 0.5;
      });
    }

    // Master halo ring glows on Stage 3
    const ringOp = stage === 3 ? 0.85 : 0.0;
    masterRing.material.opacity = lerp(masterRing.material.opacity, ringOp, 0.08);
    masterRing.rotation.z = t * 0.28 * m;
    masterRing.scale.setScalar(lerp(masterRing.scale.x, stage === 3 ? 1.05 : 0.75, 0.08));

    renderer.render(scene, camera);

    if (isVisible && !REDUCED_MOTION) {
      rafId = requestAnimationFrame(renderFrame);
    } else {
      rafId = 0;
    }
  };

  let contextLost = false;
  onResize();
  new ResizeObserver(onResize).observe(canvas);
  const sync = () => {
    syncCenterVideo();
    if (!isVisible || document.hidden || contextLost) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    } else if (!rafId) {
      clock.getDelta();
      renderFrame();
    }
  };
  bindContextLoss(
    canvas,
    () => { contextLost = true; sync(); },
    () => { contextLost = false; sync(); }
  );
  watchVis(canvas, (vis) => { isVisible = vis; sync(); });
  document.addEventListener('visibilitychange', sync);

  return {
    setStage(s) {
      stage = Math.max(0, Math.min(3, s));
      syncCenterVideo();
      if (REDUCED_MOTION) renderFrame();
    }
  };
}
