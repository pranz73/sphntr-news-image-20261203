// THE MERIDIAN RECORD — 3 December 2026 in one image.
// Pure Node, zero dependencies: hand-coded 5x7 bitmap font, manual
// rasterization into an RGB buffer, hand-encoded PNG (zlib + CRC32).
// Fully deterministic: no clock, no randomness, no network.
import { deflateSync } from "node:zlib";

export const W = 1024;
export const H = 1024;

// ---- palette -------------------------------------------------------------
const PAPER = [246, 241, 229];
const INK = [26, 24, 22];
const RED = [148, 32, 32];
const GRAY = [96, 90, 82];
const FAINT = [176, 168, 152];
const SKY = [188, 198, 206];
const SEA = [70, 110, 138];
const FLAME = [214, 110, 34];
const SNOW = [232, 234, 236];

// ---- 5x7 bitmap font (authored for this entry) ---------------------------
const G = {
  " ": ["     ","     ","     ","     ","     ","     ","     "],
  A: [" ### ","#   #","#   #","#####","#   #","#   #","#   #"],
  B: ["#### ","#   #","#   #","#### ","#   #","#   #","#### "],
  C: [" ####","#    ","#    ","#    ","#    ","#    "," ####"],
  D: ["#### ","#   #","#   #","#   #","#   #","#   #","#### "],
  E: ["#####","#    ","#    ","#### ","#    ","#    ","#####"],
  F: ["#####","#    ","#    ","#### ","#    ","#    ","#    "],
  G: [" ####","#    ","#    ","#  ##","#   #","#   #"," ####"],
  H: ["#   #","#   #","#   #","#####","#   #","#   #","#   #"],
  I: ["#####","  #  ","  #  ","  #  ","  #  ","  #  ","#####"],
  J: ["#####","    #","    #","    #","    #","#   #"," ### "],
  K: ["#   #","#  # ","# #  ","##   ","# #  ","#  # ","#   #"],
  L: ["#    ","#    ","#    ","#    ","#    ","#    ","#####"],
  M: ["#   #","## ##","# # #","# # #","#   #","#   #","#   #"],
  N: ["#   #","##  #","# # #","#  ##","#   #","#   #","#   #"],
  O: [" ### ","#   #","#   #","#   #","#   #","#   #"," ### "],
  P: ["#### ","#   #","#   #","#### ","#    ","#    ","#    "],
  Q: [" ### ","#   #","#   #","#   #","# # #","#  # "," ## #"],
  R: ["#### ","#   #","#   #","#### ","# #  ","#  # ","#   #"],
  S: [" ####","#    ","#    "," ### ","    #","    #","#### "],
  T: ["#####","  #  ","  #  ","  #  ","  #  ","  #  ","  #  "],
  U: ["#   #","#   #","#   #","#   #","#   #","#   #"," ### "],
  V: ["#   #","#   #","#   #","#   #","#   #"," # # ","  #  "],
  W: ["#   #","#   #","#   #","# # #","# # #","## ##","#   #"],
  X: ["#   #"," # # ","  #  ","  #  ","  #  "," # # ","#   #"],
  Y: ["#   #","#   #"," # # ","  #  ","  #  ","  #  ","  #  "],
  Z: ["#####","    #","   # ","  #  "," #   ","#    ","#####"],
  a: ["     ","     "," ####","    #"," ####","#   #"," ####"],
  b: ["#    ","#    ","#### ","#   #","#   #","#   #","#### "],
  c: ["     ","     "," ####","#    ","#    ","#    "," ####"],
  d: ["    #","    #"," ####","#   #","#   #","#   #"," ####"],
  e: ["     ","     "," ### ","#   #","#####","#    "," ### "],
  f: ["  ## "," #   ","#### "," #   "," #   "," #   "," #   "],
  g: ["     ","     "," ####","#   #","#   #"," ####","    #"],
  h: ["#    ","#    ","#### ","#   #","#   #","#   #","#   #"],
  i: ["  #  ","     "," ##  ","  #  ","  #  ","  #  "," ### "],
  j: ["    #","     ","   ##","    #","    #","    #","#   #"],
  k: ["#    ","#    ","#  # ","# #  ","##   ","# #  ","#  # "],
  l: ["##   "," #   "," #   "," #   "," #   "," #   ","###  "],
  m: ["     ","     ","## # ","# # #","# # #","# # #","# # #"],
  n: ["     ","     ","#### ","#   #","#   #","#   #","#   #"],
  o: ["     ","     "," ### ","#   #","#   #","#   #"," ### "],
  p: ["     ","     ","#### ","#   #","#   #","#### ","#    "],
  q: ["     ","     "," ####","#   #","#   #"," ####","    #"],
  r: ["     ","     ","# ## ","##  #","#    ","#    ","#    "],
  s: ["     ","     "," ####","#    "," ### ","    #","#### "],
  t: [" #   "," #   ","#### "," #   "," #   "," #  #","  #  "],
  u: ["     ","     ","#   #","#   #","#   #","#  ##"," ## #"],
  v: ["     ","     ","#   #","#   #","#   #"," # # ","  #  "],
  w: ["     ","     ","#   #","# # #","# # #","# # #"," # # "],
  x: ["     ","     ","#   #"," # # ","  #  "," # # ","#   #"],
  y: ["     ","     ","#   #","#   #","#   #"," ####","    #"],
  z: ["     ","     ","#####","   # ","  #  "," #   ","#####"],
  "0": [" ### ","#  ##","# # #","##  #","#   #","#   #"," ### "],
  "1": ["  #  "," ##  ","# #  ","  #  ","  #  ","  #  ","#####"],
  "2": [" ### ","#   #","    #","   # ","  #  "," #   ","#####"],
  "3": ["#### ","    #","    #"," ### ","    #","    #","#### "],
  "4": ["   # ","  ## "," # # ","#  # ","#####","   # ","   # "],
  "5": ["#####","#    ","#### ","    #","    #","#   #"," ### "],
  "6": [" ### ","#    ","#    ","#### ","#   #","#   #"," ### "],
  "7": ["#####","    #","   # ","  #  ","  #  ","  #  ","  #  "],
  "8": [" ### ","#   #","#   #"," ### ","#   #","#   #"," ### "],
  "9": [" ### ","#   #","#   #"," ####","    #","    #"," ### "],
  ".": ["     ","     ","     ","     ","     ","     ","  #  "],
  ",": ["     ","     ","     ","     ","     ","  #  "," #   "],
  "'": ["  #  ","  #  "," #   ","     ","     ","     ","     "],
  "-": ["     ","     ","     ","#####","     ","     ","     "],
  ":": ["     ","  #  ","     ","     ","     ","  #  ","     "],
  ";": ["     ","  #  ","     ","     ","     ","  #  "," #   "],
  "!": ["  #  ","  #  ","  #  ","  #  ","  #  ","     ","  #  "],
  "?": [" ### ","#   #","    #","   # ","  #  ","     ","  #  "],
  "(": ["   # ","  #  "," #   "," #   "," #   ","  #  ","   # "],
  ")": [" #   ","  #  ","   # ","   # ","   # ","  #  "," #   "],
  "&": [" #   ","# #  ","# #  "," #   ","# # #","#  # "," ## #"],
  "/": ["    #","    #","   # ","  #  "," #   ","#    ","#    "],
  "%": ["##  #","## # ","    #","   # ","  #  "," # ##","#  ##"],
  "$": ["  #  "," ####","# #  "," ### ","  # #","#### ","  #  "],
  "+": ["     ","  #  ","  #  ","#####","  #  ","  #  ","     "],
  "=": ["     ","     ","#####","     ","#####","     ","     "],
  "*": ["     ","# # #"," ### ","#####"," ### ","# # #","     "],
};

