/* ==========================================================================
   Art — SVG illustrations that stand in for food and venue photos.
   Every dish is drawn top-down on the same speckled stoneware with light
   from the top-left, so the set looks like one shoot. Scenes (bar, sunset,
   fire, steam…) stand in for venue photos until real ones are added.
   ========================================================================== */
(function () {
  "use strict";

  /* ---------- small utilities ---------- */
  function hashStr(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function rng(seed) {
    var a = hashStr(String(seed));
    return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  }
  var f = function (n) { return Math.round(n * 10) / 10; };
  function T(x, y, r, s) {
    var t = "translate(" + f(x) + " " + f(y) + ")";
    if (r) t += " rotate(" + f(r) + ")";
    if (s && s !== 1) t += " scale(" + (Math.round(s * 100) / 100) + ")";
    return 'transform="' + t + '"';
  }
  function inDisc(R, rand, min) { var a = rand() * Math.PI * 2, r = (min || 0) + Math.sqrt(rand()) * (R - (min || 0)); return [Math.cos(a) * r, Math.sin(a) * r]; }
  function ring(n, R, off) { var out = []; for (var i = 0; i < n; i++) { var a = (i / n) * Math.PI * 2 + (off || 0); out.push([Math.cos(a) * R, Math.sin(a) * R, a * 180 / Math.PI]); } return out; }
  function dots(pts, color, w, op) {
    var d = ""; for (var i = 0; i < pts.length; i++) d += "M" + f(pts[i][0]) + " " + f(pts[i][1]) + "h.01";
    return '<path d="' + d + '" stroke="' + color + '" stroke-width="' + w + '" stroke-linecap="round" opacity="' + (op == null ? 1 : op) + '"/>';
  }
  function scatter(n, R, rand, min) { var p = []; for (var i = 0; i < n; i++) p.push(inDisc(R, rand, min)); return p; }
  function hexToRgb(h) { h = h.replace("#", ""); if (h.length === 3) h = h.split("").map(function (c) { return c + c; }).join(""); var n = parseInt(h, 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
  function mix(a, b, t) { var A = hexToRgb(a), B = hexToRgb(b); return "#" + [0, 1, 2].map(function (i) { return ("0" + Math.round(A[i] + (B[i] - A[i]) * t).toString(16)).slice(-2); }).join(""); }
  var uidN = 0; function uid() { return "a" + (++uidN).toString(36); }

  /* ---------- shared gradients (mounted once in the page) ---------- */
  var DEFS =
    '<svg width="0" height="0" style="position:absolute;overflow:hidden" aria-hidden="true" focusable="false"><defs>' +
    '<radialGradient id="bqShadow"><stop offset=".62" stop-color="#2a1208" stop-opacity=".42"/><stop offset="1" stop-color="#2a1208" stop-opacity="0"/></radialGradient>' +
    '<radialGradient id="bqPlate" cx=".38" cy=".33" r=".75"><stop offset="0" stop-color="#fffdf8"/><stop offset=".72" stop-color="#f1e8d8"/><stop offset="1" stop-color="#d9caaf"/></radialGradient>' +
    '<radialGradient id="bqWell" cx=".42" cy=".38" r=".7"><stop offset="0" stop-color="#f8f2e6"/><stop offset="1" stop-color="#e2d4bd"/></radialGradient>' +
    '<radialGradient id="bqBowlIn" cx=".55" cy=".58" r=".55"><stop offset=".7" stop-color="#eee5d4"/><stop offset="1" stop-color="#c4b294"/></radialGradient>' +
    '<radialGradient id="bqDough" cx=".38" cy=".33" r=".72"><stop offset="0" stop-color="#fffdf7"/><stop offset=".62" stop-color="#f4e6cc"/><stop offset="1" stop-color="#d4b98d"/></radialGradient>' +
    '<radialGradient id="bqHargow" cx=".38" cy=".33" r=".72"><stop offset="0" stop-color="#fff4ef"/><stop offset=".6" stop-color="#f6d6c8"/><stop offset="1" stop-color="#dda08a"/></radialGradient>' +
    '<radialGradient id="bqJade" cx=".38" cy=".33" r=".72"><stop offset="0" stop-color="#d4ecb8"/><stop offset=".6" stop-color="#86b862"/><stop offset="1" stop-color="#4c7d33"/></radialGradient>' +
    '<radialGradient id="bqGolden" cx=".38" cy=".33" r=".75"><stop offset="0" stop-color="#fbe0a0"/><stop offset=".55" stop-color="#e09a3a"/><stop offset="1" stop-color="#a55a16"/></radialGradient>' +
    '<radialGradient id="bqRedOil" cx=".42" cy=".38" r=".65"><stop offset="0" stop-color="#e2492a"/><stop offset=".6" stop-color="#ad200d"/><stop offset="1" stop-color="#6a0c04"/></radialGradient>' +
    '<radialGradient id="bqDarkSauce" cx=".42" cy=".38" r=".65"><stop offset="0" stop-color="#8a2a10"/><stop offset="1" stop-color="#4a1206"/></radialGradient>' +
    '<linearGradient id="bqPrawn" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffbe8c"/><stop offset=".5" stop-color="#f27a3c"/><stop offset="1" stop-color="#c4461b"/></linearGradient>' +
    '<linearGradient id="bqChilli" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ef3b22"/><stop offset="1" stop-color="#8c0d07"/></linearGradient>' +
    '<linearGradient id="bqDuck" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c76224"/><stop offset=".45" stop-color="#8a3110"/><stop offset=".5" stop-color="#f2d2b8"/><stop offset="1" stop-color="#d9a385"/></linearGradient>' +
    '<linearGradient id="bqNoodle" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fae3ad"/><stop offset="1" stop-color="#e0ae62"/></linearGradient>' +
    '<radialGradient id="bqMango" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ffe680"/><stop offset="1" stop-color="#f4a10c"/></radialGradient>' +
    '<radialGradient id="bqMangoCream" cx=".42" cy=".38" r=".65"><stop offset="0" stop-color="#ffe08a"/><stop offset="1" stop-color="#f3ad22"/></radialGradient>' +
    '<radialGradient id="bqBamboo" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#ecc07a"/><stop offset="1" stop-color="#b47b36"/></radialGradient>' +
    '<radialGradient id="bqCabbage" cx=".42" cy=".38" r=".65"><stop offset="0" stop-color="#f1f6d6"/><stop offset=".7" stop-color="#cfe09c"/><stop offset="1" stop-color="#a9c46e"/></radialGradient>' +
    '<radialGradient id="bqTofu" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fffaea"/><stop offset="1" stop-color="#ead6a8"/></radialGradient>' +
    '<radialGradient id="bqRice" cx=".42" cy=".38" r=".65"><stop offset="0" stop-color="#f6dc8e"/><stop offset="1" stop-color="#d9a443"/></radialGradient>' +
    '<radialGradient id="bqWhiteRice" cx=".42" cy=".38" r=".65"><stop offset="0" stop-color="#fffdf6"/><stop offset="1" stop-color="#e8dcc2"/></radialGradient>' +
    '<linearGradient id="bqLeaf" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#5a9b34"/><stop offset="1" stop-color="#2c661a"/></linearGradient>' +
    '<linearGradient id="bqStem" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#f6f8e4"/><stop offset="1" stop-color="#cbdca0"/></linearGradient>' +
    '<radialGradient id="bqSyrup" cx=".42" cy=".38" r=".65"><stop offset="0" stop-color="#f7e3b8"/><stop offset="1" stop-color="#d6a55a"/></radialGradient>' +
    '<radialGradient id="bqPudding" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#fff0f1"/><stop offset="1" stop-color="#f2aab4"/></radialGradient>' +
    '<radialGradient id="bqBall" cx=".35" cy=".3" r=".75"><stop offset="0" stop-color="#ffffff"/><stop offset=".7" stop-color="#f1ebe0"/><stop offset="1" stop-color="#cfc4b2"/></radialGradient>' +
    '<radialGradient id="bqChicken" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#e8a250"/><stop offset="1" stop-color="#8a4a12"/></radialGradient>' +
    '<radialGradient id="bqRoastSkin" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#f2b860"/><stop offset=".6" stop-color="#c06a1e"/><stop offset="1" stop-color="#7a3a0c"/></radialGradient>' +
    '<radialGradient id="bqLime" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#e6f5b0"/><stop offset="1" stop-color="#9ccc48"/></radialGradient>' +
    '<radialGradient id="bqSplash" cx=".5" cy=".5" r=".5"><stop offset=".55" stop-color="#ff7a1a" stop-opacity=".95"/><stop offset=".8" stop-color="#f05a0a" stop-opacity=".75"/><stop offset="1" stop-color="#f05a0a" stop-opacity="0"/></radialGradient>' +
    '<filter id="bqSoft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6"/></filter>' +
    '<filter id="bqSoft2" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.5"/></filter>' +
    '</defs></svg>';

  /* ---------- tableware ---------- */
  function speckles(rand, R) { return dots(scatter(110, R, rand), "#6b5a46", 1.1, 0.28) + dots(scatter(40, R, rand), "#3e2f22", 0.8, 0.35); }
  function plateBase(rand, kind) {
    var s = '<circle cx="5" cy="8" r="104" fill="url(#bqShadow)"/>' +
      '<circle r="95" fill="url(#bqPlate)"/>' + speckles(rand, 93);
    if (kind === "bowl") s += '<circle r="80" fill="url(#bqBowlIn)"/><circle r="80" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="1.4"/>';
    else s += '<circle r="72" fill="url(#bqWell)" opacity=".9"/><circle r="72" fill="none" stroke="#cdbb9c" stroke-width="1" opacity=".55"/><path d="M-60 -40 A72 72 0 0 1 -20 -69" stroke="#fff" stroke-opacity=".7" stroke-width="2" fill="none" stroke-linecap="round"/>';
    s += '<circle r="94" fill="none" stroke="#4a2918" stroke-width="2.6"/><circle r="91.6" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="1"/>';
    return s;
  }
  function steamerBase(rand) {
    var s = '<circle cx="5" cy="8" r="106" fill="url(#bqShadow)"/><circle r="98" fill="url(#bqBamboo)"/>' +
      '<circle r="97" fill="none" stroke="#7a4a1a" stroke-width="2"/><circle r="91" fill="none" stroke="#a06a2a" stroke-width="3"/>' +
      '<circle r="86.5" fill="none" stroke="#6b3e14" stroke-width="1.2"/><circle r="86" fill="#c48b45"/>';
    var d = ""; for (var x = -80; x <= 80; x += 7) { var h = Math.sqrt(86 * 86 - x * x); d += "M" + x + " " + f(-h) + "V" + f(h); }
    s += '<path d="' + d + '" stroke="#9c6a2e" stroke-width="1.3"/>';
    s += '<path d="M-74 -32 A84 84 0 0 1 -30 -78" stroke="#ffe2a8" stroke-opacity=".6" stroke-width="2.5" fill="none" stroke-linecap="round"/>';
    return s;
  }
  function cabbage(rand, R) {
    var s = '<path d="' + blobPath(R, 18, 0.05, rand) + '" fill="url(#bqCabbage)"/>';
    var d = ""; for (var i = 0; i < 9; i++) { var a = i / 9 * Math.PI * 2 + rand() * 0.3; d += "M0 0Q" + f(Math.cos(a + 0.3) * R * 0.5) + " " + f(Math.sin(a + 0.3) * R * 0.5) + " " + f(Math.cos(a) * R * 0.92) + " " + f(Math.sin(a) * R * 0.92); }
    return s + '<path d="' + d + '" stroke="#f9fbe8" stroke-width="2" fill="none" opacity=".75"/>';
  }
  function blobPath(R, n, wob, rand) {
    var pts = []; for (var i = 0; i < n; i++) { var a = i / n * Math.PI * 2; var r = R * (1 + (rand() - 0.5) * 2 * wob); pts.push([Math.cos(a) * r, Math.sin(a) * r]); }
    var d = ""; for (var j = 0; j < n; j++) { var p0 = pts[j], p1 = pts[(j + 1) % n]; var mx = (p0[0] + p1[0]) / 2, my = (p0[1] + p1[1]) / 2; d += (j === 0 ? "M" + f(mx) + " " + f(my) : "") + "Q" + f(p1[0]) + " " + f(p1[1]) + " " + f((p1[0] + pts[(j + 2) % n][0]) / 2) + " " + f((p1[1] + pts[(j + 2) % n][1]) / 2); }
    return d + "Z";
  }
  function gloss(R) { return '<path d="M' + f(-R * 0.72) + ' ' + f(-R * 0.3) + ' A' + R + ' ' + R + ' 0 0 1 ' + f(-R * 0.25) + ' ' + f(-R * 0.75) + '" stroke="#fff" stroke-opacity=".45" stroke-width="3" fill="none" stroke-linecap="round"/>'; }

  /* ---------- ingredients ---------- */
  function pleated(x, y, s, rand, grad, pleat, extra) {
    var o = '<g ' + T(x, y, 0, s) + '><circle cx="2.5" cy="3.2" r="18.5" fill="#3b1d0c" opacity=".2"/><circle r="18" fill="url(#' + grad + ')"/>';
    var rot = rand() * 360, d = "";
    for (var k = 0; k < 10; k++) { var a = (k / 10 * 360 + rot) * Math.PI / 180; d += "M" + f(Math.cos(a) * 16) + " " + f(Math.sin(a) * 16) + "Q" + f(Math.cos(a + 0.5) * 8) + " " + f(Math.sin(a + 0.5) * 8) + " 0 0"; }
    o += '<path d="' + d + '" fill="none" stroke="' + pleat + '" stroke-width="1.1" stroke-linecap="round"/><circle r="2.8" fill="' + pleat + '"/>';
    o += '<ellipse cx="-6.5" cy="-7.5" rx="5.5" ry="3" fill="#fff" opacity=".6" transform="rotate(-35 -6.5 -7.5)"/>';
    if (extra === "truffle") o += '<path d="M-2 -3l5.5-1.5 2 4.5-4.5 3-4-2z" fill="#24160e"/><path d="M-1 -2l3 0" stroke="#5a4030" stroke-width=".6"/>';
    return o + "</g>";
  }
  function crescent(x, y, r, s, grad, edge, base) {
    var o = '<g ' + T(x, y, r, s) + '><path d="M-19 5Q0 -24 19 5Q0 15 -19 5Z" fill="#3b1d0c" opacity=".18" transform="translate(2 3)"/>';
    if (base) o += '<path d="M-18 6Q0 16 18 6Q0 11 -18 6Z" fill="' + base + '"/>';
    o += '<path d="M-19 5Q0 -24 19 5Q0 13 -19 5Z" fill="url(#' + grad + ')"/>';
    var d = ""; for (var k = -3; k <= 3; k++) { var px = k * 5; d += "M" + px + " " + f(-7 + Math.abs(k) * 1.6) + "q1.5 -3 3 -1"; }
    o += '<path d="' + d + '" stroke="' + edge + '" stroke-width="1.1" fill="none" stroke-linecap="round"/>';
    return o + '<ellipse cx="-5" cy="-3" rx="5" ry="2" fill="#fff" opacity=".5"/></g>';
  }
  function wonton(x, y, rand) {
    var r = rand() * 360;
    return '<g ' + T(x, y, r) + '><path d="' + blobPath(11, 9, 0.18, rand) + '" fill="url(#bqDough)" stroke="#d9bf95" stroke-width=".8"/>' +
      '<path d="M-10 4Q-18 12 -6 14Q2 10 -4 6M8 -2Q20 -6 16 8Q8 10 6 4" fill="#f4e5c8" stroke="#d9bf95" stroke-width=".8"/>' +
      '<path d="M-4 -3q4 -4 8 0" stroke="#d6b88a" stroke-width="1" fill="none"/><ellipse cx="-4" cy="-5" rx="3.5" ry="1.8" fill="#fff" opacity=".6"/></g>';
  }
  function prawn(x, y, r, s) {
    return '<g ' + T(x, y, r, s || 1) + '><path d="M-9 -7A10.5 10.5 0 1 1 -7 8" stroke="#3b1d0c" stroke-opacity=".2" stroke-width="9" fill="none" stroke-linecap="round" transform="translate(1.5 2)"/>' +
      '<path d="M-9 -7A10.5 10.5 0 1 1 -7 8" stroke="url(#bqPrawn)" stroke-width="8.5" fill="none" stroke-linecap="round"/>' +
      '<path d="M0 -10.6v3M7.6 -7.4l-2 2M10.6 0h-3M7.6 7.4l-2-2M0 10.6v-3" stroke="#ffe0c8" stroke-opacity=".7" stroke-width="1.1"/>' +
      '<path d="M-7 8l-7 1 3 -6z" fill="#d2421c"/><path d="M-5 -9a9 9 0 0 1 9 -2" stroke="#fff" stroke-opacity=".55" stroke-width="1.6" fill="none" stroke-linecap="round"/></g>';
  }
  function chilli(x, y, r, s, fresh) {
    return '<g ' + T(x, y, r, s || 1) + '><path d="M-13 1Q0 -5 12 -1Q1 5 -13 1Z" fill="url(#bqChilli)"' + (fresh ? '' : ' opacity=".95"') + '/>' +
      '<path d="M12 -1q3 -1 5 -4" stroke="#4d6b1c" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M-6 -1q5 -2 11 -1.5" stroke="#fff" stroke-opacity=".45" stroke-width="1" fill="none"/></g>';
  }
  function cashew(x, y, r, s) {
    return '<g ' + T(x, y, r, s || 1) + '><path d="M-7 -3Q-2 -9 6 -4Q10 3 5 6Q2 1 -2 3Q-9 5 -7 -3Z" fill="#edd29a" stroke="#c39a58" stroke-width=".7"/><path d="M-4 -4q4 -2 7 0" stroke="#fff" stroke-opacity=".6" stroke-width="1" fill="none"/></g>';
  }
  function spring(pts) { var d = ""; pts.forEach(function (p) { d += "M" + f(p[0] + 2.2) + " " + f(p[1]) + "a2.2 2.2 0 1 0 -4.4 0a2.2 2.2 0 1 0 4.4 0"; }); return '<path d="' + d + '" fill="#e2f2c4" stroke="#5fa53c" stroke-width="1.3"/>'; }
  function garlicChips(pts) { var o = ""; pts.forEach(function (p, i) { o += '<ellipse cx="' + f(p[0]) + '" cy="' + f(p[1]) + '" rx="2.8" ry="2" fill="#f3c862" stroke="#c9902e" stroke-width=".5" transform="rotate(' + (i * 47 % 180) + ' ' + f(p[0]) + ' ' + f(p[1]) + ')"/>'; }); return o; }
  function bokchoy(x, y, r, s) {
    return '<g ' + T(x, y, r, s || 1) + '><path d="M-30 0Q-26 -10 -6 -9Q12 -14 30 -6Q36 0 30 6Q12 14 -6 9Q-26 10 -30 0Z" fill="url(#bqLeaf)"/>' +
      '<path d="M-30 0Q-20 -6 -4 -4Q2 0 -4 4Q-20 6 -30 0Z" fill="url(#bqStem)"/><path d="M-4 0Q12 -2 28 0" stroke="#bfe39b" stroke-width="1.2" fill="none"/>' +
      '<path d="M6 -1l6 -6M14 0l6 -5M6 1l6 6M14 0l6 5" stroke="#8cc865" stroke-width=".8" fill="none"/><path d="M-22 -3q8 -3 16 -2" stroke="#fff" stroke-opacity=".6" stroke-width="1.2" fill="none"/></g>';
  }
  function duckSlice(x, y, r) {
    return '<g ' + T(x, y, r) + '><rect x="-17" y="-5" width="34" height="13" rx="5" fill="#2a1208" opacity=".2" transform="translate(1.5 2)"/><rect x="-17" y="-6" width="34" height="13" rx="5" fill="url(#bqDuck)"/>' +
      '<path d="M-13 -3.5h26" stroke="#ffb47a" stroke-opacity=".55" stroke-width="1.3" stroke-linecap="round"/></g>';
  }
  function scatterItems(n, R, rand, fn, min) { var o = ""; for (var i = 0; i < n; i++) { var p = inDisc(R, rand, min); o += fn(p[0], p[1], rand() * 360, rand); } return o; }

  /* ---------- dish recipes ---------- */
  var RECIPES = {
    xlb: function (rand) {
      var s = steamerBase(rand) + cabbage(rand, 80);
      ring(6, 42, 0.3).forEach(function (p) { s += pleated(p[0], p[1], 1.12, rand, "bqDough", "#d0b486", "truffle"); });
      return s;
    },
    hargow: function (rand) {
      var s = steamerBase(rand) + cabbage(rand, 80);
      ring(5, 40, 0.2).forEach(function (p) { s += crescent(p[0], p[1], p[2] + 90, 1.2, "bqHargow", "#e3a991"); });
      return s;
    },
    jade: function (rand) {
      var s = steamerBase(rand) + cabbage(rand, 80);
      ring(6, 42, 0.5).forEach(function (p) { s += pleated(p[0], p[1], 1.1, rand, "bqJade", "#3f6e28"); });
      return s;
    },
    potstickers: function (rand) {
      var s = plateBase(rand) + '<path d="' + blobPath(58, 16, 0.12, rand) + '" fill="url(#bqGolden)" opacity=".92"/>';
      s += dots(scatter(26, 52, rand), "#f6dfa6", 4, 0.7);
      ring(6, 32, 0).forEach(function (p) { s += crescent(p[0], p[1], p[2] + 90, 1.05, "bqDough", "#d0b486", "#b8661c"); });
      return s + '<circle cx="62" cy="-58" r="15" fill="#2a1208"/><circle cx="62" cy="-58" r="15" fill="none" stroke="#f3e9d8" stroke-width="3"/>' + dots(scatter(8, 10, rand), "#f6e6c2", 1.4, 0.9).replace('d="', 'transform="translate(62 -58)" d="');
    },
    springrolls: function (rand) {
      var s = plateBase(rand);
      for (var i = 0; i < 5; i++) {
        var y = -36 + i * 17, x = -12 + (i % 2) * 6;
        s += '<g ' + T(x, y, -24) + '><rect x="-36" y="-7" width="72" height="14" rx="7" fill="#2a1208" opacity=".2" transform="translate(2 3)"/><rect x="-36" y="-7" width="72" height="14" rx="7" fill="url(#bqGolden)"/>' +
          dots(scatter(10, 6, rand).map(function (p) { return [p[0] * 5, p[1]]; }), "#fbe2a6", 2, 0.8) + '<path d="M-30 -3h60" stroke="#fff" stroke-opacity=".4" stroke-width="1.5" stroke-linecap="round"/></g>';
      }
      return s + '<circle cx="50" cy="46" r="20" fill="#f3e9d8" stroke="#4a2918" stroke-width="1.6"/><circle cx="50" cy="46" r="15" fill="#e5521f"/>' + dots(scatter(10, 12, rand).map(function (p) { return [p[0] + 50, p[1] + 46]; }), "#9c1006", 1.6, 0.9);
    },
    wontons: function (rand) {
      var s = plateBase(rand, "bowl") + '<path d="' + blobPath(72, 20, 0.04, rand) + '" fill="url(#bqRedOil)"/>' + dots(scatter(40, 68, rand), "#f0a03a", 2.2, 0.5);
      var pos = [[-22, -24], [16, -30], [36, 2], [18, 30], [-16, 32], [-38, 4], [0, 0], [-6, -46]];
      pos.forEach(function (p) { s += wonton(p[0], p[1], rand); });
      s += dots(scatter(26, 62, rand), "#d9a85a", 3, 1) + dots(scatter(60, 66, rand), "#fff3d6", 1.1, 0.9) + spring(scatter(16, 60, rand));
      return s + gloss(66);
    },
    kungpao: function (rand) {
      var s = plateBase(rand) + '<path d="' + blobPath(56, 14, 0.18, rand) + '" fill="url(#bqDarkSauce)" opacity=".85"/>';
      s += scatterItems(9, 44, rand, function (x, y, r) { return prawn(x, y, r, 1.05); });
      s += scatterItems(11, 56, rand, function (x, y, r) { return chilli(x, y, r, 0.85); });
      s += scatterItems(9, 54, rand, function (x, y, r) { return cashew(x, y, r, 0.95); });
      s += spring(scatter(14, 56, rand)) + dots(scatter(18, 56, rand), "#5a1a0a", 2.2, 1);
      return s + dots(scatter(30, 52, rand), "#fff", 1.3, 0.35);
    },
    greens: function (rand) {
      var s = plateBase(rand);
      ring(7, 30, 0.2).forEach(function (p) { s += bokchoy(p[0] * 0.9, p[1] * 0.9, p[2] + 180 + (rand() - 0.5) * 20, 1.05); });
      s += bokchoy(0, 4, rand() * 360, 0.9);
      s += '<path d="' + blobPath(58, 12, 0.1, rand) + '" fill="#2a1208" opacity=".08"/>';
      s += garlicChips(scatter(26, 58, rand)) + scatterItems(5, 52, rand, function (x, y, r) { return chilli(x, y, r, 0.75); });
      return s + dots(scatter(30, 56, rand), "#fff", 1.2, 0.35);
    },
    mapo: function (rand) {
      var s = plateBase(rand, "bowl") + '<path d="' + blobPath(73, 20, 0.04, rand) + '" fill="url(#bqRedOil)"/>';
      var cubes = ""; for (var i = 0; i < 22; i++) { var p = inDisc(58, rand); cubes += '<rect x="' + f(p[0] - 5.5) + '" y="' + f(p[1] - 5.5) + '" width="11" height="11" rx="2" fill="url(#bqTofu)" stroke="#d9be86" stroke-width=".6" transform="rotate(' + f(rand() * 40 - 20) + ' ' + f(p[0]) + ' ' + f(p[1]) + ')"/>'; }
      s += cubes + dots(scatter(40, 64, rand), "#5a1a0a", 3, 0.9) + dots(scatter(26, 64, rand), "#6b2010", 1.8, 1) + spring(scatter(14, 60, rand));
      return s + gloss(68);
    },
    laziji: function (rand) {
      var s = plateBase(rand);
      s += scatterItems(16, 50, rand, function (x, y) { return '<path d="' + blobPath(6.5, 7, 0.25, rand) + '" transform="translate(' + f(x) + ' ' + f(y) + ')" fill="url(#bqChicken)"/>'; });
      s += scatterItems(46, 60, rand, function (x, y, r) { return chilli(x, y, r, 0.8); });
      return s + dots(scatter(50, 58, rand), "#fff3d6", 1.2, 0.9) + spring(scatter(10, 54, rand));
    },
    duck: function (rand) {
      var s = plateBase(rand);
      for (var i = 0; i < 10; i++) { var a = (-150 + i * 13) * Math.PI / 180; s += duckSlice(Math.cos(a) * 44 + 6, Math.sin(a) * 44 + 14, a * 180 / Math.PI + 90); }
      s += '<circle cx="18" cy="18" r="19" fill="#f3e9d8" stroke="#4a2918" stroke-width="1.6"/><circle cx="18" cy="18" r="14" fill="#5a1410"/><path d="M10 12a9 9 0 0 1 10 -4" stroke="#fff" stroke-opacity=".5" stroke-width="2" fill="none" stroke-linecap="round"/>';
      for (var j = 0; j < 6; j++) s += '<g ' + T(-20 + j * 7, 52 + (j % 2) * 3, -12 + j * 4) + '><rect x="-3" y="-13" width="6" height="26" rx="2" fill="#bfe39b" stroke="#3f7a22" stroke-width="1.6"/></g>';
      for (var k = 0; k < 4; k++) s += '<g ' + T(32 + k * 6, 40 + k * 3, 30) + '><rect x="-1.5" y="-12" width="3" height="24" rx="1.5" fill="#e8f5d0" stroke="#6ab04a" stroke-width="1"/></g>';
      return s;
    },
    charsiu: function (rand) {
      var s = plateBase(rand);
      for (var i = 0; i < 9; i++) { var row = i < 5 ? 0 : 1, col = row ? i - 5 : i; var x = -44 + col * 20 + row * 10, y = -14 + row * 30; s += '<g ' + T(x, y, -20) + '><rect x="-10" y="-14" width="20" height="28" rx="3" fill="#e9a184" stroke="#9e1f10" stroke-width="3.5"/>' + dots(scatter(3, 7, rand), "#3a0a04", 2.5, 0.8) + '<path d="M-6 -10v20" stroke="#ffd2c0" stroke-opacity=".5" stroke-width="1.5"/></g>'; }
      return s + '<path d="M-60 32Q-10 44 50 30" stroke="#8a1a0a" stroke-width="3" fill="none" stroke-linecap="round" opacity=".8"/>' + spring(scatter(10, 60, rand));
    },
    roastchicken: function (rand) {
      var s = plateBase(rand);
      var parts = [[-20, -18, 30, 20, -20], [22, -20, 26, 18, 20], [-18, 22, 26, 18, 160], [24, 20, 24, 16, -160]];
      parts.forEach(function (p) { s += '<ellipse cx="' + p[0] + '" cy="' + p[1] + '" rx="' + p[2] + '" ry="' + p[3] + '" fill="url(#bqRoastSkin)" transform="rotate(' + p[4] + ' ' + p[0] + ' ' + p[1] + ')"/>'; });
      s += dots(scatter(30, 46, rand), "#ffd48a", 2, 0.5);
      return s + '<circle cx="58" cy="-50" r="16" fill="#f3e9d8" stroke="#4a2918" stroke-width="1.6"/><circle cx="58" cy="-50" r="12" fill="#7fb24a"/>' + dots(scatter(10, 9, rand).map(function (p) { return [p[0] + 58, p[1] - 50]; }), "#e5f5c0", 2, 0.9);
    },
    dandan: function (rand) {
      var s = plateBase(rand, "bowl") + '<path d="' + blobPath(74, 20, 0.03, rand) + '" fill="url(#bqRedOil)"/>';
      var d1 = "", d2 = "";
      for (var i = 0; i < 26; i++) { var a = rand() * Math.PI * 2, r = 10 + rand() * 34; var x = Math.cos(a) * r - 8, y = Math.sin(a) * r + 6; var a2 = a + 1.3 + rand(); var path = "M" + f(x) + " " + f(y) + "Q" + f(Math.cos(a + 0.7) * (r + 14) - 8) + " " + f(Math.sin(a + 0.7) * (r + 14) + 6) + " " + f(Math.cos(a2) * r * 0.8 - 8) + " " + f(Math.sin(a2) * r * 0.8 + 6); d1 += path; d2 += path; }
      s += '<path d="' + d1 + '" stroke="#b8863e" stroke-width="4.4" fill="none" stroke-linecap="round"/><path d="' + d2 + '" stroke="url(#bqNoodle)" stroke-width="3.2" fill="none" stroke-linecap="round"/>';
      s += '<path d="' + blobPath(18, 10, 0.3, rand) + '" transform="translate(10 -16)" fill="#8a4a1a"/>' + dots(scatter(40, 18, rand).map(function (p) { return [p[0] + 10, p[1] - 16]; }), "#b8692a", 3, 1);
      s += dots(scatter(16, 20, rand).map(function (p) { return [p[0] - 20, p[1] + 18]; }), "#d9a85a", 3.5, 1) + spring(scatter(10, 16, rand).map(function (p) { return [p[0] + 26, p[1] + 20]; }));
      return s + bokchoy(-38, -32, 40, 0.8) + bokchoy(-46, 8, 80, 0.75) + gloss(70);
    },
    friedrice: function (rand) {
      var s = plateBase(rand) + '<path d="' + blobPath(64, 18, 0.06, rand) + '" fill="url(#bqRice)"/>';
      var g = ""; for (var i = 0; i < 230; i++) { var p = inDisc(62, rand); g += '<ellipse cx="' + f(p[0]) + '" cy="' + f(p[1]) + '" rx="2.4" ry="1.1" transform="rotate(' + Math.round(rand() * 180) + ' ' + f(p[0]) + ' ' + f(p[1]) + ')"/>'; }
      s += '<g fill="#fbe7a8" stroke="#d6a14a" stroke-width=".3">' + g + "</g>";
      s += dots(scatter(22, 56, rand), "#ffd02a", 4.2, 1) + dots(scatter(10, 56, rand), "#fff8e0", 3.5, 1);
      s += scatterItems(6, 46, rand, function (x, y, r) { return prawn(x, y, r, 0.85); }) + spring(scatter(18, 58, rand));
      return s + '<path d="' + blobPath(13, 9, 0.3, rand) + '" transform="translate(4 -2)" fill="#9c2e12"/>' + dots(scatter(12, 10, rand).map(function (p) { return [p[0] + 4, p[1] - 2]; }), "#5a1206", 2.5, 1);
    },
    biang: function (rand) {
      var s = plateBase(rand, "bowl");
      var d = ""; for (var i = 0; i < 9; i++) { var a = rand() * Math.PI * 2; var x = Math.cos(a) * 20, y = Math.sin(a) * 20; d += "M" + f(x - 40) + " " + f(y - 20 + i * 4) + "C" + f(x - 10) + " " + f(y - 50) + " " + f(x + 10) + " " + f(y + 40) + " " + f(x + 42) + " " + f(y + 10 - i * 3); }
      s += '<path d="' + d + '" stroke="#c99a52" stroke-width="10" fill="none" stroke-linecap="round"/><path d="' + d + '" stroke="#f6e2b4" stroke-width="8" fill="none" stroke-linecap="round"/>';
      s += '<path d="' + blobPath(22, 10, 0.3, rand) + '" fill="#c3200c" opacity=".85"/>' + dots(scatter(60, 30, rand), "#8c0d07", 2, 0.9) + garlicChips(scatter(14, 26, rand)) + spring(scatter(14, 56, rand));
      return s + dots(scatter(20, 60, rand), "#e7471f", 2.4, 0.8);
    },
    rice: function (rand) {
      var s = plateBase(rand, "bowl") + '<path d="' + blobPath(66, 18, 0.05, rand) + '" fill="url(#bqWhiteRice)"/>';
      var g = ""; for (var i = 0; i < 200; i++) { var p = inDisc(62, rand); g += '<ellipse cx="' + f(p[0]) + '" cy="' + f(p[1]) + '" rx="2.4" ry="1.1" transform="rotate(' + Math.round(rand() * 180) + ' ' + f(p[0]) + ' ' + f(p[1]) + ')"/>'; }
      return s + '<g fill="#fffdf6" stroke="#ddd0b4" stroke-width=".3">' + g + "</g>" + garlicChips(scatter(24, 54, rand)) + spring(scatter(16, 54, rand));
    },
    mango: function (rand) {
      var s = plateBase(rand, "bowl") + '<path d="' + blobPath(73, 20, 0.03, rand) + '" fill="url(#bqMangoCream)"/>';
      s += '<g fill="#fff8e4" fill-opacity=".75" stroke="#e7b440" stroke-width=".5">';
      for (var i = 0; i < 70; i++) { var p = inDisc(66, rand); s += '<circle cx="' + f(p[0]) + '" cy="' + f(p[1]) + '" r="1.9"/>'; }
      s += "</g>";
      ring(8, 32, 0.2).concat([[0, 0, 0]]).forEach(function (p) { s += '<g ' + T(p[0] + (rand() - 0.5) * 8, p[1] + (rand() - 0.5) * 8, rand() * 90) + '><rect x="-6.5" y="-6.5" width="13" height="13" rx="2.5" fill="#2a1208" opacity=".15" transform="translate(1.5 2)"/><rect x="-6.5" y="-6.5" width="13" height="13" rx="2.5" fill="url(#bqMango)"/><path d="M-4 -4h6" stroke="#fff" stroke-opacity=".6" stroke-width="1.4" stroke-linecap="round"/></g>'; });
      s += scatterItems(14, 58, rand, function (x, y, r) { return '<path d="M0 -4Q3 0 0 4Q-3 0 0 -4Z" fill="#f6a08a" transform="translate(' + f(x) + ' ' + f(y) + ') rotate(' + f(r) + ')"/>'; });
      return s + '<g transform="translate(-14 -12) rotate(-30)"><path d="M0 -10Q8 0 0 10Q-8 0 0 -10Z" fill="#3f9a3f"/><path d="M0 -9V9" stroke="#bfe39b" stroke-width=".8"/></g>' + gloss(70);
    },
    tangyuan: function (rand) {
      var s = plateBase(rand, "bowl") + '<path d="' + blobPath(73, 20, 0.03, rand) + '" fill="url(#bqSyrup)" opacity=".9"/>';
      [[-22, -14], [18, -22], [26, 14], [-10, 22], [0, -2]].forEach(function (p) { s += '<g ' + T(p[0], p[1]) + '><circle cx="2" cy="3" r="15" fill="#5a3a1a" opacity=".2"/><circle r="15" fill="url(#bqBall)"/><ellipse cx="3" cy="4" rx="5" ry="4" fill="#2a2420" opacity=".22"/><ellipse cx="-5" cy="-6" rx="4" ry="2.2" fill="#fff" opacity=".8"/></g>'; });
      return s + scatterItems(10, 60, rand, function (x, y, r) { return '<rect x="-6" y="-1" width="12" height="2" rx="1" fill="#e8c06a" transform="translate(' + f(x) + ' ' + f(y) + ') rotate(' + f(r) + ')"/>'; }) + dots(scatter(30, 60, rand), "#2a1a10", 1.2, 0.8) + gloss(70);
    },
    pudding: function (rand) {
      var s = plateBase(rand, "bowl") + '<circle r="66" fill="url(#bqPudding)"/><circle r="66" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="2"/>';
      [[-14, -8], [16, -2], [0, 20]].forEach(function (p) { s += '<g ' + T(p[0], p[1]) + '><circle r="12" fill="#fffaf2" opacity=".95"/><circle r="12" fill="none" stroke="#f0d8c8" stroke-width="1.5"/><ellipse cx="-3" cy="-4" rx="4" ry="2" fill="#fff"/></g>'; });
      return s + '<g transform="translate(26 -26) rotate(20)"><path d="M0 -10Q8 0 0 10Q-8 0 0 -10Z" fill="#3f9a3f"/><path d="M0 -9V9" stroke="#bfe39b" stroke-width=".8"/></g>' + dots(scatter(16, 50, rand), "#e85d75", 2, 0.6);
    },
    tea: function (rand) {
      var s = '<circle cx="5" cy="8" r="104" fill="url(#bqShadow)"/><rect x="-92" y="-70" width="184" height="140" rx="14" fill="#5a2a14"/><rect x="-92" y="-70" width="184" height="140" rx="14" fill="none" stroke="#3a1808" stroke-width="3"/>';
      var d = ""; for (var y = -60; y <= 60; y += 9) d += "M-86 " + y + "H86"; s += '<path d="' + d + '" stroke="#3e1a0a" stroke-width="2"/>';
      s += '<circle cx="-26" cy="-4" r="38" fill="#7a2e18"/><circle cx="-26" cy="-4" r="38" fill="none" stroke="#5a1e0c" stroke-width="2"/><circle cx="-26" cy="-4" r="13" fill="#8c3a20" stroke="#5a1e0c" stroke-width="2"/><circle cx="-26" cy="-4" r="4" fill="#5a1e0c"/><path d="M8 -6l26 -10" stroke="#7a2e18" stroke-width="9" stroke-linecap="round"/><path d="M-58 -30a40 40 0 0 1 20 -10" stroke="#fff" stroke-opacity=".3" stroke-width="3" fill="none" stroke-linecap="round"/>';
      [[48, -40], [56, 18], [16, 46]].forEach(function (p) { s += '<g ' + T(p[0], p[1]) + '><circle r="15" fill="#fbf6ee"/><circle r="15" fill="none" stroke="#2f5aa8" stroke-width="2"/><circle r="11" fill="#b8741c"/><ellipse cx="-3" cy="-4" rx="4" ry="2" fill="#fff" opacity=".5"/></g>'; });
      return s;
    }
  };

  var dishCache = {};
  function dishInner(id) {
    if (dishCache[id]) return dishCache[id];
    var fn = RECIPES[id] || RECIPES.xlb;
    return (dishCache[id] = fn(rng(id)));
  }
  function dish(id, cls) {
    return '<svg class="dish-svg ' + (cls || "") + '" viewBox="-110 -110 220 220" aria-hidden="true" focusable="false">' + dishInner(id) + "</svg>";
  }

  /* ---------- loose ingredient props (hero fly-out) ---------- */
  var PROPS = {
    chilli: function () { return chilli(0, 0, 0, 1.6, true); },
    cashew: function () { return cashew(0, 0, 0, 2); },
    peppercorn: function () { return dots([[-4, -2], [3, -4], [1, 4], [-3, 5], [6, 2], [-6, 3]], "#6a240e", 4.2, 1); },
    garlic: function () { return '<path d="M0 -14Q12 -6 12 4Q10 14 0 14Q-10 14 -12 4Q-12 -6 0 -14Z" fill="#f6eedf" stroke="#d9c7a6" stroke-width="1"/><path d="M0 -12V12M-6 -8Q-9 4 -4 13M6 -8Q9 4 4 13" stroke="#e0cfae" stroke-width="1" fill="none"/><path d="M0 -14l0 -5" stroke="#c9b48a" stroke-width="2"/>'; },
    ginger: function () { return '<path d="M-14 2Q-12 -8 -2 -6Q4 -14 10 -8Q16 -2 10 4Q12 12 2 10Q-6 14 -10 8Q-16 8 -14 2Z" fill="#e3c08a" stroke="#b8925a" stroke-width="1"/><path d="M-6 0q4 -2 8 0" stroke="#b8925a" stroke-width=".8" fill="none"/>'; },
    anise: function () { var o = ""; for (var i = 0; i < 8; i++) o += '<path d="M0 0Q3 -6 0 -14Q-3 -6 0 0Z" fill="#7a3414" stroke="#4a1e0a" stroke-width=".6" transform="rotate(' + (i * 45) + ')"/>'; return o + '<circle r="2.4" fill="#4a1e0a"/>'; },
    lime: function () { var o = '<circle r="13" fill="url(#bqLime)" stroke="#4e8a1e" stroke-width="2.4"/>'; for (var i = 0; i < 8; i++) o += '<path d="M0 0L0 -10" stroke="#f4fbe0" stroke-width="1.2" transform="rotate(' + (i * 45) + ')"/>'; return o + '<circle r="2" fill="#f4fbe0"/>'; },
    spring: function () { return '<rect x="-2.5" y="-16" width="5" height="32" rx="2.5" fill="#cfeaa8" stroke="#4f9a2c" stroke-width="1.6"/><rect x="-2.5" y="6" width="5" height="10" rx="2" fill="#f4f8e6"/>'; },
    truffle: function () { return '<path d="' + blobPath(10, 9, 0.2, rng("tr")) + '" fill="#2a1a12"/>' + dots(scatter(14, 8, rng("tr2")), "#4a3424", 1.6, 1); },
    bokchoy: function () { return bokchoy(0, 0, 0, 0.6); },
    mango: function () { return '<rect x="-7" y="-7" width="14" height="14" rx="3" fill="url(#bqMango)"/><path d="M-4 -4h6" stroke="#fff" stroke-opacity=".6" stroke-width="1.4" stroke-linecap="round"/>'; },
    mint: function () { return '<path d="M0 -12Q10 0 0 12Q-10 0 0 -12Z" fill="#3f9a3f"/><path d="M0 -11V11" stroke="#bfe39b" stroke-width="1"/>'; },
    lychee: function () { return '<circle r="11" fill="#d6455a"/>' + dots(scatter(20, 10, rng("ly")), "#a82a3e", 1.8, 1) + '<circle cx="4" cy="2" r="7" fill="#fbf3ea"/>'; }
  };
  function prop(kind) { return '<svg class="prop-svg" viewBox="-20 -20 40 40" aria-hidden="true">' + (PROPS[kind] || PROPS.chilli)() + "</svg>"; }

  /* ---------- side-view glasses ---------- */
  function glass(type, color, u) {
    var light = mix(color, "#ffffff", 0.35), dark = mix(color, "#000000", 0.35);
    var g = '<linearGradient id="' + u + 'liq" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + light + '"/><stop offset="1" stop-color="' + dark + '"/></linearGradient>';
    var st = 'stroke="#fff" stroke-opacity=".6" stroke-width="2.2" fill="none" stroke-linejoin="round"';
    var o = "";
    if (type === "coupe") {
      o = '<path d="M-48 -40Q0 20 48 -40Z" fill="url(#' + u + 'liq)"/><path d="M-54 -46Q0 34 54 -46" ' + st + '/><ellipse cx="0" cy="-46" rx="54" ry="6" ' + st + '/>' +
        '<path d="M0 -6V72" stroke="#fff" stroke-opacity=".55" stroke-width="3"/><ellipse cx="0" cy="74" rx="30" ry="5" fill="#fff" fill-opacity=".12" ' + st.replace('fill="none"', "") + '/>' +
        '<g transform="translate(42 -52)"><circle r="13" fill="#f59e0b" stroke="#fde68a" stroke-width="2"/><path d="M0 -10V10M-10 0H10M-7 -7L7 7M7 -7L-7 7" stroke="#fde68a" stroke-width="1"/></g>' +
        '<path d="M-40 -38Q-30 -16 -16 -6" stroke="#fff" stroke-opacity=".5" stroke-width="3" fill="none" stroke-linecap="round"/>';
    } else if (type === "martini") {
      o = '<path d="M-48 -54L0 6L48 -54Z" fill="url(#' + u + 'liq)"/><path d="M-56 -62L0 10L56 -62" ' + st + '/><ellipse cx="0" cy="-62" rx="56" ry="6" ' + st + '/>' +
        '<path d="M0 10V78" stroke="#fff" stroke-opacity=".55" stroke-width="3"/><ellipse cx="0" cy="80" rx="30" ry="5" fill="#fff" fill-opacity=".12" stroke="#fff" stroke-opacity=".6" stroke-width="2"/>' +
        '<path d="M-18 -74L22 -30" stroke="#e8e0d0" stroke-width="2"/><circle cx="12" cy="-41" r="7" fill="#6b8e23"/><circle cx="14" cy="-43" r="2.5" fill="#d9472b"/>' +
        '<path d="M-40 -50L-14 -18" stroke="#fff" stroke-opacity=".5" stroke-width="3" fill="none" stroke-linecap="round"/>';
    } else if (type === "wine") {
      o = '<path d="M-37 -30C-36 0 -26 22 0 22C26 22 36 0 37 -30Z" fill="url(#' + u + 'liq)"/><path d="M-34 -78C-42 -10 -30 26 0 26C30 26 42 -10 34 -78" ' + st + '/>' +
        '<path d="M0 26V86" stroke="#fff" stroke-opacity=".55" stroke-width="3"/><ellipse cx="0" cy="88" rx="28" ry="5" fill="#fff" fill-opacity=".12" stroke="#fff" stroke-opacity=".6" stroke-width="2"/>' +
        '<g transform="translate(26 -40) rotate(20)"><path d="M-14 0A14 14 0 0 1 14 0Z" fill="#f97316" stroke="#fed7aa" stroke-width="2"/></g>' + dots(scatter(10, 18, rng(u)).map(function (p) { return [p[0], p[1] - 4]; }), "#fff", 2, 0.5) +
        '<path d="M-28 -60C-32 -30 -26 -6 -14 6" stroke="#fff" stroke-opacity=".45" stroke-width="3" fill="none" stroke-linecap="round"/>';
    } else if (type === "rocks") {
      o = '<path d="M-42 -14H42V38Q42 48 32 48H-32Q-42 48 -42 38Z" fill="url(#' + u + 'liq)"/><rect x="-26" y="-24" width="40" height="40" rx="6" fill="#fff" fill-opacity=".28" stroke="#fff" stroke-opacity=".6" stroke-width="1.5" transform="rotate(12)"/>' +
        '<path d="M-46 -46H46V40Q46 54 32 54H-32Q-46 54 -46 40Z" ' + st + '/><path d="M-46 44H46" stroke="#fff" stroke-opacity=".35" stroke-width="6"/>' +
        '<path d="M20 -58Q44 -50 36 -14" stroke="#f59e0b" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M-36 -36V30" stroke="#fff" stroke-opacity=".5" stroke-width="3" stroke-linecap="round"/>';
    } else {
      o = '<path d="M-30 -60H30V56Q30 62 24 62H-24Q-30 62 -30 56Z" fill="url(#' + u + 'liq)"/>' +
        '<rect x="-20" y="-50" width="26" height="26" rx="4" fill="#fff" fill-opacity=".25" stroke="#fff" stroke-opacity=".5" stroke-width="1.3" transform="rotate(-10)"/><rect x="-6" y="-14" width="26" height="26" rx="4" fill="#fff" fill-opacity=".22" stroke="#fff" stroke-opacity=".5" stroke-width="1.3" transform="rotate(14)"/>' +
        '<path d="M-33 -92H33V58Q33 66 25 66H-25Q-33 66 -33 58Z" ' + st + '/><path d="M12 -110L2 30" stroke="#f4f0e8" stroke-width="4" stroke-linecap="round"/>' +
        dots(scatter(18, 24, rng(u)).map(function (p) { return [p[0] * 0.9, p[1] * 2 + 8]; }), "#fff", 2.2, 0.55) + '<path d="M-24 -80V48" stroke="#fff" stroke-opacity=".45" stroke-width="3" stroke-linecap="round"/>';
    }
    return { defs: g, body: o };
  }

  /* ---------- scenes (stand-ins for venue photos) ---------- */
  var PAL = {
    warm: ["#8a3c14", "#2e1006", "#110503", "#ffb35c"],
    steam: ["#5a3c26", "#22160e", "#0c0806", "#ffe6c0"],
    fire: ["#9a3208", "#2e0b03", "#0a0302", "#ffb020"],
    bar: ["#6a320e", "#1c0d06", "#080403", "#ffbf5a"],
    teal: ["#1f5a54", "#0b2624", "#040c0c", "#a8f5e6"],
    neon: ["#5a0e80", "#180428", "#06010c", "#ff4fd8"],
    pink: ["#9a1c5c", "#320a24", "#10020b", "#ffb3d9"],
    red: ["#9a0c1e", "#2e0409", "#0c0103", "#ff7a5a"],
    sunset: ["#f2793a", "#c22a3c", "#3a0a22", "#ffd98a"]
  };
  function flames(u, x, y, s, rand) {
    var o = '<linearGradient id="' + u + 'fl" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#fff3b0"/><stop offset=".35" stop-color="#ffb020"/><stop offset=".75" stop-color="#f0520a" stop-opacity=".8"/><stop offset="1" stop-color="#c0200a" stop-opacity="0"/></linearGradient>';
    var b = '<g transform="translate(' + f(x) + ' ' + f(y) + ') scale(' + f(s * 100) / 100 + ')" filter="url(#bqSoft2)">';
    for (var i = 0; i < 11; i++) { var w = 9 + rand() * 18, h = 60 + rand() * 110, dx = (rand() - 0.5) * 110, bend = (rand() - 0.5) * 36; b += '<path d="M' + f(dx - w) + ' 0Q' + f(dx - w * 0.6 + bend) + ' ' + f(-h * 0.6) + ' ' + f(dx + bend * 1.5) + ' ' + f(-h) + 'Q' + f(dx + w * 0.6 + bend) + ' ' + f(-h * 0.55) + ' ' + f(dx + w) + ' 0Z" fill="url(#' + u + 'fl)" opacity="' + f(0.55 + rand() * 0.45) + '"/>'; }
    return { defs: o, body: b + '</g>' };
  }
  function scene(key, art, opts) {
    opts = opts || {};
    var W = opts.w || 300, H = opts.h || 400, u = uid(), rand = rng(key + art + W + H), p = PAL[key] || PAL.warm;
    var defs = "", body = "";
    if (key === "sunset") {
      defs += '<linearGradient id="' + u + 'sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffcf6b"/><stop offset=".35" stop-color="#f2793a"/><stop offset=".62" stop-color="#c22a3c"/><stop offset="1" stop-color="#3a0a22"/></linearGradient>';
      defs += '<linearGradient id="' + u + 'sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7a1a34"/><stop offset="1" stop-color="#1a0510"/></linearGradient>';
      var hz = H * 0.58;
      body += '<rect width="' + W + '" height="' + H + '" fill="url(#' + u + 'sky)"/><circle cx="' + W * 0.62 + '" cy="' + (hz - 10) + '" r="' + W * 0.14 + '" fill="#ffe7a6" opacity=".95"/>';
      body += '<rect y="' + hz + '" width="' + W + '" height="' + (H - hz) + '" fill="url(#' + u + 'sea)"/>';
      var sh = ""; for (var i = 0; i < 26; i++) { var yy = hz + 6 + rand() * 60, ww = 6 + rand() * 30; sh += "M" + f(W * 0.62 - ww / 2 + (rand() - 0.5) * 60) + " " + f(yy) + "h" + f(ww); }
      body += '<path d="' + sh + '" stroke="#ffd98a" stroke-width="1.6" opacity=".7" stroke-linecap="round"/>';
      body += '<g fill="#1a0510"><path d="M' + W * 0.08 + ' ' + (hz + 4) + 'q30 -26 60 0z"/><rect x="' + (W * 0.08 + 29) + '" y="' + (hz + 2) + '" width="2" height="40"/><path d="M' + W * 0.8 + ' ' + (hz + 18) + 'q34 -28 68 0z"/><rect x="' + (W * 0.8 + 33) + '" y="' + (hz + 16) + '" width="2.4" height="50"/></g>';
    } else {
      defs += '<radialGradient id="' + u + 'bg" cx=".3" cy=".25" r=".95"><stop offset="0" stop-color="' + p[0] + '"/><stop offset=".55" stop-color="' + p[1] + '"/><stop offset="1" stop-color="' + p[2] + '"/></radialGradient>';
      body += '<rect width="' + W + '" height="' + H + '" fill="url(#' + u + 'bg)"/>';
      if (key === "bar") {
        var bt = ""; for (var b = 0; b < 12; b++) { var bx = 8 + b * (W / 12), bh = 40 + rand() * 40, by = H * 0.32 - bh; bt += '<path d="M' + f(bx) + ' ' + f(H * 0.32) + 'v' + f(-bh * 0.6) + 'q0 -10 7 -14v' + f(-bh * 0.3) + 'h6v' + f(bh * 0.3) + 'q7 4 7 14v' + f(bh * 0.6) + 'z" fill="' + mix(p[3], "#000", 0.3 + rand() * 0.4) + '" opacity=".75"/>'; }
        body += '<rect y="' + H * 0.32 + '" width="' + W + '" height="4" fill="#ffcc80" opacity=".5"/>' + bt + '<rect y="' + H * 0.33 + '" width="' + W + '" height="18" fill="' + p[3] + '" opacity=".12" filter="url(#bqSoft)"/>';
      }
      if (key === "neon") body += '<path d="M' + W * 0.1 + ' ' + H * 0.18 + 'h' + W * 0.35 + '" stroke="#ff4fd8" stroke-width="5" stroke-linecap="round" filter="url(#bqSoft2)"/><path d="M' + W * 0.55 + ' ' + H * 0.1 + 'a30 30 0 1 1 0 .1" stroke="#3ff0ff" stroke-width="4" fill="none" filter="url(#bqSoft2)"/>';
      if (key === "steam" || key === "teal") { var wi = ""; for (var w = 0; w < 5; w++) wi += '<ellipse cx="' + f(W * (0.2 + rand() * 0.6)) + '" cy="' + f(H * (0.15 + rand() * 0.35)) + '" rx="' + f(30 + rand() * 40) + '" ry="' + f(50 + rand() * 60) + '" fill="#fff" opacity="' + f(0.05 + rand() * 0.08) + '"/>'; body += '<g filter="url(#bqSoft)">' + wi + "</g>"; }
      if (key === "fire") { var fl = flames(u, W * 0.5, H * 0.78, Math.min(W / 240, H / 420), rand); defs += fl.defs; body += fl.body; }
    }
    var bk = ""; for (var k = 0; k < 14; k++) bk += '<circle cx="' + f(rand() * W) + '" cy="' + f(rand() * H * 0.55) + '" r="' + f(4 + rand() * 20) + '" fill="' + p[3] + '" opacity="' + f(0.06 + rand() * 0.2) + '"/>';
    body += bk;

    /* subject */
    var subj = art || "";
    if (subj.indexOf("cocktail:") === 0) {
      var parts = subj.split(":"); var gl = glass(parts[1], parts[2], u); defs += gl.defs;
      var gs = Math.min(W / 220, H / 300) * (opts.subjectScale || 1);
      body += '<ellipse cx="' + W / 2 + '" cy="' + (H * 0.84) + '" rx="' + W * 0.4 + '" ry="12" fill="#000" opacity=".35" filter="url(#bqSoft)"/>';
      body += '<g transform="translate(' + f(W / 2) + ' ' + f(H * 0.6) + ') scale(' + f(gs) + ')">' + gl.body + "</g>";
    } else if (subj === "fire") {
      var f2 = flames(u + "b", W * 0.5, H * 0.68, Math.min(W / 190, H / 300), rand); defs += f2.defs; body += f2.body;
      body += '<path d="M' + f(W * 0.15) + ' ' + f(H * 0.68) + 'Q' + f(W * 0.5) + ' ' + f(H * 0.86) + ' ' + f(W * 0.85) + ' ' + f(H * 0.68) + 'Z" fill="#0c0604"/><path d="M' + f(W * 0.85) + ' ' + f(H * 0.68) + 'l' + f(W * 0.25) + ' -8" stroke="#0c0604" stroke-width="8"/>';
      body += dots(scatter(40, W * 0.3, rand).map(function (q) { return [q[0] + W / 2, q[1] * 1.4 + H * 0.4]; }), "#ffcf6a", 2.2, 0.9);
    } else if (subj === "tables") {
      defs += '<linearGradient id="' + u + 'tb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7a3a16"/><stop offset="1" stop-color="#3a1608"/></linearGradient>';
      body += '<path d="M' + W * 0.42 + ' ' + H * 0.42 + 'H' + W * 0.58 + 'L' + W * 0.98 + ' ' + H + 'H' + W * 0.02 + 'Z" fill="url(#' + u + 'tb)"/>';
      for (var l = 0; l < 4; l++) { var ly = H * 0.12 + l * 18, lx = W * 0.5 + (l % 2 ? -1 : 1) * (10 + l * 14); body += '<line x1="' + f(lx) + '" y1="0" x2="' + f(lx) + '" y2="' + f(ly) + '" stroke="#000" stroke-width="1"/><circle cx="' + f(lx) + '" cy="' + f(ly + 6) + '" r="' + (5 + l * 3) + '" fill="#ffcf7a"/><circle cx="' + f(lx) + '" cy="' + f(ly + 6) + '" r="' + (14 + l * 6) + '" fill="#ffb347" opacity=".25" filter="url(#bqSoft)"/>'; }
      for (var c = 0; c < 6; c++) { var cy = H * (0.5 + c * 0.08), sp = (c + 1) * 0.07; body += '<circle cx="' + f(W * (0.5 - sp - 0.06)) + '" cy="' + f(cy) + '" r="' + f(3 + c * 2) + '" fill="#f3e9d8" opacity=".85"/><circle cx="' + f(W * (0.5 + sp + 0.06)) + '" cy="' + f(cy) + '" r="' + f(3 + c * 2) + '" fill="#f3e9d8" opacity=".85"/>'; }
    } else if (subj) {
      var ds = Math.max(W, H * 0.9) / 220 * (opts.subjectScale || 1.25);
      var cy2 = opts.subjectY != null ? opts.subjectY : H * 0.74;
      body += '<g transform="translate(' + f(W / 2) + ' ' + f(cy2) + ') scale(' + f(ds) + ')">' + dishInner(subj) + "</g>";
      if (key === "steam" || key === "warm") { var st2 = ""; for (var s2 = 0; s2 < 4; s2++) st2 += '<path d="M' + f(W * (0.35 + s2 * 0.1)) + ' ' + f(cy2 - 70 * ds) + 'q-14 -30 0 -60q14 -30 0 -60" stroke="#fff" stroke-width="10" fill="none" opacity=".08" stroke-linecap="round"/>'; body += '<g filter="url(#bqSoft2)">' + st2 + "</g>"; }
    }
    body += '<rect width="' + W + '" height="' + H + '" fill="url(#' + u + 'vg)"/>';
    defs += '<radialGradient id="' + u + 'vg" cx=".5" cy=".45" r=".75"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".55"/></radialGradient>';
    return '<svg class="scene-svg" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false"><defs>' + defs + "</defs>" + body + "</svg>";
  }

  /* ---------- logo mark ---------- */
  function logo() {
    return '<svg class="logo-mark" viewBox="0 0 44 44" aria-hidden="true"><defs><linearGradient id="lgF" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ffd23f"/><stop offset="1" stop-color="#f0520a"/></linearGradient></defs>' +
      '<path d="M22 4C26 12 33 14 31 24C30 30 26 33 22 33C17 33 13 29 13 24C13 19 17 18 17 13C20 16 20 19 22 20C23 15 21 9 22 4Z" fill="url(#lgF)"/>' +
      '<path d="M6 30H38Q36 40 22 40Q8 40 6 30Z" fill="#fff"/><path d="M38 30L43 26" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/></svg>';
  }

  window.Art = {
    mount: function () { if (!document.getElementById("bqShadow")) document.body.insertAdjacentHTML("afterbegin", DEFS); },
    dish: dish, dishInner: dishInner, prop: prop, scene: scene, logo: logo, rng: rng, has: function (id) { return !!RECIPES[id]; }
  };
})();
