#!/usr/bin/env node
/**
 * Generates the PWA icon PNGs without any native deps (pure Node + zlib).
 * Design space is 512×512 — matches public/icons/icon.svg.
 *
 *   node scripts/make-icons.mjs
 */
import { deflateSync } from "node:zlib";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(ROOT, "public", "icons");

/* ---------------------------------------------------------------- tokens */
const GOLD_STOPS = [
  [0.0, [234, 223, 196]],
  [0.45, [201, 169, 106]],
  [1.0, [143, 116, 64]],
];
const BG_TOP = [26, 21, 19];
const BG_BOT = [15, 13, 12];

/* ------------------------------------------------------- geometry (512) */
const RING = { cx: 256, cy: 256, r: 200, half: 2 };
const DROP = { fillAlpha: 0.14, half: 2.5 };
const TIP = { x: 256, y: 138 };
const CIRC = { cx: 256, cy: 300, r: 86 };
const V_PATH = [
  { x1: 214, y1: 244, x2: 256, y2: 330 },
  { x1: 256, y1: 330, x2: 298, y2: 244 },
];
const V_HALF = 10;

function cubic(p0, p1, p2, p3, steps, out) {
  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    const u = 1 - t;
    out.push({
      x: u * u * u * p0.x + 3 * u * u * t * p1.x + 3 * u * t * t * p2.x + t * t * t * p3.x,
      y: u * u * u * p0.y + 3 * u * u * t * p1.y + 3 * u * t * t * p2.y + t * t * t * p3.y,
    });
  }
}

function buildDropPolygon() {
  const pts = [{ ...TIP }];
  // right side: tip → circle right point (342, 300)
  cubic(TIP, { x: 310, y: 200 }, { x: 342, y: 246 }, { x: CIRC.cx + CIRC.r, y: CIRC.cy }, 22, pts);
  // bottom arc: right → bottom → left (y-down, sweep through bottom)
  for (let i = 1; i <= 40; i++) {
    const th = (Math.PI * i) / 40;
    pts.push({ x: CIRC.cx + CIRC.r * Math.cos(th), y: CIRC.cy + CIRC.r * Math.sin(th) });
  }
  // left side: circle left point → tip
  cubic(
    { x: CIRC.cx - CIRC.r, y: CIRC.cy },
    { x: 170, y: 246 },
    { x: 202, y: 200 },
    TIP,
    22,
    pts
  );
  return pts;
}

const DROP_POLY = buildDropPolygon();

function polyBounds(poly) {
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const p of poly) {
    if (p.x < minX) minX = p.x;
    if (p.y < minY) minY = p.y;
    if (p.x > maxX) maxX = p.x;
    if (p.y > maxY) maxY = p.y;
  }
  return { minX, minY, maxX, maxY };
}
const DROP_BOUNDS = polyBounds(DROP_POLY);

/* --------------------------------------------------------------- raster */
function goldAt(x, y) {
  const t = Math.max(0, Math.min(1, (x / 512) * 0.55 + (y / 512) * 0.45));
  let a = GOLD_STOPS[0], b = GOLD_STOPS[GOLD_STOPS.length - 1];
  for (let i = 0; i < GOLD_STOPS.length - 1; i++) {
    if (t >= GOLD_STOPS[i][0] && t <= GOLD_STOPS[i + 1][0]) {
      a = GOLD_STOPS[i];
      b = GOLD_STOPS[i + 1];
      break;
    }
  }
  const span = b[0] - a[0] || 1;
  const f = (t - a[0]) / span;
  return [
    a[1][0] + (b[1][0] - a[1][0]) * f,
    a[1][1] + (b[1][1] - a[1][1]) * f,
    a[1][2] + (b[1][2] - a[1][2]) * f,
  ];
}

function pointInPoly(px, py, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i].x, yi = poly[i].y, xj = poly[j].x, yj = poly[j].y;
    if (yi > py !== yj > py && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi) {
      inside = !inside;
    }
  }
  return inside;
}

function distToSeg(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1, dy = y2 - y1;
  const len2 = dx * dx + dy * dy;
  let t = len2 ? ((px - x1) * dx + (py - y1) * dy) / len2 : 0;
  t = Math.max(0, Math.min(1, t));
  const ex = px - (x1 + t * dx), ey = py - (y1 + t * dy);
  return Math.hypot(ex, ey);
}

function distToPoly(px, py, poly) {
  let min = Infinity;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const d = distToSeg(px, py, poly[j].x, poly[j].y, poly[i].x, poly[i].y);
    if (d < min) min = d;
  }
  return min;
}

function sdRoundRect(px, py, w, h, r) {
  const qx = Math.abs(px - w / 2) - (w / 2 - r);
  const qy = Math.abs(py - h / 2) - (h / 2 - r);
  const ox = Math.max(qx, 0), oy = Math.max(qy, 0);
  return Math.hypot(ox, oy) + Math.min(Math.max(qx, qy), 0) - r;
}

/**
 * @param {number} size output px
 * @param {{maskable?: boolean, opaque?: boolean, scale?: number}} opts
 */
