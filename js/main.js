/* ==========================================================================
   Barbequeen — interactions
   Every section reads from window.DATA (js/data.js).
   One requestAnimationFrame loop drives the scroll pieces; each piece only
   works while it is near the screen, and layout is measured once and again
   only when the page size changes.
   ========================================================================== */
(function () {
  "use strict";
  var D = window.DATA;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  var inr = function (n) { return "₹" + Number(n).toLocaleString("en-IN"); };
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var pad2 = function (n) { return (n < 10 ? "0" : "") + n; };
  var mqPhone = window.matchMedia("(max-width: 820px)");
  var mqHover = window.matchMedia("(hover: hover) and (pointer: fine)");
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var isPhone = function () { return mqPhone.matches; };
  var dishById = {}; D.dishes.forEach(function (d) { dishById[d.id] = d; });
  var vh = window.innerHeight, vw = window.innerWidth;

  Art.mount();
  $$("[data-logo]").forEach(function (el) { el.innerHTML = Art.logo(); });

  /* ---------- image helpers ---------- */
  function dishArt(d, cls) {
    if (d && d.img) return '<span class="dish-photo ' + (cls || "") + '"><img src="' + esc(d.imgSmall || d.img) + '"' + (d.imgSmall ? ' data-full="' + esc(d.img) + '"' : "") + ' alt="' + esc(d.name || "") + '" decoding="async"></span>';
    return Art.dish(d ? d.id : "xlb", cls);
  }
  var hasPrice = function (n) { return typeof n === "number" && n > 0; };
  var priceText = function (n) { return hasPrice(n) ? inr(n) : ""; };
  /* small image first, large one swapped in only after it has decoded */
  function upgradeImages(root) {
    $$("img[data-full]", root).forEach(function (img) {
      var full = img.getAttribute("data-full"); img.removeAttribute("data-full");
      var pre = new Image(); pre.src = full;
      (pre.decode ? pre.decode() : Promise.resolve()).then(function () { img.src = full; }).catch(function () {});
    });
  }
  function photo(scene, art, opts, img) {
    return '<div class="photo">' + (img ? '<img src="' + esc(img) + '" alt="" loading="lazy" decoding="async">' : Art.scene(scene, art, opts)) + "</div>";
  }
  function fillMediaArt(root) {
    $$(".media-art", root).forEach(function (el) {
      var w = +el.getAttribute("data-w") || 1200, h = +el.getAttribute("data-h") || 700, key = el.getAttribute("data-photo");
      if (key && D.media.photos && D.media.photos[key]) { el.innerHTML = '<img class="media-photo" src="' + esc(D.media.photos[key]) + '" alt="" loading="lazy" decoding="async">'; return; }
      el.innerHTML = Art.scene(el.getAttribute("data-scene"), el.getAttribute("data-art"), { w: w, h: h, subjectScale: +el.getAttribute("data-scale") || 0.9, subjectY: h * (+el.getAttribute("data-y") || 0.82) });
    });
  }

  /* ---------- frame loop + visibility ---------- */
  var tasks = [];
  function addTask(t) { tasks.push(t); return t; }
  function frame(now) {
    for (var i = 0; i < tasks.length; i++) { var t = tasks[i]; if (t.active) t.tick(now); }
    requestAnimationFrame(frame);
  }
  function watch(el, task, margin) {
    if (!("IntersectionObserver" in window)) { task.active = true; return; }
    new IntersectionObserver(function (es) { es.forEach(function (e) { task.active = e.isIntersecting; if (task.onVisible) task.onVisible(e.isIntersecting); }); }, { rootMargin: margin || "200px 0px" }).observe(el);
  }
  var resizers = [];
  function onResize(fn) { resizers.push(fn); }
  var rT;
  window.addEventListener("resize", function () {
    clearTimeout(rT);
    rT = setTimeout(function () {
      if (Math.abs(window.innerWidth - vw) < 2 && Math.abs(window.innerHeight - vh) < 120 && isPhone()) return; // ignore phone URL-bar jitter
      vw = window.innerWidth; vh = window.innerHeight; resizers.forEach(function (f) { f(); });
    }, 150);
  });
  function docTop(el) { return el.getBoundingClientRect().top + window.scrollY; }

  /* ==========================================================================
     Opening hours
     ========================================================================== */
  function toMin(s) { var p = s.split(":"); return +p[0] * 60 + +p[1]; }
  function fmtTime(min) { var h = Math.floor(min / 60), m = min % 60, ap = h >= 12 ? "PM" : "AM", hh = h % 12 || 12; return hh + ":" + pad2(m) + " " + ap; }
  function hoursFor(day) { for (var i = 0; i < D.hours.length; i++) if (D.hours[i].day === day) return D.hours[i]; return null; }
  function openState(now) {
    var h = hoursFor(now.getDay()), m = now.getHours() * 60 + now.getMinutes();
    if (h && !h.closed && m >= toMin(h.open) && m < toMin(h.close)) return { open: true, text: "Open now · until " + h.close };
    for (var k = 0; k < 8; k++) {
      var d = new Date(now); d.setDate(d.getDate() + k); var hk = hoursFor(d.getDay());
      if (!hk || hk.closed) continue;
      if (k === 0 && m >= toMin(hk.open)) continue;
      return { open: false, text: "Closed · opens " + (k === 0 ? "today " : k === 1 ? "tomorrow " : d.toLocaleDateString("en-IN", { weekday: "short" }) + " ") + hk.open };
    }
    return { open: false, text: "Closed" };
  }
  (function pill() {
    var el = $("#openPill"); if (!el) return;
    var st = openState(new Date());
    el.classList.toggle("closed", !st.open); el.lastElementChild.textContent = st.text;
    setTimeout(pill, 60000);
  })();

  /* ==========================================================================
     Nav, ticker, footer
     ========================================================================== */
  (function nav() {
    var links = $$("[data-nav]"), bar = $("#navProgress"), burger = $("#burger"), sheet = $("#sheet");
    var map = { home: "home", table: "home", kitchen: "kitchen", dining: "kitchen", signatures: "signatures", offers: "signatures", menu: "menu", stations: "kitchen", nights: "nights", book: null };
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (!e.isIntersecting) return;
          var key = map[e.target.id];
          links.forEach(function (a) { a.classList.toggle("active", a.getAttribute("data-nav") === key); });
        });
      }, { rootMargin: "-45% 0px -50% 0px" });
      Object.keys(map).forEach(function (id) { var s = document.getElementById(id); if (s) io.observe(s); });
    }
    var maxS = 1;
    onResize(function () { maxS = Math.max(1, document.documentElement.scrollHeight - vh); });
    maxS = Math.max(1, document.documentElement.scrollHeight - vh);
    var last = -1;
    addTask({ active: true, tick: function () { var y = window.scrollY; if (y === last) return; last = y; bar.style.transform = "scaleX(" + (y / maxS).toFixed(4) + ")"; } });
    window.addEventListener("load", function () { maxS = Math.max(1, document.documentElement.scrollHeight - vh); });
    function setSheet(open) { burger.setAttribute("aria-expanded", open); sheet.hidden = !open; burger.setAttribute("aria-label", open ? "Close menu" : "Open menu"); }
    burger.addEventListener("click", function () { setSheet(sheet.hidden); });
    sheet.addEventListener("click", function (e) { if (e.target.closest("a")) setSheet(false); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !sheet.hidden) setSheet(false); });
  })();

  (function ticker() {
    var t = $("#ticker"), html = D.ticker.map(function (s) { return "<span>" + esc(s) + "</span>"; }).join("");
    t.innerHTML = html + html + html + html;
  })();

  (function footer() {
    var i = D.info;
    $("#ftAddress").textContent = i.address;
    $("#ftMap").href = i.mapUrl;
    var p = $("#ftPhone"); p.textContent = i.phone; p.href = "tel:+" + i.phoneIntl;
    $("#ftWa").href = "https://wa.me/" + i.phoneIntl;
    var same = D.hours.every(function (h) { return !h.closed && h.open === D.hours[0].open && h.close === D.hours[0].close; });
    $("#ftHours").innerHTML = same ? "Open daily<br>" + fmtTime(toMin(D.hours[0].open)) + " – " + fmtTime(toMin(D.hours[0].close)) :
      D.hours.map(function (h) { return ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][h.day] + " " + (h.closed ? "Closed" : h.open + "–" + h.close); }).join("<br>");
    $("#ftYear").textContent = new Date().getFullYear();
  })();

  /* ==========================================================================
     1. HERO — rotating table
     ========================================================================== */
  (function hero() {
    var sig = D.dishes.filter(function (d) { return d.signature; }).sort(function (a, b) { return a.signature - b.signature; });
    var N = sig.length, step = 360 / N;
    var table = $("#heroTable"), rotEl = $("#heroRot"), ringEl = $("#heroRing"), fly = $("#heroFly");
    var titleEl = $("#heroTitle"), cur = 0, rot = 0, R = 0, activeAngle = 205, open = false;
    var catLabel = {}; D.tabs.forEach(function (t) { catLabel[t.id] = t.label; });

    ringEl.innerHTML = sig.map(function (d, i) {
      return '<div class="plate" data-i="' + i + '">' + dishArt(d) + '<button type="button" aria-label="' + esc(d.name) + '"></button></div>';
    }).join("");
    var plates = $$(".plate", ringEl);
    $("#heroDashes").innerHTML = sig.map(function (d, i) { return '<button type="button" role="tab" aria-label="' + esc(d.name) + '" aria-selected="' + (i === 0) + '" data-i="' + i + '"></button>'; }).join("");
    var dashes = $$("#heroDashes button");
    upgradeImages(ringEl);

    function measure() { R = table.offsetWidth * (isPhone() ? 0.33 : 0.355); activeAngle = isPhone() ? 270 : 198; layout(); }
    function layout() {
      rotEl.style.setProperty("--rot", rot + "deg");
      plates.forEach(function (p, i) {
        var a = activeAngle + i * step;
        p.style.transform = "rotate(" + a + "deg) translate(" + R.toFixed(1) + "px) rotate(" + (-a - rot) + "deg)";
      });
    }
    function splitName(name) {
      var w = name.split(" "), k = Math.ceil(w.length / 2);
      return [w.slice(0, k).join(" "), w.slice(k).join(" ")];
    }
    function render() {
      var d = sig[cur], parts = splitName(d.name);
      titleEl.classList.remove("swap"); void titleEl.offsetWidth;
      titleEl.innerHTML = '<span class="l1">' + esc(parts[0]) + '</span><span class="l2">' + esc(parts[1]) + "</span>";
      titleEl.classList.add("swap");
      $("#heroIdx").textContent = pad2(cur + 1);
      $("#heroCat").textContent = catLabel[d.cat] || "";
      $("#heroDesc").textContent = d.desc;
      $("#heroPrice").textContent = priceText(d.price);
      $("#heroPrice").hidden = !hasPrice(d.price);
      $("#heroVeg").className = "vegmark" + (d.veg ? " veg" : "");
      plates.forEach(function (p, i) { p.classList.toggle("is-active", i === cur); p.classList.remove("is-open"); });
      dashes.forEach(function (b, i) { b.setAttribute("aria-selected", i === cur); });
    }
    function goTo(i) {
      i = ((i % N) + N) % N;
      var target = -i * step, delta = ((target - rot) % 360 + 540) % 360 - 180;
      rot = Math.round((rot + delta) * 1000) / 1000;
      var changed = i !== cur; cur = i; closeDish();
      layout(); if (changed) render();
    }
    function closeDish() { if (!open) return; open = false; fly.innerHTML = ""; $("#heroView").textContent = "View the dish →"; plates[cur].classList.remove("is-open"); }
    function openDish() {
      open = true; var p = plates[cur]; p.classList.add("is-open"); $("#heroView").textContent = "Close the dish ×";
      var sr = fly.getBoundingClientRect(), pr = p.getBoundingClientRect();
      var cx = pr.left + pr.width / 2 - sr.left, cy = pr.top + pr.height / 2 - sr.top, rr = pr.width * 0.78;
      var kinds = (sig[cur].ingredients || ["chilli", "anise", "garlic", "lime"]);
      var list = kinds.concat(kinds), html = "";
      list.forEach(function (k, j) { html += '<div class="prop" data-j="' + j + '" style="left:' + cx + "px;top:" + cy + 'px;transform:scale(.2);opacity:0">' + Art.prop(k) + "</div>"; });
      fly.innerHTML = html;
      requestAnimationFrame(function () { requestAnimationFrame(function () {
        $$(".prop", fly).forEach(function (el, j) {
          var a = (j / list.length) * Math.PI * 2 + 0.3, r = rr * (0.85 + (j % 3) * 0.12);
          el.style.transitionDelay = (j * 0.04) + "s";
          el.style.transform = "translate(" + (Math.cos(a) * r).toFixed(1) + "px," + (Math.sin(a) * r).toFixed(1) + "px) rotate(" + (j * 67 % 360) + "deg) scale(1)";
          el.style.opacity = 1;
        });
      }); });
    }
    $("#heroPrev").addEventListener("click", function () { goTo(cur - 1); });
    $("#heroNext").addEventListener("click", function () { goTo(cur + 1); });
    $("#heroDashes").addEventListener("click", function (e) { var b = e.target.closest("button"); if (b) goTo(+b.getAttribute("data-i")); });
    $("#heroView").addEventListener("click", function () { open ? closeDish() : openDish(); });
    $(".hero").addEventListener("keydown", function (e) { if (e.key === "ArrowLeft") goTo(cur - 1); if (e.key === "ArrowRight") goTo(cur + 1); });

    /* drag to rotate, snap to nearest dish on release */
    var drag = null;
    function angleAt(e) { var r = table.getBoundingClientRect(); return Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)) * 180 / Math.PI; }
    table.addEventListener("pointerdown", function (e) {
      if (e.button !== 0) return;
      drag = { a0: angleAt(e), rot0: rot, x: e.clientX, y: e.clientY, moved: false, id: e.pointerId, target: e.target };
    });
    table.addEventListener("pointermove", function (e) {
      if (!drag || e.pointerId !== drag.id) return;
      if (!drag.moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 6) return;
      if (!drag.moved) { drag.moved = true; table.classList.add("dragging"); try { table.setPointerCapture(e.pointerId); } catch (x) {} closeDish(); }
      var da = angleAt(e) - drag.a0; da = ((da + 540) % 360) - 180;
      rot = drag.rot0 + da; layout();
    });
    function end(e) {
      if (!drag || (e && e.pointerId !== drag.id)) return;
      var d = drag; drag = null; table.classList.remove("dragging");
      if (d.moved) { goTo(Math.round(-rot / step)); return; }
      var plate = d.target.closest && d.target.closest(".plate");
      if (plate) { var i = +plate.getAttribute("data-i"); if (i === cur) { open ? closeDish() : openDish(); } else goTo(i); }
    }
    table.addEventListener("pointerup", end);
    table.addEventListener("pointercancel", function () { if (drag && drag.moved) { drag.moved = true; end({ pointerId: drag.id }); } drag = null; table.classList.remove("dragging"); });
    plates.forEach(function (p) { $("button", p).addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); var i = +p.getAttribute("data-i"); i === cur ? (open ? closeDish() : openDish()) : goTo(i); } }); $("button", p).addEventListener("click", function (e) { if (e.detail === 0) { var i = +p.getAttribute("data-i"); i === cur ? (open ? closeDish() : openDish()) : goTo(i); } }); });

    measure(); render(); onResize(function () { closeDish(); measure(); });
  })();

  /* ==========================================================================
     2. SET YOUR OWN TABLE
     ========================================================================== */
  var order = new Map(); // dishId -> qty, in the order they were added
  var bookingApi = null;
  (function setTable() {
    var tab = D.tabs[0].id, list = $("#setDishes"), drops = $("#setDrops"), ticket = $("#ticket");
    $("#setTabs").innerHTML = D.tabs.map(function (t) { return '<button class="tab" role="tab" type="button" data-tab="' + t.id + '" aria-selected="' + (t.id === tab) + '">' + esc(t.label) + "</button>"; }).join("");
    $("#setTabs").addEventListener("click", function (e) {
      var b = e.target.closest("[data-tab]"); if (!b) return; tab = b.getAttribute("data-tab");
      $$("#setTabs .tab").forEach(function (x) { x.setAttribute("aria-selected", x === b); }); renderList();
    });
    function renderList() {
      list.innerHTML = D.dishes.filter(function (d) { return d.cat === tab; }).map(function (d, i) {
        var q = order.get(d.id) || 0;
        return '<li class="dish-row" style="animation-delay:' + (i * 0.05) + 's"><div class="dish-thumb">' + dishArt(d) + (q ? '<span class="badge">' + q + "</span>" : "") + "</div>" +
          '<div><h3 class="dish-name">' + esc(d.name) + '<span class="dot' + (d.veg ? " veg" : "") + '" title="' + (d.veg ? "Vegetarian" : "Non-vegetarian") + '"></span></h3><p class="dish-desc">' + esc(d.desc) + "</p></div>" +
          '<span class="dish-price">' + priceText(d.price) + '</span><button class="add" type="button" data-add="' + d.id + '" aria-label="Add ' + esc(d.name) + ' to your table">+</button></li>';
      }).join("");
      upgradeImages(list);
    }
    list.addEventListener("click", function (e) { var b = e.target.closest("[data-add]"); if (b) add(b.getAttribute("data-add")); });

    var SLOTS7 = [[50, 50], [50, 18], [77.7, 34], [77.7, 66], [50, 82], [22.3, 66], [22.3, 34]];
    function placeDrops() {
      var ids = Array.from(order.keys()), n = ids.length, size = 33, slots;
      if (n <= 7) slots = SLOTS7.slice(0, n);
      else { size = Math.max(19, 31 - (n - 8) * 1.6); slots = [[50, 50]]; for (var i = 0; i < n - 1; i++) { var a = i / (n - 1) * Math.PI * 2 - Math.PI / 2; slots.push([50 + Math.cos(a) * 34, 50 + Math.sin(a) * 34]); } }
      ids.forEach(function (id, i) {
        var el = drops.querySelector('[data-id="' + id + '"]');
        el.style.left = slots[i][0] + "%"; el.style.top = slots[i][1] + "%";
        el.style.width = el.style.height = size + "%"; el.style.margin = (-size / 2) + "% 0 0 " + (-size / 2) + "%";
      });
      $("#setEmpty").hidden = n > 0;
    }
    function add(id) {
      var q = (order.get(id) || 0) + 1; order.set(id, q);
      var el = drops.querySelector('[data-id="' + id + '"]');
      if (!el) {
        el = document.createElement("div"); el.className = "drop"; el.setAttribute("data-id", id);
        el.style.transition = "left .6s var(--ease), top .6s var(--ease), width .6s var(--ease), height .6s var(--ease), margin .6s var(--ease)";
        el.innerHTML = dishArt(dishById[id]) + '<span class="qty" hidden></span>';
        drops.appendChild(el); upgradeImages(el);
      }
      var qty = $(".qty", el); qty.hidden = q < 2; qty.textContent = "×" + q;
      el.classList.remove("bump"); void el.offsetWidth; if (q > 1) el.classList.add("bump");
      placeDrops(); renderTicket(); renderList();
    }
    function remove(id) {
      var q = (order.get(id) || 0) - 1, el = drops.querySelector('[data-id="' + id + '"]');
      if (q <= 0) { order.delete(id); if (el) el.remove(); }
      else { order.set(id, q); var qty = $(".qty", el); qty.hidden = q < 2; qty.textContent = "×" + q; }
      placeDrops(); renderTicket(); renderList();
    }
    function totals() { var n = 0, t = 0; order.forEach(function (q, id) { n += q; if (hasPrice(dishById[id].price)) t += q * dishById[id].price; }); return { n: n, t: t }; }
    function renderTicket() {
      var tt = totals();
      $("#ticketCount").textContent = "— " + tt.n + (tt.n === 1 ? " item" : " items");
      $("#ticketTotal").textContent = tt.t ? inr(tt.t) : tt.n ? "On call" : "—";
      $("#ticketTotalLabel").textContent = tt.t ? "Total" : "Price";
      $("#ticketOrder").disabled = tt.n === 0;
      ticket.classList.toggle("is-empty", tt.n === 0);
      var html = ""; order.forEach(function (q, id) { var d = dishById[id]; html += "<li><span>" + (q > 1 ? "<small>" + q + "×</small>" : "") + esc(d.name) + "</span><b>" + priceText(q * d.price) + '</b><button class="minus" type="button" data-minus="' + id + '" aria-label="Remove one ' + esc(d.name) + '">−</button></li>'; });
      $("#ticketLines").innerHTML = html || '<li class="ticket-empty">Nothing on the table yet.</li>';
      if (bookingApi) bookingApi.setPreorder(summary());
    }
    function summary() { var tt = totals(); if (!tt.n) return null; var items = []; order.forEach(function (q, id) { items.push((q > 1 ? q + "× " : "") + dishById[id].name); }); return { total: tt.t, count: tt.n, items: items }; }
    $("#ticketLines").addEventListener("click", function (e) { var b = e.target.closest("[data-minus]"); if (b) remove(b.getAttribute("data-minus")); });
    $("#ticketClear").addEventListener("click", function () { order.clear(); drops.innerHTML = ""; placeDrops(); renderTicket(); renderList(); });
    $(".ticket-head").addEventListener("click", function (e) { if (isPhone() && !e.target.closest("button")) ticket.classList.toggle("expanded"); });
    $("#ticketOrder").addEventListener("click", function () {
      var s = summary(); if (!s) return;
      if (bookingApi) bookingApi.setPreorder(s);
      document.getElementById("book").scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
    });
    $("[data-ghosts]").innerHTML = ["grillchicken", "biryani", "chicken65"].map(function (id, k) { return '<span class="ghost g' + k + '">' + dishArt(dishById[id]) + "</span>"; }).join("");
    renderList(); renderTicket();
  })();

  /* ==========================================================================
     Lazy videos + canvas effects (fire / steam)
     ========================================================================== */
  (function videos() {
    $$("[data-video]").forEach(function (host) {
      var v = D.media.videos[host.getAttribute("data-video")]; if (!v) return;
      var el = document.createElement("video");
      el.className = "lazy-video"; el.muted = true; el.loop = true; el.playsInline = true; el.setAttribute("playsinline", ""); el.preload = "none";
      if (v.poster) el.poster = v.poster;
      host.insertBefore(el, host.firstChild.nextSibling);
      var loaded = false, fx = $(".fx", host);
      new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (e.isIntersecting && !loaded) {
            var save = navigator.connection && navigator.connection.saveData;
            el.src = (isPhone() || save) && v.phone ? v.phone : v.full; loaded = true;
            el.addEventListener("playing", function () { if (fx) fx.style.display = "none"; }, { once: true });
          }
        });
      }, { rootMargin: "600px 0px" }).observe(host);
      new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.intersectionRatio >= 0.15) { var p = el.play(); if (p && p.catch) p.catch(function () {}); } else el.pause(); }); }, { threshold: [0, 0.15] }).observe(host);
    });
  })();

  function glowSprite(stops) {
    var c = document.createElement("canvas"); c.width = c.height = 64; var g = c.getContext("2d");
    var gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); stops.forEach(function (s) { gr.addColorStop(s[0], s[1]); });
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return c;
  }
  var FIRE = null, EMBER = null, STEAM = null;
  function makeFx(canvas) {
    var kind = canvas.getAttribute("data-fx"), ctx = canvas.getContext("2d"), parts = [], W = 0, H = 0, dpr = 1, last = 0;
    if (!FIRE) {
      FIRE = glowSprite([[0, "rgba(255,240,180,1)"], [0.25, "rgba(255,180,50,.9)"], [0.6, "rgba(240,80,10,.35)"], [1, "rgba(200,30,0,0)"]]);
      EMBER = glowSprite([[0, "rgba(255,250,210,1)"], [0.3, "rgba(255,170,40,.8)"], [1, "rgba(255,90,0,0)"]]);
      STEAM = glowSprite([[0, "rgba(255,255,255,.22)"], [0.6, "rgba(255,255,255,.08)"], [1, "rgba(255,255,255,0)"]]);
    }
    function size() { dpr = Math.min(window.devicePixelRatio || 1, 1.5); W = canvas.clientWidth; H = canvas.clientHeight; canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
    function spawn() {
      if (kind === "fire") {
        var ember = Math.random() < 0.12;
        parts.push({ x: W * (0.35 + Math.random() * 0.5), y: H * (0.92 + Math.random() * 0.1), vx: (Math.random() - 0.5) * 0.6, vy: -(ember ? 1.5 + Math.random() * 2.5 : 1.4 + Math.random() * 1.6), life: 0, max: ember ? 140 + Math.random() * 100 : 50 + Math.random() * 40, s: ember ? 4 + Math.random() * 5 : 50 + Math.random() * 70, ember: ember, ph: Math.random() * 6 });
      } else {
        parts.push({ x: W * (0.3 + Math.random() * 0.4), y: H * (0.8 + Math.random() * 0.15), vx: (Math.random() - 0.5) * 0.3, vy: -(0.5 + Math.random() * 0.6), life: 0, max: 200 + Math.random() * 140, s: 60 + Math.random() * 60, ph: Math.random() * 6 });
      }
    }
    var task = addTask({
      active: false,
      tick: function (now) {
        if (!W) size();
        if (now - last < 30) return; last = now; // ~33 fps is plenty for smoke and flame
        var target = kind === "fire" ? Math.round(W / 9) : Math.round(W / 22);
        for (var k = 0; k < 6 && parts.length < target; k++) spawn();
        ctx.clearRect(0, 0, W, H);
        ctx.globalCompositeOperation = kind === "fire" ? "lighter" : "source-over";
        for (var i = parts.length - 1; i >= 0; i--) {
          var p = parts[i]; p.life++; p.x += p.vx + Math.sin(p.life * 0.05 + p.ph) * (p.ember ? 0.8 : 0.4); p.y += p.vy;
          var t = p.life / p.max; if (t >= 1) { parts.splice(i, 1); continue; }
          var sz = kind === "fire" ? (p.ember ? p.s : p.s * (1 - t * 0.7)) : p.s * (0.6 + t * 1.6);
          ctx.globalAlpha = kind === "fire" ? (p.ember ? 1 - t : Math.sin(t * Math.PI) * 0.55) : Math.sin(t * Math.PI) * 0.9;
          ctx.drawImage(kind === "fire" ? (p.ember ? EMBER : FIRE) : STEAM, p.x - sz / 2, p.y - sz / 2, sz, sz);
        }
        ctx.globalAlpha = 1;
      }
    });
    watch(canvas, task, "100px 0px");
    onResize(function () { size(); parts.length = 0; });
    if (reduced) task.tick = function () {};
  }
  $$("canvas.fx").forEach(makeFx);

  /* ==========================================================================
     3. KITCHEN combos
     ========================================================================== */
  (function kitchen() {
    fillMediaArt($(".kitchen"));
    $("#combos").innerHTML = D.combos.map(function (c) {
      return '<article class="combo">' + '<div class="photo-wrap" style="position:relative">' + photo(c.scene, c.art, { w: 380, h: 300, subjectScale: 1.05, subjectY: 230 }, c.img).replace('class="photo"', 'class="photo" style="height:300px"') +
        '<span class="pill tag">' + esc(c.tag) + '</span><span class="pill cat">' + esc(c.cat) + "</span></div>" +
        '<div class="combo-body"><h3>' + esc(c.name) + '</h3><p class="sub">' + esc(c.sub) + '</p><p class="combo-price">' + (hasPrice(c.price) ? "<b>" + inr(c.price) + "</b>" : "") + '<a class="call-link" href="tel:+' + D.info.phoneIntl + '">Call to order →</a></p></div></article>';
    }).join("");
  })();

  /* ==========================================================================
     4. DINING STRIPS (hover on laptop; scroll-open on phone, a tap wins)
     ========================================================================== */
  (function strips() {
    var host = $("#strips");
    host.innerHTML = D.strips.map(function (s, i) {
      return '<button type="button" class="strip' + (i === 1 ? " open" : "") + '" data-i="' + i + '" aria-label="' + esc(s.name) + '" aria-expanded="' + (i === 1) + '">' +
        photo(s.scene, s.art, { w: 700, h: 600, subjectScale: 0.78, subjectY: 360 }, s.img) +
        '<span class="strip-label">' + esc(s.name) + '</span><span class="strip-title"><small>Barbequeen</small><b>' + esc(s.name) + "</b></span></button>";
    }).join("");
    var items = $$(".strip", host), lockY = null;
    function openStrip(el) { items.forEach(function (s) { var on = s === el; s.classList.toggle("open", on); s.setAttribute("aria-expanded", on); }); }
    items.forEach(function (s) {
      s.addEventListener("pointerenter", function () { if (mqHover.matches && !isPhone()) openStrip(s); });
      s.addEventListener("click", function () { openStrip(s); if (isPhone()) lockY = window.scrollY; });
      s.addEventListener("focus", function () { openStrip(s); });
    });
    var lastY = -1;
    var task = addTask({ active: false, tick: function () {
      if (!isPhone()) return;
      var y = window.scrollY; if (y === lastY) return; lastY = y;
      if (lockY !== null) { if (Math.abs(y - lockY) < vh / 3) return; lockY = null; }
      var line = vh * 0.55;
      for (var i = 0; i < items.length; i++) { var r = items[i].getBoundingClientRect(); if (r.top <= line && r.bottom >= line) { if (!items[i].classList.contains("open")) openStrip(items[i]); break; } }
    } });
    watch(host, task, "0px");
  })();

  /* ==========================================================================
     5. COCKTAIL REEL + jelly ribbon + typing headline
     ========================================================================== */
  (function reel() {
    var sec = $("#signatures"), track = $("#reelTrack"), N = D.reel.length;
    track.innerHTML = D.reel.map(function (c, i) {
      return '<article class="cocktail">' + photo("warm", "", {}, c.img) +
        '<span class="num">' + pad2(i + 1) + '</span><p><span>' + esc(c.note) + "</span>" + (hasPrice(c.price) ? "<b>" + inr(c.price) + "</b>" : "") + "</p><h3>" + esc(c.name) + "</h3></article>";
    }).join("");

    var top = 0, span = 1, hold = 0, maxX = 0, x = 0, lastP = -1, lastIdx = -1;
    function measure() {
      maxX = Math.max(0, track.scrollWidth - vw);
      hold = vh * 0.25;
      sec.style.height = (vh + maxX + hold * 2) + "px";
      top = docTop(sec); span = Math.max(1, sec.offsetHeight - vh);
    }
    var task = addTask({ active: false, tick: function () {
      var p = clamp((window.scrollY - top - hold) / Math.max(1, span - 2 * hold), 0, 1);
      var target = -p * maxX, diff = target - x;
      if (Math.abs(diff) < 0.3 && p === lastP) return;
      x += diff * (reduced ? 1 : 0.1);
      track.style.transform = "translate3d(" + x.toFixed(1) + "px,0,0)";
      track.style.setProperty("--tilt", clamp(diff * 0.025, -7, 7).toFixed(2) + "deg");
      if (p !== lastP) {
        lastP = p; $("#reelBar").style.transform = "scaleX(" + Math.max(1 / N, p).toFixed(3) + ")";
        var idx = Math.min(N, Math.floor(p * N) + 1); if (idx !== lastIdx) { lastIdx = idx; $("#reelCount").textContent = pad2(idx) + " / " + pad2(N); }
      }
    } });
    watch(sec, task, "100px 0px");
    measure(); onResize(measure);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
    window.addEventListener("load", measure);

    /* typing headline */
    var words = ["Wildly", "Seriously", "Deliciously"], wi = 0, ci = words[0].length, del = true, typed = $("#typed"), typingOn = false;
    function type() {
      if (!typingOn) return setTimeout(type, 500);
      var w = words[wi];
      if (del) { ci--; if (ci <= 0) { del = false; wi = (wi + 1) % words.length; } }
      else { ci++; if (ci >= words[wi].length) { del = true; typed.textContent = words[wi]; return setTimeout(type, 1600); } }
      typed.textContent = words[del ? wi : wi].slice(0, Math.max(0, ci)) || "​";
      setTimeout(type, del ? 55 : 95);
    }
    if (!reduced) setTimeout(type, 1500);
    watch(sec, { active: false, onVisible: function (v) { typingOn = v; } }, "0px");

    /* jelly ribbon: text along a wavy path; the pointer pushes the band */
    var host = $("#ribbon"), NS = "http://www.w3.org/2000/svg";
    var names = D.reel.map(function (c) { return c.name; }).concat(["Family Bucket", "Tandoori", "Kothu Parotta"]);
    host.innerHTML = '<svg aria-hidden="true"><defs><path id="ribPath"/></defs><use href="#ribPath" class="rib-band" stroke="#6e0a22" stroke-width="62" fill="none" stroke-linecap="round"/><use href="#ribPath" stroke="#8f0d2e" stroke-width="2" fill="none" transform="translate(0 -31)" opacity=".6"/><text dy="12"><textPath href="#ribPath" id="ribText"></textPath></text></svg>';
    var path = $("#ribPath", host), tp = $("#ribText", host), svg = $("svg", host);
    var unit = names.map(function (n) { return esc(n.toUpperCase()) + '<tspan fill="#ffc21a">  ◆  </tspan>'; }).join("");
    var P = 26, pts = [], W = 0, Hh = 0, unitLen = 0, off = 0, mouse = null;
    function measureRib() {
      W = host.clientWidth; Hh = host.clientHeight; pts = [];
      for (var i = 0; i < P; i++) pts.push({ x: -120 + (W + 240) * i / (P - 1), dy: 0, v: 0 });
      tp.innerHTML = unit; unitLen = 0;
      try { unitLen = tp.getComputedTextLength(); } catch (x) {}
      if (!unitLen) unitLen = 2000;
      var reps = Math.ceil((W + 240) * 2 / unitLen) + 1, html = ""; for (var r = 0; r < reps; r++) html += unit; tp.innerHTML = html;
    }
    host.addEventListener("pointermove", function (e) { var r = host.getBoundingClientRect(); mouse = { x: e.clientX - r.left, y: e.clientY - r.top }; });
    host.addEventListener("pointerleave", function () { mouse = null; });
    var ribTask = addTask({ active: false, tick: function (now) {
      if (!W) measureRib();
      var t = now / 1000, base = Hh / 2, d = "";
      for (var i = 0; i < P; i++) {
        var p = pts[i];
        if (mouse) { var dx = p.x - mouse.x; if (Math.abs(dx) < 160) { var force = (1 - Math.abs(dx) / 160) * (mouse.y < base ? 1 : -1) * 2.2; p.v += force; } }
        p.v += -p.dy * 0.06; p.v *= 0.86; p.dy += p.v; p.dy = clamp(p.dy, -50, 50);
        p.y = base + Math.sin(t * 1.1 + i * 0.45) * 14 + Math.sin(t * 0.6 + i * 0.2) * 8 + p.dy;
      }
      d = "M" + pts[0].x.toFixed(1) + " " + pts[0].y.toFixed(1);
      for (var j = 1; j < P - 1; j++) { var mx = (pts[j].x + pts[j + 1].x) / 2, my = (pts[j].y + pts[j + 1].y) / 2; d += "Q" + pts[j].x.toFixed(1) + " " + pts[j].y.toFixed(1) + " " + mx.toFixed(1) + " " + my.toFixed(1); }
      d += "L" + pts[P - 1].x.toFixed(1) + " " + pts[P - 1].y.toFixed(1);
      path.setAttribute("d", d);
      if (!reduced) { off -= 1.1; if (off < -unitLen) off += unitLen; }
      tp.setAttribute("startOffset", off.toFixed(1));
    } });
    watch(host, ribTask, "50px 0px");
    onResize(function () { W = 0; });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { W = 0; });
  })();

  /* ==========================================================================
     6. OFFERS slider
     ========================================================================== */
  (function offers() {
    var sec = $("#offers"), track = $("#offerTrack"), dots = $("#offerDots"), N = D.offers.length, i = 0;
    track.innerHTML = D.offers.map(function (o, k) {
      var art = '<div class="photo" style="border-radius:50%"><img src="' + esc(o.img) + '" alt="" loading="lazy" decoding="async"></div>';
      return '<div class="offer" role="group" aria-roledescription="slide" aria-label="' + (k + 1) + " of " + N + '"' + (k ? ' aria-hidden="true"' : "") + '><div class="offer-copy">' +
        '<p class="offer-brand">Barbequeen<small>Chinese kitchen</small></p><p class="offer-kicker">' + esc(o.kicker) + '</p><h2 class="offer-title">' + esc(o.title) + '</h2><p class="offer-title2">' + esc(o.title2) + '</p><p class="offer-when">' + esc(o.when) + "</p>" +
        '<div class="offer-row"><a class="btn btn-sun" href="tel:+' + D.info.phoneIntl + '">' + esc(o.cta) + '</a><p class="offer-side"><b>' + esc(o.side) + "</b><span>" + esc(o.sideNote) + "</span></p></div></div>" +
        '<div class="offer-art">' + art + '</div><p class="offer-badge"><span>' + esc(o.badge[0]) + "</span><b>" + esc(o.badge[1]) + "</b><span>" + esc(o.badge[2]) + '</span></p><p class="offer-site">' + esc(D.info.website) + "</p></div>";
    }).join("");
    dots.innerHTML = D.offers.map(function (o, k) { return '<button type="button" role="tab" aria-label="Offer ' + (k + 1) + '" aria-selected="' + (k === 0) + '" data-k="' + k + '"></button>'; }).join("");
    var slides = $$(".offer", track), dotEls = $$("button", dots);
    function go(k) {
      i = (k + N) % N; track.style.transform = "translateX(" + (-i * 100) + "%)";
      slides.forEach(function (s, j) { s.setAttribute("aria-hidden", j !== i); $$("a", s).forEach(function (a) { a.tabIndex = j === i ? 0 : -1; }); });
      dotEls.forEach(function (d, j) { d.setAttribute("aria-selected", j === i); });
    }
    dots.addEventListener("animationend", function (e) { if (e.target.getAttribute("aria-selected") === "true") go(i + 1); });
    dots.addEventListener("click", function (e) { var b = e.target.closest("button"); if (b) go(+b.getAttribute("data-k")); });
    $("#offerPrev").addEventListener("click", function () { go(i - 1); });
    $("#offerNext").addEventListener("click", function () { go(i + 1); });
    var card = $(".offer-card"), sx = null;
    card.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") sec.classList.add("paused"); });
    card.addEventListener("pointerleave", function () { sec.classList.remove("paused"); });
    card.addEventListener("pointerdown", function (e) { sx = e.clientX; });
    card.addEventListener("pointerup", function (e) { if (sx === null) return; var dx = e.clientX - sx; sx = null; if (Math.abs(dx) > 50) go(i + (dx < 0 ? 1 : -1)); });
    watch(sec, { active: false, onVisible: function (v) { sec.classList.toggle("paused", !v); } }, "0px");
    if (reduced) dots.style.setProperty("--dur", "9999s");
    go(0);
  })();

  /* ==========================================================================
     7. MENU BOOK — scroll-driven page turns
     ========================================================================== */
  (function book() {
    var sec = $("#menu"), stage = $("#bookStage"), bookEl = $("#menuBook"), B = D.book, chs = B.chapters;
    var roman = ["I", "II", "III", "IV", "V", "VI", "VII"];
    var wave = '<svg class="ch-wave" viewBox="0 0 300 10" preserveAspectRatio="none"><path d="M0 6Q75 0 150 5T300 4" stroke="#b5123c" stroke-width="2" fill="none"/></svg>';
    function vm(veg) { return '<span class="vm' + (veg ? " veg" : "") + '" aria-label="' + (veg ? "Vegetarian" : "Non-vegetarian") + '"></span>'; }
    function item(name, note, price, veg) {
      return '<li class="mi">' + vm(veg) + '<div><div class="mi-line"><span class="mi-name">' + esc(name) + "</span><i></i>" + (hasPrice(price) ? '<span class="mi-price">' + inr(price) + "</span>" : "") + '</div></div><span class="mi-note">' + esc(note) + "</span></li>";
    }
    function img(src) { return '<img src="' + esc(src) + '" alt="" loading="lazy" decoding="async">'; }
    function listPage(ch, idx, pageNo) {
      var items = ch.items.map(function (it) { return item(it[0], it[1], it[3], !!it[2]); }).join("");
      var dense = ch.items.length > 6;
      return '<div class="page"><div class="ch-head" style="grid-template-columns:1fr auto"><div><small>Chapter ' + roman[idx] + "</small><h4>" + esc(ch.name) + '</h4></div><span class="seal">' + esc(ch.seal) + "</span></div>" + wave +
        '<p class="ch-tag">' + esc(ch.tagline) + '</p><ul class="menu-items"' + (dense ? ' style="gap:1.4cqw"' : "") + ">" + items + "</ul>" +
        '<p class="legend">' + vm(true) + " Veg " + vm(false) + " Non-veg · Prices at the counter or on call</p><span class=\"page-no\">" + pad2(pageNo) + "</span></div>";
    }
    function photoPage(ch, idx, pageNo) {
      return '<div class="page"><div class="page-photo tall">' + img(ch.img) + '</div><small class="ch-kicker">Chapter ' + roman[idx] + "</small><h4>" + esc(ch.name) + "</h4>" +
        '<p class="intro">' + esc(ch.tagline) + '.</p><span class="page-no">' + pad2(pageNo) + "</span></div>";
    }
    function welcomePage() {
      return '<div class="page welcome"><div class="page-photo">' + img(D.media.photos.restaurant) + '</div><h4>Welcome to <em>Barbequeen</em></h4><p class="intro">' + esc(B.welcome) + '</p><ol class="toc">' +
        chs.map(function (c, k) { return "<li><span>" + esc(c.seal) + "</span><span>" + esc(c.name) + "</span><i></i><b>" + pad2(3 + k * 2) + "</b></li>"; }).join("") + '</ol><span class="page-no">02</span></div>';
    }
    var coverHTML = '<div class="cover-inner">' + Art.logo() + '<h3>Barbe<i>queen</i></h3><p>The menu</p><p class="hint-scroll">Scroll to open ↓</p></div>';
    var leaves = [];
    leaves.push({ front: '<div class="face front cover">' + coverHTML + "</div>", back: '<div class="face back paper">' + welcomePage() + "</div>" });
    chs.forEach(function (c, k) {
      var back = k + 1 < chs.length ? photoPage(chs[k + 1], k + 1, 4 + k * 2) : '<div class="page" style="justify-content:center"><p class="big-quote">Thank you for dining with us.</p><p class="intro">Open daily · ' + esc(D.info.phone) + "</p></div>";
      leaves.push({ front: '<div class="face front paper">' + listPage(c, k, 3 + k * 2) + "</div>", back: '<div class="face back paper">' + back + "</div>" });
    });
    var L = leaves.length, PAGES = L - 1; // spreads 0..PAGES
    bookEl.innerHTML = leaves.map(function (l, i) { return '<div class="leaf" data-i="' + i + '">' + l.front + l.back + "</div>"; }).join("");
    var leafEls = $$(".leaf", bookEl), faceF = leafEls.map(function (l) { return $(".front", l); }), faceB = leafEls.map(function (l) { return $(".back", l); });

    var chipNames = ["Cover"].concat(chs.map(function (c) { return c.name; }));
    $("#bookChips").innerHTML = chipNames.map(function (n, k) { return '<button type="button" data-k="' + k + '">' + esc(n) + "</button>"; }).join("");
    var chipEls = $$("#bookChips button");

    var pw = 420, ph = 580, top = 0, span = 1, p = 0, lastP = -1, lastChip = -1, phone = false;
    function measure() {
      phone = isPhone();
      sec.style.height = (vh * (1 + PAGES * 0.8)) + "px";
      var aw = stage.clientWidth, ah = stage.clientHeight - 36, ratio = 1.38;
      if (phone) { pw = Math.min(aw * 0.94, ah / ratio, 460); }
      else { ph = Math.min(ah, 780); pw = ph / ratio; if (pw * 2 > aw * 0.96) pw = aw * 0.96 / 2; }
      pw = Math.floor(pw); ph = Math.floor(pw * ratio);
      bookEl.style.setProperty("--pw", pw + "px"); bookEl.style.setProperty("--ph", ph + "px");
      bookEl.style.position = "absolute"; bookEl.style.top = Math.round((stage.clientHeight - ph) / 2) + "px";
      top = docTop(sec); span = Math.max(1, sec.offsetHeight - vh); lastP = -1;
    }
    var ease = function (t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; };
    function draw() {
      var shift = phone ? -pw / 2 : -pw / 2 * (1 - clamp(p, 0, 1));
      bookEl.style.left = Math.round((stage.clientWidth - pw * 2) / 2 + shift) + "px";
      var ts = leafEls.map(function (_, i) { var t = clamp((p - i - 0.1) / 0.8, 0, 1); return t <= 0.0005 ? 0 : t >= 0.9995 ? 1 : ease(t); });
      var rightTop = -1, leftTop = -1;
      for (var i = 0; i < L; i++) { if (ts[i] === 0 && rightTop < 0) rightTop = i; if (ts[i] === 1) leftTop = i; }
      for (var j = 0; j < L; j++) {
        var el = leafEls[j], t = ts[j];
        if (t === 0 || t === 1) {
          var show = t === 0 ? j === rightTop : j === leftTop;
          el.classList.toggle("hidden", !show);
          el.style.zIndex = show ? 1 : 0;
          if (t === 0) { el.style.transform = "none"; faceF[j].style.display = ""; faceB[j].style.display = "none"; }
          else { el.style.transform = "translateX(-100%)"; faceF[j].style.display = "none"; faceB[j].style.display = ""; faceB[j].style.transform = "none"; }
          faceF[j].style.setProperty("--shade", 0); faceB[j].style.setProperty("--shade", 0);
        } else {
          var lift = Math.sin(Math.PI * t);
          el.classList.remove("hidden"); el.style.zIndex = 5;
          el.style.transform = "translateZ(" + (lift * 2).toFixed(2) + "px) rotateY(" + (-180 * t).toFixed(2) + "deg) skewY(" + ((t < 0.5 ? -1 : 1) * lift * 1.2).toFixed(2) + "deg)";
          faceF[j].style.display = ""; faceB[j].style.display = ""; faceB[j].style.transform = "";
          faceF[j].style.setProperty("--shade", (lift * 0.28).toFixed(3)); faceB[j].style.setProperty("--shade", (lift * 0.28).toFixed(3));
        }
      }
      var chip = clamp(Math.round(p), 0, PAGES);
      if (chip !== lastChip) { lastChip = chip; chipEls.forEach(function (c, k) { c.setAttribute("aria-current", k === chip); }); var ce = chipEls[chip]; if (ce && ce.parentNode.scrollWidth > ce.parentNode.clientWidth) ce.parentNode.scrollTo({ left: ce.offsetLeft - ce.parentNode.clientWidth / 2 + ce.offsetWidth / 2, behavior: "smooth" }); }
    }
    var task = addTask({ active: false, tick: function () {
      var target = clamp((window.scrollY - top) / span, 0, 1) * PAGES;
      p += (target - p) * (reduced ? 1 : 0.09);
      if (Math.abs(target - p) < 0.0008) p = target;
      if (p === lastP) return; lastP = p; draw();
    } });
    watch(sec, task, "200px 0px");
    function goSpread(k) { k = clamp(k, 0, PAGES); window.scrollTo({ top: top + (k / PAGES) * span + 2, behavior: reduced ? "auto" : "smooth" }); }
    $("#bookChips").addEventListener("click", function (e) { var b = e.target.closest("button"); if (b) goSpread(+b.getAttribute("data-k")); });
    $("#bookPrev").addEventListener("click", function () { goSpread(Math.round(p) - 1); });
    $("#bookNext").addEventListener("click", function () { goSpread(Math.round(p) + 1); });
    measure(); draw(); onResize(function () { measure(); draw(); });
    window.addEventListener("load", function () { measure(); draw(); });
  })();

  /* ==========================================================================
     8. FIRE & STEAM wipe
     ========================================================================== */
  (function fireSteam() {
    fillMediaArt($("#stations"));
    var frame = $("#fsFrame"), handle = $("#fsHandle"), x = 50, touched = false, t0 = performance.now();
    function set(v) { x = clamp(v, 0, 100); frame.style.setProperty("--x", x.toFixed(2) + "%"); handle.setAttribute("aria-valuenow", Math.round(x)); }
    var task = addTask({ active: false, tick: function (now) { if (touched || reduced) return; set(50 + Math.sin((now - t0) / 1600) * 30); } });
    watch(frame, task, "0px");
    var dragging = false;
    function fromEvent(e) { var r = frame.getBoundingClientRect(); set((e.clientX - r.left) / r.width * 100); }
    frame.addEventListener("pointerdown", function (e) {
      if (e.target.closest("a,button:not(.fs-handle)")) return;
      touched = true; dragging = true; fromEvent(e); try { frame.setPointerCapture(e.pointerId); } catch (x) {}
    });
    frame.addEventListener("pointermove", function (e) { if (dragging) fromEvent(e); });
    frame.addEventListener("pointerup", function () { dragging = false; });
    frame.addEventListener("pointercancel", function () { dragging = false; });
    handle.addEventListener("keydown", function (e) { if (e.key === "ArrowLeft" || e.key === "ArrowRight") { e.preventDefault(); touched = true; set(x + (e.key === "ArrowLeft" ? -5 : 5)); } });
    set(50);
  })();

  /* ==========================================================================
     9. EVERY NIGHT HAS A MOOD
     ========================================================================== */
  (function nights() {
    var track = $("#nightsTrack");
    function card(n, dup) {
      return '<div class="night" role="button" tabindex="' + (dup ? -1 : 0) + '"' + (dup ? ' aria-hidden="true"' : "") + ' aria-expanded="false"><div class="night-inner"><div style="position:relative">' + photo("warm", "", {}, n.img) +
        '<span class="day">' + esc(n.day) + '</span></div><div class="night-bar"><h3>' + esc(n.name) + '</h3><span class="go" aria-hidden="true">↗</span></div>' +
        '<div class="night-details"><div><dl><div><dt>When</dt><dd>' + esc(n.day) + "</dd></div><div><dt>Vibe</dt><dd>" + esc(n.cat) + "</dd></div></dl><p style=\"padding:0 22px 22px\">" + esc(n.desc) + "</p></div></div></div></div>";
    }
    track.innerHTML = D.nights.map(function (n) { return card(n, false); }).join("") + D.nights.map(function (n) { return card(n, true); }).join("");
    $$(".night .photo", track).forEach(function (p) { p.style.height = ""; });
    var cards = $$(".night", track);
    function setActive(el) {
      cards.forEach(function (c) { var on = c === el; c.classList.toggle("active", on); c.setAttribute("aria-expanded", on); });
      track.classList.toggle("paused", !!el);
    }
    cards.forEach(function (c) {
      c.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") setActive(c); });
      c.addEventListener("pointerleave", function (e) { if (e.pointerType === "mouse") setActive(null); });
      c.addEventListener("click", function () { setActive(c.classList.contains("active") && !mqHover.matches ? null : c); });
      c.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setActive(c.classList.contains("active") ? null : c); } });
    });
    document.addEventListener("click", function (e) { if (!e.target.closest(".night")) setActive(null); });
  })();

  /* ==========================================================================
     10. BOOKING
     ========================================================================== */
  (function booking() {
    var BK = D.booking, st = { day: null, time: null, zone: null, guests: 2, pre: null }, days = [];
    var slidesHost = $("#bvSlides");
    slidesHost.innerHTML = BK.slides.map(function (s, k) { return '<div class="photo' + (k ? "" : " on") + '"><img src="' + esc(s) + '" alt="" loading="lazy" decoding="async"></div>'; }).join("");
    var slideEls = $$(".photo", slidesHost), si = 0, slideTimer = null;
    function showSlide(k) { si = (k + slideEls.length) % slideEls.length; slideEls.forEach(function (s, j) { s.classList.toggle("on", j === si); }); }
    function autoSlides(on) { clearInterval(slideTimer); if (on && !reduced) slideTimer = setInterval(function () { showSlide(si + 1); }, 5000); }
    watch($("#book"), { active: false, onVisible: autoSlides }, "0px");

    var now = new Date();
    for (var k = 0; k < BK.daysAhead; k++) { var d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + k); days.push(d); }
    function slotsFor(d) {
      var h = hoursFor(d.getDay()); if (!h || h.closed) return [];
      var out = [], start = toMin(h.open), end = toMin(h.close) - D.lastSeating, isToday = d.toDateString() === new Date().toDateString(), nowM = new Date().getHours() * 60 + new Date().getMinutes();
      for (var m = start; m <= end; m += BK.slotMinutes) out.push({ m: m, ok: !isToday || m >= nowM + 30 });
      return out;
    }
    function dayLabel(d, k) { return k === 0 ? "Today" : k === 1 ? "Tomorrow" : d.toLocaleDateString("en-IN", { weekday: "short" }); }
    function renderDays() {
      $("#bkDays").innerHTML = days.map(function (d, k) {
        var ok = slotsFor(d).some(function (s) { return s.ok; });
        return '<button type="button" class="chip" data-k="' + k + '" aria-pressed="' + (st.day === k) + '"' + (ok ? "" : " disabled") + "><small>" + dayLabel(d, k) + "</small>" + d.getDate() + " " + d.toLocaleDateString("en-IN", { month: "short" }) + "</button>";
      }).join("");
    }
    function renderTimes() {
      var sl = st.day == null ? [] : slotsFor(days[st.day]);
      $("#bkTimes").innerHTML = sl.map(function (s) { return '<button type="button" class="chip" data-m="' + s.m + '" aria-pressed="' + (st.time === s.m) + '"' + (s.ok ? "" : " disabled") + ">" + fmtTime(s.m) + "</button>"; }).join("") || '<span class="chip" aria-disabled="true">No times left</span>';
      var sel = $('#bkTimes [aria-pressed="true"]'); if (sel) sel.parentNode.scrollLeft = sel.offsetLeft - sel.parentNode.offsetLeft - 20;
    }
    $("#bkZones").innerHTML = BK.zones.map(function (z) { return '<button type="button" class="zone" data-z="' + z.id + '" aria-pressed="false">' + photo("warm", "", {}, z.img) + "<span>" + esc(z.name) + "<small>" + esc(z.note) + "</small></span></button>"; }).join("");
    function flash(id, text) { var el = $(id); if (el.textContent === text) return; el.textContent = text; el.classList.remove("flash"); void el.offsetWidth; el.classList.add("flash"); }
    function zoneById(id) { for (var i = 0; i < BK.zones.length; i++) if (BK.zones[i].id === id) return BK.zones[i]; return null; }
    function sync() {
      $$("#bkDays .chip").forEach(function (c) { c.setAttribute("aria-pressed", +c.getAttribute("data-k") === st.day); });
      $$("#bkTimes .chip[data-m]").forEach(function (c) { c.setAttribute("aria-pressed", +c.getAttribute("data-m") === st.time); });
      $$("#bkZones .zone").forEach(function (c) { c.setAttribute("aria-pressed", c.getAttribute("data-z") === st.zone); });
      $("#gCount").textContent = st.guests;
      flash("#ltDate", st.day == null ? "—" : days[st.day].toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" }));
      flash("#ltTime", st.time == null ? "—" : fmtTime(st.time));
      flash("#ltGuests", String(st.guests));
      flash("#ltSeat", st.zone ? zoneById(st.zone).name : "—");
      $("#liveTicket").classList.remove("requested"); $("#ltStatus").textContent = "Your table";
      var pre = st.pre, tot = pre && pre.total ? " · " + inr(pre.total) : "", line = pre ? "Pre-order" + tot + " · " + pre.items.join(", ") : "";
      $("#bkPre").hidden = !pre; $("#ltPre").hidden = !pre;
      if (pre) { $("#bkPre").innerHTML = "<b>Pre-order</b>" + tot + " · " + esc(pre.items.join(", ")); $("#ltPre").textContent = line; }
    }
    $("#bkDays").addEventListener("click", function (e) {
      var b = e.target.closest("[data-k]"); if (!b || b.disabled) return; st.day = +b.getAttribute("data-k");
      var sl = slotsFor(days[st.day]).filter(function (s) { return s.ok; });
      if (!sl.some(function (s) { return s.m === st.time; })) { var eve = sl.filter(function (s) { return s.m >= 19 * 60; })[0] || sl[0]; st.time = eve ? eve.m : null; }
      renderTimes(); sync();
    });
    $("#bkTimes").addEventListener("click", function (e) { var b = e.target.closest("[data-m]"); if (!b || b.disabled) return; st.time = +b.getAttribute("data-m"); sync(); });
    $("#bkZones").addEventListener("click", function (e) { var b = e.target.closest("[data-z]"); if (!b) return; pickZone(b.getAttribute("data-z")); });
    function pickZone(id) { st.zone = id; var z = zoneById(id); if (z.slide != null) { showSlide(z.slide); autoSlides(true); } sync(); }
    $("#gMinus").addEventListener("click", function () { st.guests = Math.max(1, st.guests - 1); sync(); });
    $("#gPlus").addEventListener("click", function () { st.guests = Math.min(20, st.guests + 1); sync(); });

    $("#bookingForm").addEventListener("submit", function (e) {
      e.preventDefault();
      var name = $("#bkName"), phone = $("#bkPhone"), err = "", digits = phone.value.replace(/\D/g, "").replace(/^(91|0)(?=\d{10}$)/, "");
      name.setAttribute("aria-invalid", false); phone.setAttribute("aria-invalid", false);
      if (st.day == null || st.time == null) err = "Pick a date and a time.";
      else if (!st.zone) err = "Pick where you'd like to sit.";
      else if (name.value.trim().length < 2) { err = "Tell us your name."; name.setAttribute("aria-invalid", true); name.focus(); }
      else if (!/^[6-9]\d{9}$/.test(digits)) { err = "Enter a 10-digit mobile number."; phone.setAttribute("aria-invalid", true); phone.focus(); }
      $("#bkError").textContent = err;
      if (err) return;
      var when = days[st.day].toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" }) + " at " + fmtTime(st.time);
      var z = zoneById(st.zone).name;
      var msg = "Hi Barbequeen, I'd like to book a table.\nName: " + name.value.trim() + "\nPhone: " + digits + "\nWhen: " + when + "\nGuests: " + st.guests + "\nSeat: " + z + (st.pre ? "\nPre-order" + (st.pre.total ? " (" + inr(st.pre.total) + ")" : "") + ": " + st.pre.items.join(", ") : "");
      var d0 = days[st.day], wa = "https://wa.me/" + D.info.phoneIntl + "?text=" + encodeURIComponent(msg);
      var payload = {
        name: name.value.trim(), phone: digits, guests: st.guests, zone: st.zone,
        date: d0.getFullYear() + "-" + pad2(d0.getMonth() + 1) + "-" + pad2(d0.getDate()),
        time: pad2(Math.floor(st.time / 60)) + ":" + pad2(st.time % 60),
        preorder: st.pre ? st.pre.items : null,
        website: $("#bkWebsite") ? $("#bkWebsite").value : ""
      };
      var submit = $('#bookingForm [type="submit"]'); submit.disabled = true;
      var done = $("#bkDone");
      function finish(html) { $("#liveTicket").classList.add("requested"); $("#ltStatus").textContent = "Requested"; done.hidden = false; done.innerHTML = html; submit.disabled = false; }
      fetch("api/bookings", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) })
        .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { ok: r.ok, status: r.status, j: j }; }); })
        .then(function (res) {
          if (res.ok) return finish("<b>Booking #" + esc(res.j.id) + " received</b> for " + st.guests + " on " + esc(when) + ", " + esc(z) + ". We'll call " + esc(digits) + " to confirm. Questions? <a href=\"" + wa + "\" target=\"_blank\" rel=\"noopener\">WhatsApp us →</a>");
          if (res.status === 400 || res.status === 429) { submit.disabled = false; $("#bkError").textContent = res.j.error || "Please check the form."; return; }
          throw new Error("server");
        })
        .catch(function () {
          // No booking server (e.g. a static preview): fall back to WhatsApp.
          finish("<b>Almost done.</b> We couldn't save your booking online. <a href=\"" + wa + "\" target=\"_blank\" rel=\"noopener\">Send it on WhatsApp →</a> or call <a href=\"tel:+" + D.info.phoneIntl + "\">" + esc(D.info.phone) + "</a>.");
        });
    });

    bookingApi = {
      setPreorder: function (s) { st.pre = s; sync(); },
      setZone: function (id) { pickZone(id); }
    };

    var first = days.findIndex(function (d) { return slotsFor(d).some(function (s) { return s.ok; }); });
    renderDays();
    if (first >= 0) { st.day = first; var sl = slotsFor(days[first]).filter(function (s) { return s.ok; }); var eve = sl.filter(function (s) { return s.m >= 19 * 60; })[0] || sl[0]; st.time = eve ? eve.m : null; }
    renderDays(); renderTimes(); sync();
  })();

  /* ==========================================================================
     3D venue picker
     ========================================================================== */
  (function venue() {
    var modal = $("#venue"), floor = $("#venueFloor"), stageEl = $("#venueStage"), pick = null, opener = null;
    floor.innerHTML = D.booking.zones.map(function (z) { return '<button type="button" class="vzone ' + z.id + '" data-z="' + z.id + '" aria-pressed="false">' + esc(z.name) + "</button>"; }).join("");
    function openM(btn) { opener = btn; modal.hidden = false; document.body.style.overflow = "hidden"; $(".modal-close", modal).focus(); }
    function closeM() { modal.hidden = true; document.body.style.overflow = ""; if (opener) opener.focus(); }
    $$("[data-open-3d]").forEach(function (b) { b.addEventListener("click", function () { openM(b); }); });
    modal.addEventListener("click", function (e) { if (e.target === modal || e.target.closest("[data-close]")) closeM(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !modal.hidden) closeM(); });
    floor.addEventListener("click", function (e) {
      var b = e.target.closest("[data-z]"); if (!b || moved) return; pick = b.getAttribute("data-z");
      $$(".vzone", floor).forEach(function (z) { z.setAttribute("aria-pressed", z === b); });
      var z = D.booking.zones.filter(function (x) { return x.id === pick; })[0];
      $("#venuePick").textContent = "You picked: " + z.name + " · " + z.note; $("#venueGo").disabled = false;
    });
    $("#venueGo").addEventListener("click", function () { if (bookingApi && pick) bookingApi.setZone(pick); closeM(); document.getElementById("book").scrollIntoView({ behavior: reduced ? "auto" : "smooth" }); });
    var rz = -20, sx = null, moved = false;
    stageEl.addEventListener("pointerdown", function (e) { sx = e.clientX; moved = false; });
    window.addEventListener("pointermove", function (e) { if (sx === null) return; var dx = e.clientX - sx; if (Math.abs(dx) > 4) moved = true; floor.style.setProperty("--rz", (rz + dx * 0.4) + "deg"); });
    window.addEventListener("pointerup", function (e) { if (sx === null) return; rz += (e.clientX - sx) * 0.4; sx = null; setTimeout(function () { moved = false; }, 0); });
  })();

  requestAnimationFrame(frame);
})();
