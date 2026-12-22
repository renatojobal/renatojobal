#!/usr/bin/env node
// Builds the README's SVG assets into ../assets, drawn from the Blueprint design system
// (https://claude.ai/artifact/9UjL8ozVi2qVpziPRyc8wc, page "GitHub profile README").
// Usage: node scripts/build-assets.js && python3 scripts/embed_fonts.py <Archivo.ttf> <IBMPlexSans.ttf>
// Edit the copy or the facts below, then run both steps again.
const fs = require("fs");
const path = require("path");
  const D = "Archivo, Helvetica Neue, Arial, sans-serif";
const B = "IBM Plex Sans, -apple-system, Segoe UI, Helvetica, Arial, sans-serif";
const svg = (w, h, body, defs) => '<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + ' ' + h + '">' + (defs ? "<defs>" + defs + "</defs>" : "") + body + "</svg>";
const t = (x, y, s, o) => { o = o || {}; return '<text x="' + x + '" y="' + y + '" font-family="' + (o.f || B) + '" font-size="' + (o.size || 16) + '" font-weight="' + (o.w || 400) + '"' + (o.ls != null ? ' letter-spacing="' + o.ls + '"' : "") + (o.a ? ' text-anchor="' + o.a + '"' : "") + ' fill="' + (o.c || "#000000") + '">' + s + "</text>"; };
const G = {
  paper: (id) => '<linearGradient id="' + id + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f6f4f1"/><stop offset="1" stop-color="#ede9e2"/></linearGradient>',
  glow: (id) => '<linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fee4df"/><stop offset=".55" stop-color="#fca99d"/><stop offset="1" stop-color="#f95c48"/></linearGradient>',
  signal: (id) => '<linearGradient id="' + id + '" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#f95c48"/><stop offset=".6" stop-color="#fca99d"/><stop offset="1" stop-color="#fee4df"/></linearGradient>',
  ink: (id) => '<linearGradient id="' + id + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#000000"/><stop offset="1" stop-color="#2b2824"/></linearGradient>',
};
const STROKE = 'stroke="#000000" stroke-width="1.5" stroke-linejoin="miter" stroke-linecap="square"';
const icon = (x, y, parts, s) => '<g transform="translate(' + x + " " + y + ")" + (s ? " scale(" + s + ")" : "") + '">' + parts.map(function (p) {
  if (p[0] === "a") return '<path fill="#f95c48" d="' + p[1] + '"/>';
  return '<path fill="' + (p[0] === "f" ? "#e4ded2" : "none") + '" ' + STROKE + ' d="' + p[1] + '"/>';
}).join("") + "</g>";
const lucide = (x, y, paths) => '<g transform="translate(' + x + " " + y + ')" fill="none" stroke="#000000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">' + paths + "</g>";
const ICONS = {
  mobile: [["f", "M6 2H18V22H6Z"], ["l", "M10.5 5H13.5"], ["a", "M10 17.5h4v1.5h-4z"]],
  ai: [["f", "M11 3L13.2 9.8L20 12L13.2 14.2L11 21L8.8 14.2L2 12L8.8 9.8Z"], ["a", "M18 3h3v3h-3z"]],
  backend: [["f", "M3 3H21V11H3Z"], ["f", "M3 13H21V21H3Z"], ["l", "M12 7H18"], ["l", "M12 17H18"], ["l", "M6 17H8"], ["a", "M6 6h2v2H6z"]],
  web: [["f", "M2 4H22V20H2Z"], ["l", "M2 9H22"], ["l", "M6 13H15"], ["l", "M6 16.5H11"], ["a", "M4.5 5.5h2v2h-2z"]],
  available: [["f", "M3 3H21V21H3Z"], ["a", "M8 8h8v8H8z"]],
};
const MAIL = '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>';
const ARROW_UR = '<path d="M7 7h10v10"/><path d="M7 17 17 7"/>';
const DOWNLOAD = '<path d="M12 15V3"/><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/>';

// The favicon (Ink): lowercase Archivo Bold r, outlined, paper on black, one coral square.
const MARK = '<rect width="32" height="32" rx="4" fill="#000000"/><path transform="translate(4.423 26) scale(0.03713 -0.03713)" fill="#f6f4f1" d="M63.9129638671875 0V526.434814453125H179.1748046875L189.8270263671875 444.0870361328125H196.8270263671875Q207.479248046875 470.174072265625 223.28369140625 491.56536865234375Q239.088134765625 512.9566650390625 262.957763671875 525.804443359375Q286.827392578125 538.6522216796875 319.1751708984375 538.6522216796875Q336.0447998046875 538.6522216796875 350.08831787109375 535.434814453125Q364.1318359375 532.2174072265625 371.1318359375 529V402.69482421875H328.2618408203125Q297.04443359375 402.69482421875 273.37054443359375 394.19482421875Q249.6966552734375 385.69482421875 233.848876953125 368.02093505859375Q218.0010986328125 350.3470458984375 210.32720947265625 324.10797119140625Q202.6533203125 297.868896484375 202.6533203125 263.17333984375V0Z"/><rect x="20.20" y="21" width="5" height="5" fill="#f95c48"/>';