function render(size, opts = {}) {
  const maskable = !!opts.maskable;
  const opaque = !!opts.opaque;
  const scale = opts.scale ?? (maskable ? 0.9 : 1);
  const SS = 3;
  const radius = 0.219 * size;

  const out = new Uint8Array(size * size * 4);
  const accR = new Float64Array(size * size);
  const accG = new Float64Array(size * size);
  const accB = new Float64Array(size * size);
  const accA = new Float64Array(size * size);
  const n = SS * SS;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      for (let sy = 0; sy < SS; sy++) {
        for (let sx = 0; sx < SS; sx++) {
          const ox = x + (sx + 0.5) / SS;
          const oy = y + (sy + 0.5) / SS;

          // background (output space, full bleed)
          const g = oy / size;
          let r = BG_TOP[0] + (BG_BOT[0] - BG_TOP[0]) * g;
          let gr = BG_TOP[1] + (BG_BOT[1] - BG_TOP[1]) * g;
          let b = BG_TOP[2] + (BG_BOT[2] - BG_TOP[2]) * g;

          // soft gold glow
          const dCenter = Math.hypot(ox - size / 2, oy - size / 2) / (0.55 * size);
          if (dCenter < 1) {
            const f = (1 - dCenter) ** 2 * 0.16;
            r += (201 - r) * f;
            gr += (169 - gr) * f;
            b += (106 - b) * f;
          }

          // design-space transform for shapes
          const dx = 256 + (ox - size / 2) * (512 / size) / scale;
          const dy = 256 + (oy - size / 2) * (512 / size) / scale;

          // ring
          const dRing = Math.hypot(dx - RING.cx, dy - RING.cy) - RING.r;
          if (Math.abs(dRing) <= RING.half + 1) {
            const c = Math.abs(dRing) <= RING.half ? 1 : RING.half + 1 - Math.abs(dRing);
            const gold = goldAt(dx, dy);
            r += (gold[0] - r) * c * 0.85;
            gr += (gold[1] - gr) * c * 0.85;
            b += (gold[2] - b) * c * 0.85;
          }

          // droplet
          const inBounds =
            dx >= DROP_BOUNDS.minX - DROP.half - 1 &&
            dx <= DROP_BOUNDS.maxX + DROP.half + 1 &&
            dy >= DROP_BOUNDS.minY - DROP.half - 1 &&
            dy <= DROP_BOUNDS.maxY + DROP.half + 1;
          if (inBounds) {
            const inside = pointInPoly(dx, dy, DROP_POLY);
            let cov = 0;
            if (inside) cov = DROP.fillAlpha;
            const dEdge = distToPoly(dx, dy, DROP_POLY);
            if (dEdge <= DROP.half) {
              cov = Math.max(cov, 1 - (dEdge / DROP.half) * (1 - 0.55));
            } else if (dEdge <= DROP.half + 1) {
              cov = Math.max(cov, (DROP.half + 1 - dEdge) * 0.45);
            }
            if (cov > 0) {
              const gold = goldAt(dx, dy);
              r += (gold[0] - r) * cov;
              gr += (gold[1] - gr) * cov;
              b += (gold[2] - b) * cov;
            }
          }

          // V monogram
          for (const seg of V_PATH) {
            const d = distToSeg(dx, dy, seg.x1, seg.y1, seg.x2, seg.y2);
            if (d <= V_HALF + 1) {
              const cov = d <= V_HALF ? 1 : V_HALF + 1 - d;
              const gold = goldAt(dx, dy);
              r += (gold[0] - r) * cov;
              gr += (gold[1] - gr) * cov;
              b += (gold[2] - b) * cov;
              break;
            }
          }

          // alpha mask
          let a = 1;
          if (maskable || opaque) a = 1;
          else a = sdRoundRect(ox, oy, size, size, radius) <= 0 ? 1 : 0;

          const idx = y * size + x;
          accR[idx] += r * a;
          accG[idx] += gr * a;
          accB[idx] += b * a;
          accA[idx] += a;
        }
      }

      const idx = y * size + x;
      const aSum = accA[idx];
      const aOut = aSum / n;
      const o = idx * 4;
      if (aOut > 0) {
        out[o] = Math.round(accR[idx] / aSum);
        out[o + 1] = Math.round(accG[idx] / aSum);
        out[o + 2] = Math.round(accB[idx] / aSum);
        out[o + 3] = Math.round(aOut * 255);
      } else {
        out[o + 3] = 0;
      }
    }
  }
  return out;
}

/* ----------------------------------------------------------- PNG encode */
const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, "ascii");
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crc]);
}

function encodePng(size, rgba) {
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const stride = size * 4;
  const raw = Buffer.alloc((stride + 1) * size);
  for (let y = 0; y < size; y++) {
    raw[y * (stride + 1)] = 0; // filter: none
    Buffer.from(rgba.buffer, rgba.byteOffset + y * stride, stride).copy(
      raw,
      y * (stride + 1) + 1
    );
  }
  const idat = deflateSync(raw, { level: 9 });

  return Buffer.concat([
    sig,
    chunk("IHDR", ihdr),
    chunk("IDAT", idat),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

/* ------------------------------------------------------------------ run */
const targets = [
  { file: "icon-192.png", size: 192, opts: {} },
  { file: "icon-512.png", size: 512, opts: {} },
  { file: "maskable-512.png", size: 512, opts: { maskable: true, scale: 0.9 } },
  { file: "apple-touch-icon.png", size: 180, opts: { opaque: true, scale: 0.86 } },
];

mkdirSync(OUT, { recursive: true });
for (const t of targets) {
  const t0 = Date.now();
  const rgba = render(t.size, t.opts);
  const png = encodePng(t.size, rgba);
  writeFileSync(join(OUT, t.file), png);
  console.log(`✓ ${t.file} (${t.size}px, ${png.length} bytes, ${Date.now() - t0}ms)`);
}
console.log("Icons written to", OUT);