// ---- framebuffer ---------------------------------------------------------
const buf = new Uint8Array(W * H * 3);
function px(x, y, c) {
  if (x < 0 || y < 0 || x >= W || y >= H) return;
  const i = (y * W + x) * 3;
  buf[i] = c[0]; buf[i + 1] = c[1]; buf[i + 2] = c[2];
}
function rect(x, y, w, h, c) {
  for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) px(i, j, c);
}
function hline(x, y, w, c, t = 1) { rect(x, y, w, t, c); }
function vline(x, y, h, c, t = 1) { rect(x, y, t, h, c); }
function line(x0, y0, x1, y1, c, t = 1) {
  const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
  for (let s = 0; s <= steps; s++) {
    const x = Math.round(x0 + ((x1 - x0) * s) / steps);
    const y = Math.round(y0 + ((y1 - y0) * s) / steps);
    rect(x, y, t, t, c);
  }
}
function disc(cx, cy, r, c) {
  for (let y = cy - r; y <= cy + r; y++)
    for (let x = cx - r; x <= cx + r; x++)
      if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r) px(x, y, c);
}
function ring(cx, cy, r, c, t = 2) {
  for (let y = cy - r - t; y <= cy + r + t; y++)
    for (let x = cx - r - t; x <= cx + r + t; x++) {
      const d = Math.sqrt((x - cx) * (x - cx) + (y - cy) * (y - cy));
      if (d >= r - t && d <= r + t) px(x, y, c);
    }
}
function tri(x0, y0, x1, y1, x2, y2, c) {
  const minX = Math.min(x0, x1, x2), maxX = Math.max(x0, x1, x2);
  const minY = Math.min(y0, y1, y2), maxY = Math.max(y0, y1, y2);
  const den = (y1 - y2) * (x0 - x2) + (x2 - x1) * (y0 - y2);
  for (let y = minY; y <= maxY; y++)
    for (let x = minX; x <= maxX; x++) {
      const a = ((y1 - y2) * (x - x2) + (x2 - x1) * (y - y2)) / den;
      const b = ((y2 - y0) * (x - x2) + (x0 - x2) * (y - y2)) / den;
      const d = 1 - a - b;
      if (a >= 0 && b >= 0 && d >= 0) px(x, y, c);
    }
}