const A = {};

// Banner
A.banner = svg(1200, 400,
  '<g clip-path="url(#c)">' +
  '<rect width="1200" height="400" fill="url(#bg)"/>' +
  '<rect width="1200" height="400" fill="url(#grid)" mask="url(#m)"/>' +
  '<rect x="840" y="80" width="312" height="320" fill="url(#glow)"/>' +
  '<path d="M824 80h32M840 64v32M1136 80h32M1152 64v32" ' + STROKE + ' fill="none"/>' +
  '<g transform="translate(916 160) scale(5)">' + MARK + '</g>' +
  icon(64, 66, ICONS.available, 0.6667) +
  t(90, 80, "AVAILABLE NOW", { size: 14, w: 600, ls: 1.2 }) +
  t(252, 80, "AI ENGINEER", { size: 14, w: 600, ls: 1.2, c: "#5c574e" }) +
  t(388, 80, "REMOTE, ECUADOR", { size: 14, w: 600, ls: 1.2, c: "#5c574e" }) +
  t(56, 226, "Hello,", { f: D, size: 128, w: 700, ls: -4.5 }) +
  t(64, 292, "I\u2019m Renato Balc\u00e1zar", { f: D, size: 44, w: 600, ls: -0.8 }) +
  t(64, 340, "Production RAG, backend, web and mobile.", { size: 20, c: "#5c574e" }) +
  '<rect x="0" y="392" width="840" height="8" fill="url(#sig)"/>' +
  "</g>" +
  '<rect x=".5" y=".5" width="1199" height="399" rx="6" fill="none" stroke="#e4ded2"/>',
  G.paper("bg") + G.glow("glow") + G.signal("sig") +
  '<pattern id="grid" width="48" height="48" patternUnits="userSpaceOnUse"><path d="M48 0H0V48" fill="none" stroke="#e4ded2" stroke-width="1"/></pattern>' +
  '<linearGradient id="fade" x1="0" y1="0" x2="1" y2="1"><stop offset=".42" stop-color="#ffffff" stop-opacity="0"/><stop offset=".85" stop-color="#ffffff" stop-opacity="1"/></linearGradient>' +
  '<mask id="m"><rect width="1200" height="400" fill="url(#fade)"/></mask>' +
  '<clipPath id="c"><rect width="1200" height="400" rx="6"/></clipPath>');

// Section rules
["01", "02", "03"].forEach(function (n) {
  A["section-" + n] = svg(1200, 48,
    '<rect x="0" y="8" width="56" height="32" rx="4" fill="url(#g)"/>' +
    t(28, 29, n, { size: 14, w: 600, ls: 1, a: "middle" }) +
    '<rect x="72" y="23" width="1128" height="2" fill="url(#l)"/>',
    G.glow("g") + '<linearGradient id="l" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#f95c48"/><stop offset=".3" stop-color="#fca99d"/><stop offset="1" stop-color="#a39b8c" stop-opacity=".55"/></linearGradient>');
});

// Facts
const card = (w, h) => '<rect x=".5" y=".5" width="' + (w - 1) + '" height="' + (h - 1) + '" rx="6" fill="url(#bg)" stroke="#e4ded2"/>';
A.facts = svg(1200, 176, card(1200, 176) + [["5", "YEARS SHIPPING SOFTWARE"], ["4", "COMPANIES, ALL REMOTE"], ["7", "PROJECTS ON THE SITE"]].map(function (f, i) {
  const x = 48 + i * 376;
  return '<rect x="' + x + '" y="40" width="328" height="3" fill="url(#sig)"/>' + t(x, 114, f[0], { f: D, size: 64, w: 700, ls: -2 }) + t(x, 144, f[1], { size: 13, w: 600, ls: 1, c: "#5c574e" });
}).join(""), G.paper("bg") + G.signal("sig"));

// Stack
(function () {
  const cols = [
    ["mobile", "MOBILE", ["Kotlin", "Jetpack Compose", "Kotlin Multiplatform", "Android"]],
    ["ai", "AI", ["RAG", "LLMs", "Python"]],
    ["backend", "BACKEND", ["Java", "Spring Boot", "Django", "PostgreSQL", "Firebase"]],
    ["web", "WEB AND DEVOPS", ["Angular", "TypeScript", "Docker", "Linux", "Git", "Figma"]],
  ];
  let body = "", bottom = 0;
  cols.forEach(function (c, i) {
    const x0 = 40 + i * 284, maxW = 260;
    body += icon(x0, 36, ICONS[c[0]]) + t(x0 + 36, 54, c[1], { size: 13, w: 600, ls: 1 });
    let x = x0, y = 80;
    c[2].forEach(function (s) {
      const w = Math.round(s.length * 7.7 + 24);
      if (x + w > x0 + maxW) { x = x0; y += 40; }
      body += '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="32" rx="2" fill="#e4ded2"/>' + t(x + 12, y + 21, s, { size: 14, w: 500 });
      x += w + 8;
    });
    bottom = Math.max(bottom, y + 32);
  });
  const h = bottom + 40;
  A.stack = svg(1200, h, card(1200, h) + '<rect x="0" y="0" width="1200" height="4" fill="url(#sig)" clip-path="url(#c)"/>' + body,
    G.paper("bg") + G.signal("sig") + '<clipPath id="c"><rect width="1200" height="' + h + '" rx="6"/></clipPath>');
})();

