/* Barbequeen staff admin: bookings and menu editing. Talks to /api/admin/*. */
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var STATUSES = [["new", "New"], ["confirmed", "Confirmed"], ["seated", "Seated"], ["cancelled", "Cancelled"], ["no-show", "No-show"]];
  var view = "upcoming", zones = {}, tabs = [];

  function toast(msg, bad) {
    var t = $("#toast"); t.textContent = msg; t.className = "toast on" + (bad ? " bad" : "");
    clearTimeout(toast.t); toast.t = setTimeout(function () { t.className = "toast"; }, 2600);
  }
  function api(method, url, body) {
    var opts = { method: method, headers: {}, credentials: "same-origin" };
    if (body instanceof FormData) opts.body = body;
    else if (body !== undefined) { opts.headers["Content-Type"] = "application/json"; opts.body = JSON.stringify(body); }
    return fetch(url, opts).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (j) {
        if (r.status === 401 && url !== "/api/admin/login") { showLogin(); throw new Error(j.error || "Please sign in."); }
        if (!r.ok) throw new Error(j.error || "Request failed (" + r.status + ")");
        return j;
      });
    });
  }

  /* ---------- auth ---------- */
  function showLogin() { $("#app").hidden = true; $("#login").hidden = false; $("#password").focus(); }
  function showApp() { $("#login").hidden = true; $("#app").hidden = false; loadBookings(); }
  $("#loginForm").addEventListener("submit", function (e) {
    e.preventDefault(); $("#loginError").textContent = "";
    api("POST", "/api/admin/login", { password: $("#password").value })
      .then(function () { $("#password").value = ""; showApp(); })
      .catch(function (err) { $("#loginError").textContent = err.message; });
  });
  $("#logout").addEventListener("click", function () { api("POST", "/api/admin/logout", {}).finally(showLogin); });

  /* ---------- tabs ---------- */
  $$(".tabs [data-tab]").forEach(function (b) {
    b.addEventListener("click", function () {
      $$(".tabs [data-tab]").forEach(function (x) { x.setAttribute("aria-selected", x === b); });
      var t = b.getAttribute("data-tab");
      $("#tab-bookings").hidden = t !== "bookings"; $("#tab-menu").hidden = t !== "menu";
      if (t === "menu") loadDishes(); else loadBookings();
    });
  });

  /* ---------- bookings ---------- */
  function fmtDate(iso) { var p = iso.split("-"); return new Date(+p[0], p[1] - 1, +p[2]).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" }); }
  function fmtTime(hhmm) { var p = hhmm.split(":"), h = +p[0]; return (h % 12 || 12) + ":" + p[1] + " " + (h >= 12 ? "PM" : "AM"); }
  function loadBookings() {
    api("GET", "/api/admin/bookings?view=" + encodeURIComponent(view)).then(function (j) {
      zones = {}; (j.zones || []).forEach(function (z) { zones[z.id] = z.name; });
      var c = j.counts || {};
      $("#summary").textContent = "From today: " + (c["new"] || 0) + " new · " + (c.confirmed || 0) + " confirmed · " + (c.seated || 0) + " seated · " + (c.cancelled || 0) + " cancelled";
      $("#bookingRows").innerHTML = j.bookings.map(function (b) {
        return '<tr class="status-' + esc(b.status) + '" data-id="' + b.id + '">' +
          '<td><span class="when">' + esc(fmtDate(b.date)) + "</span><small>" + esc(fmtTime(b.time)) + " · #" + b.id + "</small></td>" +
          "<td>" + esc(b.name) + '<small><a href="tel:+91' + esc(b.phone) + '">' + esc(b.phone) + '</a> · <a href="https://wa.me/91' + esc(b.phone) + '" target="_blank" rel="noopener">WhatsApp</a></small></td>' +
          "<td>" + b.guests + "</td><td>" + esc(zones[b.zone] || b.zone || "—") + "</td>" +
          '<td class="pre">' + (b.preorder.length ? esc(b.preorder.join(", ")) : "—") + "</td>" +
          '<td><select class="status" data-v="' + esc(b.status) + '" aria-label="Status for booking ' + b.id + '">' + STATUSES.map(function (s) { return '<option value="' + s[0] + '"' + (s[0] === b.status ? " selected" : "") + ">" + s[1] + "</option>"; }).join("") + "</select></td>" +
          '<td><input class="note" value="' + esc(b.staff_note || "") + '" placeholder="Add a note" aria-label="Note for booking ' + b.id + '"></td></tr>';
      }).join("");
      $("#bookingsEmpty").hidden = j.bookings.length > 0;
    }).catch(function (e) { toast(e.message, true); });
  }
  $("#views").addEventListener("click", function (e) {
    var b = e.target.closest("[data-view]"); if (!b) return;
    view = b.getAttribute("data-view"); $$("#views button").forEach(function (x) { x.classList.toggle("on", x === b); }); loadBookings();
  });
  $("#refresh").addEventListener("click", loadBookings);
  $("#bookingRows").addEventListener("change", function (e) {
    var tr = e.target.closest("tr"), id = tr.getAttribute("data-id");
    if (e.target.classList.contains("status")) {
      var v = e.target.value;
      api("PATCH", "/api/admin/bookings/" + id, { status: v }).then(function () { e.target.setAttribute("data-v", v); tr.className = "status-" + v; toast("Booking #" + id + " marked " + v); }).catch(function (er) { toast(er.message, true); });
    } else if (e.target.classList.contains("note")) {
      api("PATCH", "/api/admin/bookings/" + id, { staffNote: e.target.value }).then(function () { toast("Note saved"); }).catch(function (er) { toast(er.message, true); });
    }
  });
  setInterval(function () { if (!$("#app").hidden && !$("#tab-bookings").hidden && document.visibilityState === "visible" && !document.activeElement.matches("input,select")) loadBookings(); }, 60000);

  /* ---------- menu ---------- */
  function src(p) { return p ? (/^\//.test(p) ? p : "/" + p) : ""; }
  function dishCard(d) {
    var catOpts = tabs.map(function (t) { return '<option value="' + esc(t.id) + '"' + (t.id === d.cat ? " selected" : "") + ">" + esc(t.label) + "</option>"; }).join("");
    if (d.cat && !tabs.some(function (t) { return t.id === d.cat; })) catOpts += '<option value="' + esc(d.cat) + '" selected>' + esc(d.cat) + "</option>";
    return '<article class="dish' + (d.hidden ? " is-hidden" : "") + '" data-id="' + esc(d.id) + '">' +
      '<div class="dish-top"><div class="thumb">' + (d.img || d.imgSmall ? '<img src="' + esc(src(d.imgSmall || d.img)) + '" alt="">' : "No photo") +
      '<label>Change<input type="file" accept="image/jpeg,image/png,image/webp" data-f="photo"></label></div>' +
      '<div style="display:grid;gap:8px"><label>Name<input data-f="name" value="' + esc(d.name) + '" maxlength="80"></label>' +
      '<div class="row"><label>Category<select data-f="cat">' + catOpts + "</select></label>" +
      '<label>Price (₹)<input data-f="price" inputmode="numeric" value="' + (d.price != null ? d.price : "") + '" placeholder="Hidden"></label></div></div></div>' +
      '<label>Description<textarea data-f="desc" maxlength="400">' + esc(d.desc) + "</textarea></label>" +
      '<div class="row3"><label>Signature (1–8)<input data-f="signature" inputmode="numeric" value="' + (d.signature != null ? d.signature : "") + '" placeholder="—"></label>' +
      '<label>Order<input data-f="sort" inputmode="numeric" value="' + (d.sort != null ? d.sort : 0) + '"></label><span></span></div>' +
      '<div class="checks"><label><input type="checkbox" data-f="veg"' + (d.veg ? " checked" : "") + "> Vegetarian</label>" +
      '<label><input type="checkbox" data-f="hidden"' + (d.hidden ? " checked" : "") + "> Hide from website</label></div>" +
      '<div class="dish-actions"><button class="btn del" data-act="delete">Delete</button><button class="btn primary" data-act="save" disabled>Save</button></div></article>';
  }
  function loadDishes() {
    api("GET", "/api/admin/dishes").then(function (j) {
      tabs = j.tabs || [];
      $("#dishes").innerHTML = j.dishes.map(dishCard).join("");
    }).catch(function (e) { toast(e.message, true); });
  }
  function collect(card) {
    var g = function (f) { return $('[data-f="' + f + '"]', card); };
    return {
      name: g("name").value, cat: g("cat").value, desc: g("desc").value,
      price: g("price").value.trim() === "" ? null : Number(g("price").value),
      signature: g("signature").value.trim() === "" ? null : Number(g("signature").value),
      sort: Number(g("sort").value) || 0, veg: g("veg").checked, hidden: g("hidden").checked
    };
  }
  $("#dishes").addEventListener("input", function (e) {
    var card = e.target.closest(".dish"); if (!card || e.target.type === "file") return;
    card.classList.add("dirty"); $('[data-act="save"]', card).disabled = false;
  });
  $("#dishes").addEventListener("change", function (e) {
    var card = e.target.closest(".dish");
    if (e.target.type === "checkbox") { card.classList.add("dirty"); $('[data-act="save"]', card).disabled = false; }
    if (e.target.getAttribute("data-f") !== "photo" || !e.target.files[0]) return;
    var fd = new FormData(); fd.append("photo", e.target.files[0]);
    toast("Uploading photo…");
    api("POST", "/api/admin/upload", fd)
      .then(function (j) { return api("PUT", "/api/admin/dishes/" + encodeURIComponent(card.getAttribute("data-id")), { img: j.path, imgSmall: j.path }); })
      .then(function (j) { card.outerHTML = dishCard(j.dish); toast("Photo updated"); })
      .catch(function (er) { toast(er.message, true); });
  });
  $("#dishes").addEventListener("click", function (e) {
    var b = e.target.closest("[data-act]"); if (!b) return;
    var card = b.closest(".dish"), id = card.getAttribute("data-id");
    if (b.getAttribute("data-act") === "save") {
      b.disabled = true;
      api("PUT", "/api/admin/dishes/" + encodeURIComponent(id), collect(card))
        .then(function (j) { card.outerHTML = dishCard(j.dish); toast("Saved " + j.dish.name); })
        .catch(function (er) { b.disabled = false; toast(er.message, true); });
    } else if (b.getAttribute("data-act") === "delete") {
      if (!confirm("Delete " + $('[data-f="name"]', card).value + "? This can't be undone.")) return;
      api("DELETE", "/api/admin/dishes/" + encodeURIComponent(id)).then(function () { card.remove(); toast("Deleted"); }).catch(function (er) { toast(er.message, true); });
    }
  });
  $("#addDish").addEventListener("click", function () {
    var name = prompt("Dish name"); if (!name) return;
    api("POST", "/api/admin/dishes", { name: name, cat: (tabs[0] && tabs[0].id) || "grill", desc: "" })
      .then(function (j) { $("#dishes").insertAdjacentHTML("afterbegin", dishCard(j.dish)); toast("Added " + j.dish.name + ". Add a photo and price, then Save."); })
      .catch(function (er) { toast(er.message, true); });
  });

  /* ---------- start ---------- */
  api("GET", "/api/admin/me").then(showApp).catch(showLogin);
})();