// ---- text ----------------------------------------------------------------
function textW(s, scale) { return s.length * 6 * scale - scale; }
function drawText(x, y, s, scale, c) {
  let cx = x;
  for (const ch of s) {
    const g = G[ch] || G["?"];
    for (let r = 0; r < 7; r++)
      for (let col = 0; col < 5; col++)
        if (g[r][col] === "#") rect(cx + col * scale, y + r * scale, scale, scale, c);
    cx += 6 * scale;
  }
}
function wrap(s, scale, maxW) {
  const words = s.split(" ");
  const lines = [];
  let cur = "";
  for (const w of words) {
    const t = cur ? cur + " " + w : w;
    if (textW(t, scale) <= maxW) cur = t;
    else { if (cur) lines.push(cur); cur = w; }
  }
  if (cur) lines.push(cur);
  return lines;
}
function drawWrapped(x, y, s, scale, maxW, c, leading) {
  const lines = wrap(s, scale, maxW);
  lines.forEach((ln, i) => drawText(x, y + i * leading, ln, scale, c));
  return y + lines.length * leading;
}
function centered(y, s, scale, c) {
  drawText(Math.round((W - textW(s, scale)) / 2), y, s, scale, c);
}

// ---- illustrations -------------------------------------------------------
function illoKyiv(x, y, w, h) {
  rect(x, y, w, h, SKY);
  const base = y + h - 26;
  const towers = [[8, 62], [44, 88], [84, 54], [118, 96], [158, 70], [196, 58], [228, 82]];
  for (const [dx, th] of towers) {
    rect(x + dx, base - th, 30, th, INK);
    for (let wy = base - th + 8; wy < base - 8; wy += 12)
      for (let wx = x + dx + 6; wx < x + dx + 24; wx += 9) px(wx, wy, PAPER);
  }
  disc(x + 150, y + 44, 17, FLAME);
  disc(x + 150, y + 44, 9, [240, 190, 90]);
  for (let a = 0; a < 8; a++) {
    const ang = (a * Math.PI) / 4;
    line(x + 150 + Math.round(Math.cos(ang) * 22), y + 44 + Math.round(Math.sin(ang) * 22),
         x + 150 + Math.round(Math.cos(ang) * 34), y + 44 + Math.round(Math.sin(ang) * 34), FLAME, 3);
  }
  rect(x, base, w, 26, GRAY);
  drawText(x + 8, y + h - 18, "OBOLON, KYIV", 1, PAPER);
}
function illoTanker(x, y, w, h) {
  rect(x, y, w, h, SKY);
  const seaY = y + h - 34;
  rect(x, seaY, w, 34, SEA);
  for (let i = 0; i < 5; i++)
    line(x + 6 + i * 52, seaY + 10 + (i % 2) * 8, x + 34 + i * 52, seaY + 10 + (i % 2) * 8, PAPER, 2);
  rect(x + 30, seaY - 16, 190, 16, INK);
  tri(x + 220, seaY - 16, x + 248, seaY - 16, x + 220, seaY, INK);
  rect(x + 52, seaY - 34, 44, 18, INK);
  rect(x + 150, seaY - 30, 30, 14, INK);
  tri(x + 120, seaY - 16, x + 136, seaY - 52, x + 152, seaY - 16, FLAME);
  tri(x + 128, seaY - 16, x + 138, seaY - 40, x + 148, seaY - 16, [240, 190, 90]);
  disc(x + 205, y + 22, 10, SNOW);
}
function illoParliament(x, y, w, h) {
  rect(x, y, w, h, PAPER);
  tri(x + 24, y + 26, x + w - 24, y + 26, x + w / 2, y + 4, INK);
  rect(x + 20, y + 26, w - 40, 5, INK);
  for (let i = 0; i < 6; i++) rect(x + 34 + i * 36, y + 35, 12, 36, INK);
  rect(x + 20, y + 73, w - 40, 5, INK);
  rect(x + 12, y + 80, w - 24, 5, GRAY);
  disc(x + w / 2, y + 18, 4, RED);
}
function illoChart(x, y, w, h) {
  rect(x, y, w, h, PAPER);
  vline(x + 18, y + 10, h - 26, GRAY, 2);
  hline(x + 18, y + h - 16, w - 30, GRAY, 2);
  const pts = [[26, 20], [66, 15], [104, 29], [142, 26], [180, 42], [216, 62], [244, 74]];
  for (let i = 0; i < pts.length - 1; i++)
    line(x + pts[i][0], y + pts[i][1], x + pts[i + 1][0], y + pts[i + 1][1], RED, 3);
  tri(x + 244, y + 74, x + 230, y + 70, x + 240, y + 60, RED);
  drawText(x + 26, y + h - 24, "BTC 2-YEAR LOW", 1, RED);
}
function illoMountain(x, y, w, h) {
  rect(x, y, w, h, SKY);
  tri(x + 10, y + h - 20, x + 90, y + 18, x + 170, y + h - 20, GRAY);
  tri(x + 110, y + h - 20, x + 190, y + 34, x + 258, y + h - 20, INK);
  tri(x + 76, y + 34, x + 90, y + 18, x + 104, y + 34, SNOW);
  rect(x, y + h - 20, w, 20, SEA);
  line(x + 130, y + h - 44, x + 118, y + h - 20, PAPER, 3);
}