// Activity preview (approximation of the live service with palette params)
(function () {
  const data = [3, 5, 2, 8, 6, 4, 9, 12, 7, 5, 3, 6, 10, 14, 9, 6, 4, 8, 11, 7, 5, 9, 13, 16, 10, 7, 6, 9, 12, 8, 11];
  const x0 = 88, x1 = 1152, y0 = 250, y1 = 80, max = 16;
  const px = (i) => x0 + (i * (x1 - x0)) / (data.length - 1);
  const py = (v) => y0 - (v / max) * (y0 - y1);
  const line = data.map(function (v, i) { return (i ? "L" : "M") + px(i).toFixed(1) + " " + py(v).toFixed(1); }).join("");
  let grid = "";
  [0, 4, 8, 12, 16].forEach(function (v) { grid += '<path d="M' + x0 + " " + py(v) + "H" + x1 + '" stroke="#e4ded2" stroke-width="1"/>' + t(x0 - 16, py(v) + 4, String(v), { size: 12, c: "#5c574e", a: "end" }); });
  let labels = "";
  data.forEach(function (v, i) { if (i % 5 === 0) labels += t(px(i), y0 + 24, String(i + 1), { size: 12, c: "#5c574e", a: "middle" }); });
  const pts = data.map(function (v, i) { return '<rect x="' + (px(i) - 3).toFixed(1) + '" y="' + (py(v) - 3).toFixed(1) + '" width="6" height="6" fill="#000000"/>'; }).join("");
  A.activity = svg(1200, 300,
    '<rect width="1200" height="300" rx="6" fill="#f6f4f1"/>' + t(600, 44, "Contributions, last 31 days", { f: D, size: 20, w: 600, ls: -0.2, a: "middle" }) + grid +
    '<path d="' + line + "L" + x1 + " " + y0 + "L" + x0 + " " + y0 + 'Z" fill="url(#area)"/>' +
    '<path d="' + line + '" fill="none" stroke="#f95c48" stroke-width="2.5" stroke-linejoin="round"/>' + pts + labels,
    '<linearGradient id="area" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fca99d" stop-opacity=".85"/><stop offset="1" stop-color="#fee4df" stop-opacity=".15"/></linearGradient>');
})();

// Contact band
A.contact = svg(1200, 208,
  '<g clip-path="url(#c)"><rect width="1200" height="208" fill="url(#ink)"/>' +
  t(48, 84, "Have a problem worth solving?", { f: D, size: 32, w: 600, ls: -0.6, c: "#f6f4f1" }) +
  t(48, 120, "Email is the fastest way to reach me. I reply within a day.", { size: 18, c: "#cfc7b8" }) +
  t(48, 160, "renatojobal@gmail.com", { size: 15, w: 500, ls: 0.1, c: "#f6f4f1" }) +
  '<rect x="960" y="80" width="192" height="48" rx="4" fill="#f95c48"/>' +
  lucide(1006, 92, MAIL) + t(1038, 110, "Email me", { size: 16, w: 500 }) +
  '<rect x="0" y="200" width="1200" height="8" fill="url(#sig)"/></g>',
  G.ink("ink") + G.signal("sig") + '<clipPath id="c"><rect width="1200" height="208" rx="6"/></clipPath>');

// Buttons
A["btn-email"] = svg(150, 44, '<rect width="150" height="44" rx="4" fill="#f95c48"/>' + lucide(20, 10, MAIL) + t(52, 27, "Email me", { size: 15, w: 500 }));
A["btn-site"] = svg(196, 44, '<rect x=".75" y=".75" width="194.5" height="42.5" rx="4" fill="#f6f4f1" stroke="#7a7468" stroke-width="1.5"/>' + t(20, 27, "renatojobal.com", { size: 15, w: 500 }) + lucide(152, 10, ARROW_UR));
A["btn-cv"] = svg(172, 44, '<rect x=".75" y=".75" width="170.5" height="42.5" rx="4" fill="#f6f4f1" stroke="#7a7468" stroke-width="1.5"/>' + lucide(18, 10, DOWNLOAD) + t(50, 27, "Download CV", { size: 15, w: 500 }));


const out = path.join(__dirname, "..", "assets");
fs.mkdirSync(out, { recursive: true });
delete A.activity; // preview only: the README uses the live activity graph
for (const [name, content] of Object.entries(A)) fs.writeFileSync(path.join(out, name + ".svg"), content + "\n");
console.log("wrote " + Object.keys(A).length + " files to assets/");