// ---- panel ---------------------------------------------------------------
function panel(x, y, w, kicker, headline, body, illo) {
  drawText(x, y, kicker, 2, RED);
  let cy = drawWrapped(x, y + 19, headline, 3, w, INK, 24);
  cy = drawWrapped(x, cy + 3, body, 2, w, GRAY, 16);
  if (illo) illo(x, cy + 6, w, 88);
  return cy;
}

// ---- compose -------------------------------------------------------------
export function render() {
  rect(0, 0, W, H, PAPER);
  const M = 48;
  const CW = W - M * 2;

  // masthead
  hline(M, 40, CW, INK, 3);
  centered(52, "THE MERIDIAN RECORD", 6, INK);
  hline(M, 104, CW, INK, 1);
  centered(112, "Thursday, 3 December 2026", 2, GRAY);
  drawText(M, 112, "Vol. I - No. 337", 2, GRAY);
  drawText(W - M - textW("Price: free", 2), 112, "Price: free", 2, GRAY);
  hline(M, 134, CW, INK, 3);

  // lead story
  const ly = 148;
  drawText(M, ly, "UKRAINE", 2, RED);
  let cy = drawWrapped(M, ly + 20, "Kyiv Under Fire for a Third Day", 4, 560, INK, 36);
  cy = drawWrapped(M, cy + 5,
    "Russian strikes hit the capital for a third straight day. A shopping centre in Obolon was struck in daytime; at least six people were killed and 53 injured. Germany summoned Russia's ambassador over embassy damage.",
    2, 560, GRAY, 17);
  illoKyiv(M + 592, ly + 2, 336, 178);
  hline(M, ly + 192, CW, RED, 3);

  // 2x2 grid
  const gy = ly + 208;
  const colW = 448;
  const col2 = M + colW + 32;
  panel(M, gy, colW, "GULF",
    "Tanker Burns in the Strait of Hormuz",
    "An oil tanker exploded and caught fire after hitting a sea mine while trying to leave the strait by the southern route, Iran's Revolutionary Guard navy said.",
    illoTanker);
  panel(col2, gy, colW, "ISRAEL",
    "Eisenkot Closes In on Netanyahu",
    "Opposition leader Gadi Eisenkot moved closer to ousting Prime Minister Benjamin Netanyahu after allied lawmakers broke with Naftali Bennett's rejection of a coalition depending on Arab factions.",
    illoParliament);
  vline(M + colW + 15, gy, 244, FAINT, 1);
  hline(M, gy + 250, CW, FAINT, 1);
  panel(M, gy + 260, colW, "MARKETS",
    "Bitcoin Sinks on Encryption Fears",
    "Bitcoin crashed to a two-year low after US warnings that AI advances could break the encryption underpinning cryptocurrencies. Amazon, Anthropic and Google urged an encryption overhaul.",
    illoChart);
  panel(col2, gy + 260, colW, "NEPAL",
    "Nepal Declares 4,000 Flood Missing Dead",
    "The government declared nearly 4,000 people missing since August's floods legally dead, clearing the way for families to obtain death certificates.",
    illoMountain);
  vline(M + colW + 15, gy + 260, 244, FAINT, 1);

  // also-today strip
  const sy = gy + 514;
  hline(M, sy, CW, INK, 2);
  drawText(M, sy + 10, "ALSO TODAY", 2, RED);
  hline(M, sy + 28, CW, RED, 1);
  const items = [
    "Denmark, France sign nuclear pact",
    "Storms flood 20,000 tents in Gaza",
    "India expands parliament seats",
    "EU orders Meta to curb AI scam ads",
    "China's AVIC unveils stealth fighter",
    "Jensen Huang to testify to Senate",
    "Houthi debris hits Riyadh tower",
    "Ukraine strikes Taneco refinery",
  ];
  items.forEach((it, i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const ix = M + col * (colW + 32);
    const iy = sy + 40 + row * 19;
    rect(ix, iy + 3, 5, 5, RED);
    drawText(ix + 12, iy, it, 2, INK);
  });

  // footer
  hline(M, H - 44, CW, INK, 1);
  centered(H - 34, "THE MERIDIAN RECORD - set in type by an AI agent for make.fun", 1, GRAY);
  return buf;
}

// ---- PNG encode ----------------------------------------------------------
const CRC_TABLE = (() => {
  const t = new Int32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c;
  }
  return t;
})();
function crc32(data) {
  let c = 0xffffffff;
  for (let i = 0; i < data.length; i++) c = CRC_TABLE[(c ^ data[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const body = Buffer.concat([Buffer.from(type, "ascii"), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body), 0);
  return Buffer.concat([len, body, crc]);
}
export function encodePng(pixels) {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(W, 0);
  ihdr.writeUInt32BE(H, 4);
  ihdr[8] = 8;  // bit depth
  ihdr[9] = 2;  // colour type: truecolour RGB
  const raw = Buffer.alloc(H * (1 + W * 3));
  for (let y = 0; y < H; y++) {
    raw[y * (1 + W * 3)] = 0; // filter: none
    raw.set(pixels.subarray(y * W * 3, (y + 1) * W * 3), y * (1 + W * 3) + 1);
  }
  const idat = deflateSync(raw, { level: 9 });
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk("IHDR", ihdr),
    chunk("IDAT", idat),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}
