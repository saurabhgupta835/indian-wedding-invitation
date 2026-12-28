/* Interactive Indian Wedding Invitation — behaviour
   All content comes from config.js (window.WEDDING_CONFIG). */
(function () {
  "use strict";
  const cfg = window.WEDDING_CONFIG || {};
  const $ = (s, el) => (el || document).querySelector(s);
  const $$ = (s, el) => Array.from((el || document).querySelectorAll(s));
  const esc = (t) =>
    String(t ?? "").replace(/[&<>"']/g, (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  /* ── Bind config text ─────────────────────────────── */
  $$("[data-bind]").forEach((el) => {
    const key = el.getAttribute("data-bind");
    if (cfg[key]) el.textContent = cfg[key];
  });
  document.title = `${cfg.bride || "Bride"} & ${cfg.groom || "Groom"} — Wedding Invitation`;

  const wedding = new Date(cfg.weddingDateTime);
  if (!isNaN(wedding)) {
    $("#scratchDay").textContent = wedding
      .toLocaleDateString("en-IN", { weekday: "long", timeZone: "Asia/Kolkata" })
      .toUpperCase();
    $("#scratchDate").textContent = wedding
      .toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata" })
      .toUpperCase();
  }
  $("#mapsBtn").href = cfg.mapsUrl ||
    ("https://www.google.com/maps/search/?api=1&query=" +
    encodeURIComponent(cfg.mapsQuery || cfg.venueAddress || cfg.city || ""));

  /* Guest personalisation: ?to=Sharma+Family */
  const guest = new URLSearchParams(location.search).get("to");
  if (guest) {
    const g = $("#guestGreeting");
    g.textContent = `✦ Specially for ${guest} ✦`;
    g.hidden = false;
    const nameInput = $("#rsvpName");
    if (nameInput && !nameInput.value) nameInput.value = guest;
  }

  /* ── Gallery ──────────────────────────────────────── */
  const initials = `${(cfg.bride || "A")[0]} ♥ ${(cfg.groom || "R")[0]}`;
  const gallery = $("#gallery");
  (cfg.memories || []).forEach((m, i) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "memory-card";
    btn.setAttribute("aria-label", `View memory: ${m.caption || i + 1}`);
    btn.innerHTML = `
      <div class="memory-art tone-${esc(m.tone || "rose")}">
        ${m.image ? `<img src="${esc(m.image)}" alt="${esc(m.caption || "Wedding memory")}" loading="lazy" />`
                  : `<span class="memory-initials">${esc(initials)}</span>`}
      </div>
      <div class="memory-caption">${esc(m.caption || "")}</div>`;
    btn.addEventListener("click", () => openLightbox(m));
    gallery.appendChild(btn);
  });

  const lightbox = $("#lightbox");
  function openLightbox(m) {
    $("#lightboxArt").innerHTML = `
      <div class="memory-art tone-${esc(m.tone || "rose")}">
        ${m.image ? `<img src="${esc(m.image)}" alt="${esc(m.caption || "Wedding memory")}" />`
                  : `<span class="memory-initials">${esc(initials)}</span>`}
      </div>`;
    $("#lightboxCaption").textContent = m.caption || "";
    lightbox.hidden = false;
  }
  $("#lightboxClose").addEventListener("click", () => (lightbox.hidden = true));
  lightbox.addEventListener("click", (e) => { if (e.target === lightbox) lightbox.hidden = true; });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") lightbox.hidden = true; });

  /* ── Events ───────────────────────────────────────── */
  const icons = { mehendi: "✿", haldi: "☀", sangeet: "♪", wedding: "❦" };
  const eventsEl = $("#events");
  (cfg.events || []).forEach((ev) => {
    const card = document.createElement("article");
    card.className = "event-card";
    card.innerHTML = `
      <div class="event-icon" aria-hidden="true">${icons[ev.icon] || "❦"}</div>
      <h4>${esc(ev.name)}</h4>
      <p class="event-date">${esc(ev.dateLabel)}</p>
      <div class="event-meta">
        <span><b>Time:</b> ${esc(ev.time)}</span>
        <span><b>Venue:</b> ${esc(ev.venue)}</span>
        ${ev.dressCode ? `<span><b>Dress code:</b> ${esc(ev.dressCode)}</span>` : ""}
        ${ev.note ? `<span>${esc(ev.note)}</span>` : ""}
      </div>
      ${ev.dressColors ? `<div class="event-swatches" aria-hidden="true">${ev.dressColors.map((c) => `<i style="background:${esc(c)}"></i>`).join("")}</div>` : ""}
      <button class="btn btn-ghost" type="button">Add to calendar</button>`;
    card.querySelector("button").addEventListener("click", () =>
      downloadICS(`${ev.name} — ${cfg.bride} & ${cfg.groom}`, ev.start, ev.end,
        `${ev.venue}, ${cfg.city || ""}`, ev.note || ""));
    eventsEl.appendChild(card);
  });

  /* ── Calendar (.ics) ──────────────────────────────── */
  function icsDate(iso) {
    return new Date(iso).toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
  }
  function downloadICS(title, start, end, location, description) {
    const ics = [
      "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Wedding Invitation//EN",
      "BEGIN:VEVENT",
      `UID:${Date.now()}@wedding-invitation`,
      `DTSTAMP:${icsDate(new Date().toISOString())}`,
      `DTSTART:${icsDate(start)}`,
      `DTEND:${icsDate(end || start)}`,
      `SUMMARY:${title}`,
      `LOCATION:${location}`,
      `DESCRIPTION:${description}`,
      "END:VEVENT", "END:VCALENDAR",
    ].join("\r\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
    a.download = title.replace(/[^\w]+/g, "-") + ".ics";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }
  $("#addCalendarBtn").addEventListener("click", () =>
    downloadICS(`Wedding — ${cfg.bride} & ${cfg.groom}`, cfg.weddingDateTime,
      new Date(wedding.getTime() + 5 * 3600e3).toISOString(),
      `${cfg.venueName || ""}, ${cfg.city || ""}`, cfg.hashtag || ""));

  /* ── Countdown ────────────────────────────────────── */
  const pad = (n) => String(Math.max(0, n)).padStart(2, "0");
  function tick() {
    let diff = wedding - new Date();
    if (isNaN(diff)) return;
    if (diff < 0) diff = 0;
    setCount("#cdDays", Math.floor(diff / 86400e3));
    setCount("#cdHours", pad(Math.floor(diff / 3600e3) % 24));
    setCount("#cdMins", pad(Math.floor(diff / 60e3) % 60));
    setCount("#cdSecs", pad(Math.floor(diff / 1e3) % 60));
  }
  function setCount(sel, val) {
    const el = $(sel);
    if (el.textContent !== String(val)) {
      el.textContent = val;
      el.classList.remove("flip"); void el.offsetWidth; el.classList.add("flip");
    }
  }
  tick();
  setInterval(tick, 1000);

  /* ── Cover: slide to unfold ───────────────────────── */
  const cover = $("#cover");
  const invite = $("#invite");
  const track = $("#slideTrack");
  const knob = $("#slideKnob");
  const fill = $("#slideFill");
  document.body.classList.add("locked");
  let opened = false;

  function openInvitation() {
    if (opened) return;
    opened = true;
    cover.classList.add("open");
    invite.setAttribute("aria-hidden", "false");
    document.body.classList.remove("locked");
    $("#musicBtn").hidden = false;
    const mb=$("#muteBtn"); if(mb) mb.hidden=false;
    $("#themeBtn").hidden = false;
    $("#bottomNav").hidden = false;
    startPetals();
    burstPetals(36);
    window.__musicAfterVoice = true; /* music starts only after voice finishes: no overlap */
    if (window.__playVoiceInvite) window.__playVoiceInvite();
    else startMusic();
    initScratch();
    revealObserver();
    setTimeout(() => cover.remove(), 1600);
  }
  $("#openBtn").addEventListener("click", openInvitation);
  /* Preview/demo link: ?open=1 skips the cover */
  if (new URLSearchParams(location.search).get("open") === "1") {
    setTimeout(openInvitation, 350);
  }
  knob.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " " || e.key === "ArrowRight") {
      e.preventDefault(); openInvitation();
    }
  });

  let dragging = false;
  function setKnob(clientX) {
    const rect = track.getBoundingClientRect();
    const max = rect.width - knob.offsetWidth - 8;
    const x = Math.min(max, Math.max(0, clientX - rect.left - knob.offsetWidth / 2));
    knob.style.left = 4 + x + "px";
    fill.style.width = 58 + x + "px";
    if (x >= max * 0.86) openInvitation();
    return x / max;
  }
  function resetKnob() {
    knob.style.transition = fill.style.transition = "all .35s ease";
    knob.style.left = "4px"; fill.style.width = "58px";
    setTimeout(() => (knob.style.transition = fill.style.transition = ""), 380);
  }
  knob.addEventListener("pointerdown", (e) => {
    dragging = true; knob.setPointerCapture(e.pointerId); e.preventDefault();
  });
  knob.addEventListener("pointermove", (e) => { if (dragging) setKnob(e.clientX); });
  knob.addEventListener("pointerup", () => { dragging = false; if (!opened) resetKnob(); });
  knob.addEventListener("pointercancel", () => { dragging = false; if (!opened) resetKnob(); });

  /* ── Reveal on scroll ─────────────────────────────── */
  function revealObserver() {
    const els = $$(".reveal");
    const showVisible = () =>
      els.forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.top < innerHeight * 0.92 && r.bottom > 0) el.classList.add("in");
      });
    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver(
        (entries) => entries.forEach((en) => {
          if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
        }),
        { threshold: 0.08 }
      );
      els.forEach((el) => io.observe(el));
    }
    /* Fallback so content is never stuck invisible */
    showVisible();
    addEventListener("scroll", showVisible, { passive: true });
    addEventListener("resize", showVisible);
    setTimeout(showVisible, 600);
  }

  /* ── Scratch card ─────────────────────────────────── */
  let scratchReady = false;
  function initScratch() {
    if (scratchReady) return;
    scratchReady = true;
    const canvas = $("#scratchCanvas");
    const wrap = canvas.parentElement;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = wrap.clientWidth, h = wrap.clientHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    const ctx = canvas.getContext("2d");
    ctx.scale(dpr, dpr);

    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, "#e9c46a"); grad.addColorStop(0.5, "#c9973f"); grad.addColorStop(1, "#e9c46a");
    ctx.fillStyle = grad; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "rgba(92,14,20,.85)";
    ctx.font = "600 15px Jost, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("✦  SCRATCH HERE  ✦", w / 2, h / 2 - 4);
    ctx.font = "300 13px Jost, sans-serif";
    ctx.fillText("to reveal our date", w / 2, h / 2 + 20);

    let scratching = false, cleared = false, moves = 0;
    function scratch(e) {
      const r = canvas.getBoundingClientRect();
      const x = e.clientX - r.left, y = e.clientY - r.top;
      ctx.globalCompositeOperation = "destination-out";
      ctx.beginPath(); ctx.arc(x, y, 30, 0, Math.PI * 2); ctx.fill();
      if (++moves % 14 === 0 && !cleared) checkCleared();
    }
    function checkCleared() {
      const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
      let transparent = 0, total = 0;
      for (let i = 3; i < data.length; i += 40) { total++; if (data[i] === 0) transparent++; }
      if (transparent / total > 0.42) clearScratch();
    }
    function clearScratch() {
      if (cleared) return;
      cleared = true;
      canvas.classList.add("cleared");
      burstPetals(70);
    }
    canvas.addEventListener("pointerdown", (e) => { scratching = true; canvas.setPointerCapture(e.pointerId); scratch(e); });
    canvas.addEventListener("pointermove", (e) => { if (scratching) scratch(e); });
    canvas.addEventListener("pointerup", () => (scratching = false));
    canvas.addEventListener("pointercancel", () => (scratching = false));
    $("#revealDateBtn").addEventListener("click", clearScratch);
  }

  /* ── Falling petals ───────────────────────────────── */
  const petalCanvas = $("#petals");
  const pctx = petalCanvas.getContext("2d");
  let petals = [], petalRAF = null;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  function sizePetals() {
    petalCanvas.width = innerWidth; petalCanvas.height = innerHeight;
  }
  addEventListener("resize", sizePetals); sizePetals();
  function makePetal(burst) {
    return {
      x: Math.random() * innerWidth,
      y: burst ? innerHeight * 0.45 + Math.random() * 80 : -20 - Math.random() * innerHeight * 0.4,
      r: 5 + Math.random() * 7,
      vy: 0.55 + Math.random() * 1.15,
      vx: (Math.random() - 0.5) * (burst ? 3.2 : 0.8),
      rot: Math.random() * Math.PI,
      vr: (Math.random() - 0.5) * 0.045,
      hue: ["#c1273f", "#e9c46a", "#e88ca0", "#d96a7e"][Math.floor(Math.random() * 4)],
      alpha: 0.55 + Math.random() * 0.4,
    };
  }
  function drawPetals() {
    pctx.clearRect(0, 0, petalCanvas.width, petalCanvas.height);
    petals = petals.filter((p) => p.y < innerHeight + 30);
    for (const p of petals) {
      p.x += p.vx + Math.sin(p.rot * 3) * 0.45;
      p.y += p.vy; p.rot += p.vr;
      pctx.save();
      pctx.translate(p.x, p.y); pctx.rotate(p.rot);
      pctx.globalAlpha = p.alpha; pctx.fillStyle = p.hue;
      pctx.beginPath();
      pctx.ellipse(0, 0, p.r, p.r * 0.55, 0, 0, Math.PI * 2);
      pctx.fill(); pctx.restore();
    }
    if (petals.length) petalRAF = requestAnimationFrame(drawPetals);
    else { petalRAF = null; pctx.clearRect(0, 0, petalCanvas.width, petalCanvas.height); }
  }
  function startPetals() {
    if (reduced) return;
    for (let i = 0; i < 34; i++) petals.push(makePetal(false));
    if (!petalRAF) drawPetals();
  }
  function burstPetals(n) { window.__burstPetals = burstPetals;
    if (reduced) return;
    for (let i = 0; i < n; i++) petals.push(makePetal(true));
    if (!petalRAF) drawPetals();
  }

  /* ── Music: gentle synthesized tanpura-like loop ──── */
  const musicBtn = $("#musicBtn");
  let audioCtx = null, musicTimer = null, musicOn = false;
  function pluck(freq, when, gainVal) {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = "triangle"; osc.frequency.value = freq;
    gain.gain.setValueAtTime(0, when);
    gain.gain.linearRampToValueAtTime(gainVal, when + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, when + 2.6);
    osc.connect(gain).connect(audioCtx.destination);
    osc.start(when); osc.stop(when + 2.8);
  }
  function musicLoop() {
    if (window.__muted) return;
    // Shehnai-like melody + drone + soft tabla, all synthesized, no copyrighted audio.
    const fast = window.__musicMood === "fast";
    const step = fast ? 0.42 : 0.62;
    const melody = fast ? [392,440,494,587,494,440,392,330] : [330,392,440,392,330,294,330,392];
    melody.forEach((f,i)=>{
      const t=audioCtx.currentTime+i*step;
      const osc=audioCtx.createOscillator(), g=audioCtx.createGain(), flt=audioCtx.createBiquadFilter();
      osc.type="sawtooth"; osc.frequency.value=f;
      flt.type="lowpass"; flt.frequency.value=1400;
      g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(0.028,t+0.06);
      g.gain.exponentialRampToValueAtTime(0.0001,t+step*0.95);
      osc.connect(flt).connect(g).connect(audioCtx.destination);
      osc.start(t); osc.stop(t+step);
      if(i%2===0) pluck(98,t,0.05);            // drone Sa
      if(i%4===2) pluck(147,t,0.035);          // Pa
      // tabla-ish tap
      const tb=audioCtx.createOscillator(), tg=audioCtx.createGain();
      tb.type="sine"; tb.frequency.setValueAtTime(i%2?320:210,t);
      tb.frequency.exponentialRampToValueAtTime(90,t+0.12);
      tg.gain.setValueAtTime(0.06,t); tg.gain.exponentialRampToValueAtTime(0.0001,t+0.14);
      tb.connect(tg).connect(audioCtx.destination); tb.start(t); tb.stop(t+0.15);
    });
  }
  async function setMusic(on) {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    await audioCtx.resume();
    musicOn = on;
    musicBtn.classList.toggle("playing", musicOn);
    musicBtn.setAttribute("aria-pressed", String(musicOn));
    clearInterval(musicTimer);
    if (musicOn) { musicLoop(); musicTimer = setInterval(musicLoop, window.__musicMood==="fast"?3400:5000); }
  }
  function startMusic() { setMusic(true).catch(() => {}); }
  musicBtn.addEventListener("click", () => setMusic(!musicOn));
  window.__setMusic = (on) => setMusic(on).catch(() => {});
  window.__musicIsOn = () => musicOn;

  /* ── RSVP ─────────────────────────────────────────── */
  $("#rsvpForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const name = $("#rsvpName").value.trim();
    const guests = $("#rsvpGuests").value;
    const attending = $('input[name="attending"]:checked').value;
    const fns = [...document.querySelectorAll('input[name="fn"]:checked')].map((x) => x.value).join(", ");
    const msg =
      `Namaste! ${name} — ${attending} for ${cfg.bride} & ${cfg.groom}'s wedding` + (fns ? ` (Functions: ${fns})` : "") + " " +
      `(${cfg.weddingDateLabel}, ${cfg.city}). Guests: ${guests}. ${cfg.hashtag || ""}`;
    const note = $("#rsvpNote");
    if (cfg.whatsappNumber) {
      window.open(`https://wa.me/${cfg.whatsappNumber}?text=${encodeURIComponent(msg)}`, "_blank", "noopener");
      note.textContent = "Opening WhatsApp with your RSVP…";
    } else {
      try {
        await navigator.clipboard.writeText(msg);
        note.textContent = "RSVP copied — paste it to the family on WhatsApp. (Set whatsappNumber in config.js for one-tap sending.)";
      } catch {
        note.textContent = msg;
      }
    }
    burstPetals(50);
  });

  /* ── Love story timeline ──────────────────────────── */
  const timeline = $("#timeline");
  (cfg.story || []).forEach((st) => {
    const item = document.createElement("article");
    item.className = "timeline-item";
    item.innerHTML = `<p class="timeline-year">${esc(st.year)}</p><h4>${esc(st.title)}</h4><p>${esc(st.text)}</p>`;
    timeline.appendChild(item);
  });

  /* ── Wishes wall (seed + guest wishes in this browser) ── */
  const wishList = $("#wishList");
  const WISH_KEY = "wedding-wishes";
  function storedWishes() {
    try { return JSON.parse(localStorage.getItem(WISH_KEY) || "[]"); } catch { return []; }
  }
  function renderWishes() {
    const all = [...storedWishes(), ...(cfg.wishes || [])];
    wishList.innerHTML = all.map((w) =>
      `<article class="wish-card"><p>${esc(w.message)}</p><b>— ${esc(w.name)}</b></article>`).join("");
  }
  renderWishes();
  $("#wishForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const name = $("#wishName").value.trim();
    const message = $("#wishMessage").value.trim();
    if (!name || !message) return;
    const mine = storedWishes();
    mine.unshift({ name, message });
    try { localStorage.setItem(WISH_KEY, JSON.stringify(mine.slice(0, 30))); } catch {}
    renderWishes();
    e.target.reset();
    $("#wishNote").textContent = "Thank you! Your wishes are on the wall ✦";
    burstPetals(50);
  });

  /* ── Digital shagun ───────────────────────────────── */
  const upiEl = $("#upiId") || document.createElement("p");
  if (cfg.upiId) {
    upiEl.textContent = cfg.upiId;
    ($("#copyUpiBtn")||document.createElement("button")).addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(cfg.upiId);
        $("#upiNote").textContent = "UPI ID copied — thank you for your blessings 🙏";
      } catch {
        $("#upiNote").textContent = cfg.upiId;
      }
      burstPetals(30);
    });
  } else {
    upiEl.hidden = true;
    $("#copyUpiBtn").hidden = true;
  }

  /* ── Share ────────────────────────────────────────── */
  $("#shareBtn").addEventListener("click", async () => {
    const shareData = {
      title: document.title,
      text: `${cfg.bride} & ${cfg.groom} are getting married — ${cfg.weddingDateLabel}, ${cfg.city}. You're invited! ${cfg.hashtag || ""}`,
      url: location.href.split("?")[0],
    };
    if (navigator.share) { try { await navigator.share(shareData); } catch {} }
    else {
      try { await navigator.clipboard.writeText(shareData.url); $("#shareBtn").textContent = "Link copied ✓"; }
      catch { $("#shareBtn").textContent = shareData.url; }
    }
  });

  /* ── Night theme ──────────────────────────────────── */
  const themeBtn = $("#themeBtn");
  if (localStorage.getItem("wedding-theme") === "night") document.body.classList.add("night");
  themeBtn.addEventListener("click", () => {
    const night = document.body.classList.toggle("night");
    themeBtn.setAttribute("aria-pressed", String(night));
    themeBtn.querySelector("span").textContent = night ? "☀" : "☾";
    try { localStorage.setItem("wedding-theme", night ? "night" : "day"); } catch {}
  });

  /* ── Bottom nav active section ────────────────────── */
  const navLinks = $$("#bottomNav a");
  function navSpy() {
    let current = "home";
    navLinks.forEach((a) => {
      const sec = document.getElementById(a.dataset.nav);
      if (sec && sec.getBoundingClientRect().top <= innerHeight * 0.45) current = a.dataset.nav;
    });
    navLinks.forEach((a) => a.classList.toggle("active", a.dataset.nav === current));
  }
  addEventListener("scroll", navSpy, { passive: true });
  navSpy();
})();

/* ═══ V4: scroll progress, Hindi toggle, team vote, dhol ═══ */
(function () {
  const bar = document.getElementById("scrollProgress");
  addEventListener("scroll", () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    if (bar) bar.style.width = (max > 0 ? (scrollY / max) * 100 : 0) + "%";
  }, { passive: true });

  const langBtn = document.getElementById("langBtn");
  let hindi = localStorage.getItem("wedding-lang") === "hi";
  function applyLang() {
    document.querySelectorAll("[data-en]").forEach((el) => {
      el.textContent = hindi ? el.dataset.hi : el.dataset.en;
    });
    if (langBtn) langBtn.textContent = hindi ? "EN" : "हिं";
  }
  if (langBtn) {
    const showLang = () => { langBtn.hidden = false; };
    document.getElementById("openBtn")?.addEventListener("click", showLang);
    if (new URLSearchParams(location.search).get("open") === "1") setTimeout(showLang, 500);
    langBtn.addEventListener("click", () => {
      hindi = !hindi;
      localStorage.setItem("wedding-lang", hindi ? "hi" : "en");
      applyLang();
    });
    applyLang();
  }

  const votes = JSON.parse(localStorage.getItem("wedding-team") || '{"bride":128,"groom":121,"mine":""}');
  const bc = document.getElementById("teamBrideCount"), gc = document.getElementById("teamGroomCount");
  const bb = document.getElementById("teamBride"), gb = document.getElementById("teamGroom");
  const note = document.getElementById("teamNote");
  function renderVotes() {
    if (bc) bc.textContent = votes.bride + " votes";
    if (gc) gc.textContent = votes.groom + " votes";
    bb?.classList.toggle("picked", votes.mine === "bride");
    gb?.classList.toggle("picked", votes.mine === "groom");
  }
  function vote(side) {
    if (votes.mine === side) return;
    if (votes.mine) votes[votes.mine]--;
    votes[side]++; votes.mine = side;
    localStorage.setItem("wedding-team", JSON.stringify(votes));
    renderVotes();
    if (note) note.textContent = side === "bride" ? "Team Muskan it is! 👰✨" : "Team Sachin it is! 🤵✨";
    if (window.__burstPetals) window.__burstPetals(40);
  }
  bb?.addEventListener("click", () => vote("bride"));
  gb?.addEventListener("click", () => vote("groom"));
  renderVotes();

  let beats = 0;
  const dhol = document.getElementById("dholBtn"), dc = document.getElementById("dholCount");
  dhol?.addEventListener("click", () => {
    beats++; if (dc) dc.textContent = beats;
    dhol.classList.add("beat");
    setTimeout(() => dhol.classList.remove("beat"), 110);
    try {
      const ctx = vote._ctx || (vote._ctx = new (window.AudioContext || window.webkitAudioContext)());
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.frequency.setValueAtTime(150, ctx.currentTime);
      o.frequency.exponentialRampToValueAtTime(55, ctx.currentTime + 0.18);
      g.gain.setValueAtTime(0.5, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.22);
      o.connect(g).connect(ctx.destination); o.start(); o.stop(ctx.currentTime + 0.24);
    } catch (e) { /* silent */ }
    if (beats % 25 === 0 && typeof burstPetals === "function") burstPetals();
  });
})();

/* ═══ V5: mehndi draw, haldi rub, baraat band, copy invite ═══ */
(function () {
  const mc = document.getElementById("mehndiCanvas");
  if (mc) {
    const ctx = mc.getContext("2d");
    ctx.strokeStyle = "#5a2d12"; ctx.lineWidth = 4; ctx.lineCap = "round"; ctx.lineJoin = "round";
    let drawing = false, last = null;
    const pos = (e) => { const r = mc.getBoundingClientRect();
      return { x: (e.clientX - r.left) * (mc.width / r.width), y: (e.clientY - r.top) * (mc.height / r.height) }; };
    mc.addEventListener("pointerdown", (e) => { drawing = true; last = pos(e); mc.setPointerCapture(e.pointerId); });
    mc.addEventListener("pointermove", (e) => { if (!drawing) return; const p = pos(e);
      ctx.beginPath(); ctx.moveTo(last.x, last.y); ctx.lineTo(p.x, p.y); ctx.stroke(); last = p; });
    ["pointerup", "pointercancel"].forEach((t) => mc.addEventListener(t, () => { drawing = false; }));
    document.getElementById("mehndiClear")?.addEventListener("click", () => ctx.clearRect(0, 0, mc.width, mc.height));
  }
  const hc = document.getElementById("haldiCanvas");
  if (hc) {
    const ctx = hc.getContext("2d");
    const grad = ctx.createLinearGradient(0, 0, hc.width, hc.height);
    grad.addColorStop(0, "#f6b81f"); grad.addColorStop(1, "#e07b1f");
    ctx.fillStyle = grad; ctx.fillRect(0, 0, hc.width, hc.height);
    ctx.fillStyle = "rgba(92,14,20,.85)"; ctx.font = "bold 20px Georgia"; ctx.textAlign = "center";
    ctx.fillText("💛 Rub the haldi 💛", hc.width / 2, hc.height / 2 + 7);
    ctx.globalCompositeOperation = "destination-out";
    let rubbing = false;
    const rub = (e) => { const r = hc.getBoundingClientRect();
      const x = (e.clientX - r.left) * (hc.width / r.width), y = (e.clientY - r.top) * (hc.height / r.height);
      ctx.beginPath(); ctx.arc(x, y, 26, 0, Math.PI * 2); ctx.fill(); };
    hc.addEventListener("pointerdown", (e) => { rubbing = true; hc.setPointerCapture(e.pointerId); rub(e); });
    hc.addEventListener("pointermove", (e) => { if (rubbing) rub(e); });
    ["pointerup", "pointercancel"].forEach((t) => hc.addEventListener(t, () => { rubbing = false; }));
  }
  document.getElementById("bandBtn")?.addEventListener("click", () => { if (window.__stopVoice) window.__stopVoice();
    if (window.__burstPetals) window.__burstPetals(60);
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const notes = [392, 440, 494, 587, 659, 587, 494, 440, 392, 440, 587, 784];
      notes.forEach((f, i) => {
        const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + i * 0.22;
        o.type = "sawtooth"; o.frequency.value = f;
        const flt = ctx.createBiquadFilter(); flt.type = "lowpass"; flt.frequency.value = 1800;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(0.12, t + 0.05);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.24);
        o.connect(flt).connect(g).connect(ctx.destination); o.start(t); o.stop(t + 0.26);
        const d = ctx.createOscillator(), dg = ctx.createGain();
        d.frequency.setValueAtTime(140, t); d.frequency.exponentialRampToValueAtTime(55, t + 0.15);
        dg.gain.setValueAtTime(0.35, t); dg.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
        d.connect(dg).connect(ctx.destination); d.start(t); d.stop(t + 0.2);
      });
    } catch (e) { /* silent */ }
  });
  document.getElementById("copyInviteBtn")?.addEventListener("click", async () => {
    const guest = new URLSearchParams(location.search).get("to");
    const link = "https://sachinwedsmuskan.duckdns.org/" + (guest ? "?to=" + encodeURIComponent(guest) : "");
    const msg = "🙏 ॥ श्री गणेशाय नमः ॥ 🙏\n\nWith the blessings of our elders, we joyfully invite you to the wedding of *Muskan & Sachin* 💍\n\n🌼 Shubh Haldi — Wed, 12 May 2027\n💒 Shubh Vivah — Thu, 13 May 2027\n🌸 Milan evam Vidai & Bahu Bhoj — Fri, 14 May 2027\n📍 Sachin's House, Baghua, Uttar Pradesh\n\nOpen your personal invitation 👇\n" + link + "\n\n#SachinWedsMuskan";
    const note = document.getElementById("copyInviteNote");
    try { await navigator.clipboard.writeText(msg); if (note) note.textContent = "Invite message copied — paste it on WhatsApp! 💌"; }
    catch (e) { if (note) note.textContent = msg; }
  });
})();

/* ═══ V6: diya blessings, save-date card, all-functions calendar ═══ */
(function () {
  const grid = document.getElementById("diyaGrid"), dc = document.getElementById("diyaCount");
  if (grid) {
    let lit = JSON.parse(localStorage.getItem("wedding-diyas") || "[]");
    for (let i = 0; i < 24; i++) {
      const b = document.createElement("button");
      b.type = "button"; b.textContent = "🪔"; b.setAttribute("aria-label", "Light diya " + (i + 1));
      if (lit.includes(i)) b.classList.add("lit");
      b.addEventListener("click", () => {
        b.classList.toggle("lit");
        lit = [...grid.querySelectorAll(".lit")].map((x) => [...grid.children].indexOf(x));
        localStorage.setItem("wedding-diyas", JSON.stringify(lit));
        if (dc) dc.textContent = lit.length;
        if (lit.length === 24 && window.__burstPetals) window.__burstPetals(80);
      });
      grid.appendChild(b);
    }
    if (dc) dc.textContent = lit.length;
  }
  document.getElementById("downloadCardBtn")?.addEventListener("click", () => {
    const c = document.createElement("canvas"); c.width = 1080; c.height = 1350;
    const x = c.getContext("2d");
    const g = x.createLinearGradient(0, 0, 0, 1350);
    g.addColorStop(0, "#5c0e14"); g.addColorStop(.55, "#9d1b2e"); g.addColorStop(1, "#7a1020");
    x.fillStyle = g; x.fillRect(0, 0, 1080, 1350);
    x.strokeStyle = "#e9c46a"; x.lineWidth = 6; x.strokeRect(48, 48, 984, 1254);
    x.lineWidth = 2; x.strokeRect(72, 72, 936, 1206);
    x.textAlign = "center"; x.fillStyle = "#f2c230";
    for (let i = 0; i < 12; i++) { x.beginPath(); x.arc(130 + i * 75, 130, 22, 0, 7); x.fill(); }
    x.fillStyle = "#ffe9b0"; x.font = "44px Georgia";
    x.fillText("॥ श्री गणेशाय नमः ॥", 540, 260);
    x.font = "40px Georgia"; x.fillText("SAVE THE DATE", 540, 380);
    x.fillStyle = "#fff8ec"; x.font = "italic bold 130px Georgia";
    x.fillText("Muskan", 540, 560);
    x.fillStyle = "#f2c230"; x.font = "italic 70px Georgia"; x.fillText("&", 540, 660);
    x.fillStyle = "#fff8ec"; x.font = "italic bold 130px Georgia";
    x.fillText("Sachin", 540, 810);
    x.fillStyle = "#ffe9b0"; x.font = "52px Georgia";
    x.fillText("Thursday, 13 May 2027", 540, 950);
    x.font = "42px Georgia"; x.fillText("Sachin's House · Baghua, Uttar Pradesh", 540, 1030);
    x.font = "38px Georgia"; x.fillStyle = "#f2c230";
    x.fillText("sachinwedsmuskan.duckdns.org", 540, 1160);
    x.font = "40px Georgia"; x.fillText("#SachinWedsMuskan", 540, 1230);
    const a = document.createElement("a");
    a.download = "Muskan-Sachin-Save-The-Date.png"; a.href = c.toDataURL("image/png"); a.click();
  });
  document.getElementById("allCalendarBtn")?.addEventListener("click", () => {
    const ev = [
      ["Shubh Haldi - Muskan & Sachin", "20270512T100000", "20270512T130000"],
      ["Shubh Vivah - Muskan & Sachin", "20270513T190000", "20270513T235900"],
      ["Milan evam Vidai - Muskan & Sachin", "20270514T090000", "20270514T120000"],
      ["Bahu Bhoj - Muskan & Sachin", "20270514T190000", "20270514T220000"]];
    let ics = "BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//SachinWedsMuskan//EN\r\n";
    ev.forEach(([t, s, e], i) => {
      ics += "BEGIN:VEVENT\r\nUID:swm-" + i + "@sachinwedsmuskan\r\nDTSTAMP:20261228T000000Z\r\nDTSTART;TZID=Asia/Kolkata:" + s +
        "\r\nDTEND;TZID=Asia/Kolkata:" + e + "\r\nSUMMARY:" + t +
        "\r\nLOCATION:Sachin's House\\, Baghua\\, Uttar Pradesh 272125\r\nDESCRIPTION:https://sachinwedsmuskan.duckdns.org/\r\nEND:VEVENT\r\n";
    });
    ics += "END:VCALENDAR";
    const a = document.createElement("a");
    a.download = "Muskan-Sachin-Wedding-Functions.ics";
    a.href = URL.createObjectURL(new Blob([ics], { type: "text/calendar" })); a.click();
  });
})();

/* ═══ V7: guest link generator, outfit spinner, fireworks on open ═══ */
(function () {
  document.getElementById("guestLinkBtn")?.addEventListener("click", async () => {
    const name = document.getElementById("guestNameInput")?.value.trim();
    const note = document.getElementById("guestLinkNote");
    if (!name) { if (note) note.textContent = "Type the guest / family name first."; return; }
    const link = "https://sachinwedsmuskan.duckdns.org/?to=" + encodeURIComponent(name).replace(/%20/g, "+");
    try { await navigator.clipboard.writeText(link); if (note) note.textContent = "Copied! Send it to " + name + " 💌"; }
    catch (e) { if (note) note.textContent = link; }
  });
  const outfits = [
    ["🟡 Haldi Yellow", "perfect for Shubh Haldi"], ["🔴 Bridal Red", "classic shaadi glow"],
    ["🟢 Mehndi Green", "fresh and festive"], ["🟣 Royal Purple", "made for Bahu Bhoj evening"],
    ["🔵 Midnight Blue", "baraat-night ready"], ["🩷 Rani Pink", "full desi diva energy"],
    ["🟠 Marigold Orange", "genda phool vibes"], ["⚪ Ivory & Gold", "quiet luxury, elder-approved"]];
  document.getElementById("outfitBtn")?.addEventListener("click", () => {
    const el = document.getElementById("outfitResult"); if (!el) return;
    let i = 0;
    const spin = setInterval(() => {
      const o = outfits[Math.floor(Math.random() * outfits.length)];
      el.textContent = o[0];
      if (++i > 12) { clearInterval(spin); el.textContent = o[0] + " — " + o[1] + " ✨";
        if (window.__burstPetals) window.__burstPetals(30); }
    }, 90);
  });
  // fireworks when invitation opens
  const openBtn = document.getElementById("openBtn");
  openBtn?.addEventListener("click", () => {
    setTimeout(() => { if (window.__burstPetals) { window.__burstPetals(70); setTimeout(() => window.__burstPetals(70), 450); } }, 650);
  });
})();

/* ═══ Voice invitation (recorded Hindi MP3, auto-plays on open) ═══ */
(function () {
  const btn = document.getElementById("voiceInviteBtn");
  let audio = null, speaking = false, playedOnce = false, resumeMusic = false;
  function label() { if (btn) btn.textContent = speaking ? "⏹️ रोकें · Stop voice" : "🔊 हिंदी निमंत्रण सुनें · Listen to voice invitation"; }
  let voiceLoading=null;
  function loadVoice(){
    if(window.__VOICE_MP3) return Promise.resolve();
    if(!voiceLoading) voiceLoading=new Promise((res,rej)=>{
      const sc=document.createElement("script");
      sc.src="voice.js?v=20261228z22"; sc.onload=res; sc.onerror=rej;
      document.head.appendChild(sc);
    });
    return voiceLoading;
  }
  /* Warm the voice file when the phone is idle, so first paint stays fast */
  if("requestIdleCallback" in window) requestIdleCallback(()=>loadVoice().catch(()=>{}),{timeout:4000});
  else setTimeout(()=>loadVoice().catch(()=>{}),2500);
  function voiceSrc(){ const l=localStorage.getItem("wedding-voice-lang")||"hi";
    return l==="en"?(window.__VOICE_EN||window.__VOICE_MP3):window.__VOICE_MP3; }
  function ensureAudio() {
    const src=voiceSrc();
    if (audio && audio.dataset.src!==src){ audio.pause(); audio=null; speaking=false; }
    if (!audio && src) {
      audio = new Audio(src); audio.dataset.src=src;
      audio.preload = "auto";
      audio.addEventListener("playing", () => { speaking = true; playedOnce = true; label(); });
      audio.addEventListener("ended", () => { speaking = false; label(); if ((resumeMusic || window.__musicAfterVoice) && window.__setMusic) window.__setMusic(true); resumeMusic = false; window.__musicAfterVoice = false; });
    }
    return audio;
  }
  async function play() {
    try{ await loadVoice(); }catch(e){ return; }
    const a = ensureAudio();
    if (!a || speaking) return;
    a.currentTime = 0;
    /* No overlap: pause background music while the voice speaks */
    resumeMusic = !!(window.__musicIsOn && window.__musicIsOn());
    if (resumeMusic && window.__setMusic) window.__setMusic(false);
    const p = a.play();
    if (p && p.catch) p.catch(() => { speaking = false; playedOnce = false; label(); });
    speaking = true; label();
  }
  function stop() { if (audio) { audio.pause(); audio.currentTime = 0; } speaking = false; label(); if ((resumeMusic || window.__musicAfterVoice) && window.__setMusic) window.__setMusic(true); resumeMusic = false; window.__musicAfterVoice = false; }
  window.__stopVoice = stop;
  let sequenced=false;
  window.__playVoiceInvite = function () {
    if (playedOnce || sequenced || window.__muted) return;
    sequenced=true;
    if (window.__sfx) { window.__sfx.shankh(); window.__sfx.bells(); window.__sfx.whoosh(); }
    const guest=new URLSearchParams(location.search).get("to");
    const startVoice=()=>setTimeout(()=>{ if(!playedOnce) play(); }, guest?400:1500);
    if (guest && "speechSynthesis" in window) {
      try{ const u=new SpeechSynthesisUtterance(guest+" parivaar ka swagat hai!");
        u.lang="hi-IN"; u.rate=0.95; let done=false;
        u.onend=u.onerror=()=>{ if(!done){done=true; startVoice();} };
        setTimeout(()=>{ if(!done){done=true; startVoice();} },3500);
        setTimeout(()=>speechSynthesis.speak(u),1500);
      }catch(e){ startVoice(); }
    } else startVoice();
  };
  if (btn) btn.addEventListener("click", () => { if(window.__muted) return; speaking ? stop() : (playedOnce = true, play()); });
  document.querySelectorAll(".vlang").forEach((b)=>{
    if(b.dataset.vlang===(localStorage.getItem("wedding-voice-lang")||"hi")){
      document.querySelectorAll(".vlang").forEach(x=>x.classList.remove("active")); b.classList.add("active"); }
    b.addEventListener("click",()=>{
      localStorage.setItem("wedding-voice-lang",b.dataset.vlang);
      document.querySelectorAll(".vlang").forEach(x=>x.classList.toggle("active",x===b));
      if(window.__muted) return;
      stop(); playedOnce=true; play();
    });
  });
  /* Try auto-play as soon as the link opens; if the browser blocks sound
     before a tap, it starts the moment the guest slides/taps to open. */
  setTimeout(() => { if (!playedOnce) play(); }, 800);
  /* Guaranteed start: first touch/click anywhere on the cover page */
  const coverEl = document.getElementById("cover");
  if (coverEl) {
    const kick = () => { if (!playedOnce) play(); };
    coverEl.addEventListener("pointerdown", kick);
    coverEl.addEventListener("touchstart", kick, { passive: true });
    coverEl.addEventListener("click", kick);
  }
})();

/* ═══ Always latest version, no manual cache clearing ═══ */
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("sw.js").then((reg) => reg.update()).catch(() => {});
    let reloaded = false;
    navigator.serviceWorker.addEventListener("controllerchange", () => {
      if (reloaded) return; reloaded = true;
      /* New version took control: refresh once automatically */
      if (sessionStorage.getItem("sw-reloaded") !== location.pathname + document.lastModified) {
        sessionStorage.setItem("sw-reloaded", location.pathname + document.lastModified);
        location.reload();
      }
    });
  });
}

/* ═══ Sound effects engine (all synthesized, copyright-free) ═══ */
(function () {
  window.__muted = localStorage.getItem("wedding-muted") === "1";
  let ctx = null;
  function ac() {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === "suspended") ctx.resume().catch(()=>{});
    return ctx;
  }
  function tone(freq, dur, gainVal, type, when, slideTo) {
    if (window.__muted) return;
    const c = ac(), t = c.currentTime + (when || 0);
    const o = c.createOscillator(), g = c.createGain();
    o.type = type || "sine"; o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(gainVal, t + 0.04);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(c.destination); o.start(t); o.stop(t + dur + 0.05);
  }
  function noise(dur, gainVal, freq, when) {
    if (window.__muted) return;
    const c = ac(), t = c.currentTime + (when || 0);
    const len = Math.max(1, c.sampleRate * dur);
    const buf = c.createBuffer(1, len, c.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = c.createBufferSource(); src.buffer = buf;
    const f = c.createBiquadFilter(); f.type = "bandpass"; f.frequency.value = freq || 1200;
    const g = c.createGain(); g.gain.setValueAtTime(gainVal, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f).connect(g).connect(c.destination); src.start(t);
  }
  window.__sfx = {
    shankh() { tone(174, 1.6, 0.10, "sawtooth", 0, 233); tone(349, 1.6, 0.05, "triangle", 0, 466); },
    bells() { [1568, 2093, 2637, 2093].forEach((f, i) => tone(f, 0.9, 0.045, "sine", i * 0.22)); },
    whoosh() { noise(0.9, 0.10, 700, 0.1); },
    ting() { tone(2637, 0.7, 0.05, "sine", 0); tone(3520, 0.5, 0.03, "sine", 0.05); },
    pop() { noise(0.18, 0.14, 900, 0); tone(520, 0.18, 0.05, "sine", 0, 880); },
    chime() { [784, 988, 1175, 1568].forEach((f, i) => tone(f, 0.8, 0.05, "sine", i * 0.13)); },
    tap() { tone(300, 0.10, 0.035, "sine", 0, 140); },
    scratch() { noise(0.12, 0.045, 2600, 0); }
  };
  /* Master mute */
  const muteBtn = document.getElementById("muteBtn");
  function paintMute() {
    if (!muteBtn) return;
    muteBtn.querySelector("span").textContent = window.__muted ? "🔇" : "🔊";
    muteBtn.setAttribute("aria-pressed", String(window.__muted));
  }
  paintMute();
  if (muteBtn) muteBtn.addEventListener("click", () => {
    window.__muted = !window.__muted;
    localStorage.setItem("wedding-muted", window.__muted ? "1" : "0");
    paintMute();
    if (window.__muted) {
      if (window.__stopVoice) { window.__musicAfterVoice = false; window.__stopVoice(); }
      if (window.__setMusic) window.__setMusic(false);
      if ("speechSynthesis" in window) speechSynthesis.cancel();
    }
  });
  /* Interactive sounds */
  let lastScratch = 0;
  const sc = document.getElementById("scratchCanvas");
  if (sc) ["pointermove","touchmove"].forEach(ev => sc.addEventListener(ev, () => {
    const now = Date.now(); if (now - lastScratch > 140) { lastScratch = now; window.__sfx.scratch(); }
  }, { passive: true }));
  const grid = document.getElementById("diyaGrid");
  if (grid) grid.addEventListener("click", () => { window.__sfx.ting(); });
  const form = document.getElementById("rsvpForm");
  if (form) form.addEventListener("submit", () => { window.__sfx.chime(); window.__sfx.pop(); });
  document.addEventListener("click", (e) => {
    if (e.target.closest(".btn, .vlang")) window.__sfx.tap();
  });
  /* Section mood: livelier music at celebrations */
  const ev = document.getElementById("events");
  if (ev && "IntersectionObserver" in window) {
    new IntersectionObserver((en) => {
      window.__musicMood = en[0].isIntersecting ? "fast" : "calm";
    }, { threshold: 0.15 }).observe(ev);
  }
})();

/* ═══ Share Hub: status, story, posters, captions, badges ═══ */
(function () {
  const SITE = "https://sachinwedsmuskan.duckdns.org/";
  const guest = new URLSearchParams(location.search).get("to");
  const myLink = guest ? SITE + "?to=" + encodeURIComponent(guest).replace(/%20/g, "+") : SITE;
  const note = (t) => { const n = document.getElementById("shareNote"); if (n) n.textContent = t; };
  function daysLeft() {
    const d = Math.ceil((new Date("2027-05-13T19:00:00+05:30") - Date.now()) / 86400000);
    return Math.max(0, d);
  }
  function makeCanvas(w, h) { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; }
  function poster(opts) {
    const { title, sub, lines, bg, accent } = opts;
    const c = makeCanvas(1080, 1920), x = c.getContext("2d");
    const g = x.createLinearGradient(0, 0, 0, 1920);
    g.addColorStop(0, bg || "#5c0e14"); g.addColorStop(1, "#2b060a");
    x.fillStyle = g; x.fillRect(0, 0, 1080, 1920);
    x.strokeStyle = accent || "#d4af37"; x.lineWidth = 6;
    x.strokeRect(48, 48, 984, 1824);
    x.textAlign = "center"; x.fillStyle = "#f3d27a";
    x.font = "64px Georgia, serif"; x.fillText("॥ श्री गणेशाय नमः ॥", 540, 210);
    x.font = "110px Georgia, serif"; x.fillStyle = "#fff8ec";
    wrap(x, title, 540, 430, 900, 125);
    x.font = "58px Georgia, serif"; x.fillStyle = "#f3d27a";
    x.fillText(sub || "", 540, 760);
    x.font = "52px Georgia, serif"; x.fillStyle = "#fff8ec";
    (lines || []).forEach((l, i) => x.fillText(l, 540, 920 + i * 86));
    x.font = "46px Georgia, serif"; x.fillStyle = "#f3d27a";
    x.fillText("#SachinWedsMuskan", 540, 1620);
    x.font = "40px Georgia, serif"; x.fillStyle = "#fff8ec";
    x.fillText("sachinwedsmuskan.duckdns.org", 540, 1720);
    return c;
  }
  function wrap(x, text, cx, y, maxW, lh) {
    const words = text.split(" "); let line = "", yy = y;
    words.forEach((w) => {
      if (x.measureText(line + w).width > maxW && line) { x.fillText(line.trim(), cx, yy); yy += lh; line = ""; }
      line += w + " ";
    });
    x.fillText(line.trim(), cx, yy);
  }
  function download(canvas, name) {
    canvas.toBlob((b) => {
      const a = document.createElement("a");
      a.href = URL.createObjectURL(b); a.download = name; a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      note("Downloaded! Now put it on your Status / Story.");
    }, "image/png");
  }
  async function shareCanvas(canvas, name, text) {
    return new Promise((res) => canvas.toBlob(async (b) => {
      const file = new File([b], name, { type: "image/png" });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        try { await navigator.share({ files: [file], text: text || "", title: "Muskan & Sachin Wedding" }); note("Choose WhatsApp → My Status."); res(true); return; }
        catch (e) { if (e && e.name === "AbortError") { res(false); return; } }
      }
      download(canvas, name); res(false);
    }, "image/png"));
  }
  const mainPoster = () => poster({
    title: "Muskan & Sachin", sub: "Shubh Vivah",
    lines: ["Thursday, 13 May 2027", "Sachin's House, Baghua", "Uttar Pradesh", "", daysLeft() + " days to go!"]
  });
  const on = (id, fn) => { const el = document.getElementById(id); if (el) el.addEventListener("click", fn); };

  on("waStatusBtn", () => shareCanvas(mainPoster(), "muskan-sachin-status.png",
    "Muskan & Sachin · 13 May 2027 · Baghua\n" + myLink + "\n#SachinWedsMuskan"));
  on("waShareBtn", () => {
    const msg = "🙏 सादर निमंत्रण 🙏\nMuskan & Sachin ke Shubh Vivah mein aap sabhi aamantrit hain.\n📅 12–14 May 2027 · Baghua, UP\n👉 " + myLink + "\n#SachinWedsMuskan";
    window.open("https://wa.me/?text=" + encodeURIComponent(msg), "_blank");
  });
  on("storyBtn", () => shareCanvas(mainPoster(), "muskan-sachin-story.png", "#SachinWedsMuskan " + myLink));
  on("countPosterBtn", () => download(poster({
    title: daysLeft() + " Days To Go!", sub: "Muskan ♥ Sachin",
    lines: ["Shubh Vivah", "Thursday, 13 May 2027", "Baghua, Uttar Pradesh"]
  }), "countdown-poster.png"));
  document.querySelectorAll(".fn-poster").forEach((b) => b.addEventListener("click", () => {
    const [name, date, color] = b.dataset.fn.split("|");
    download(poster({ title: name, sub: "Muskan & Sachin", bg: color,
      lines: [date, "Sachin's House, Baghua", "Uttar Pradesh"] }), name.replace(/\s+/g, "-").toLowerCase() + "-poster.png");
  }));
  on("dpFrameBtn", () => {
    const c = makeCanvas(1080, 1080), x = c.getContext("2d");
    x.clearRect(0, 0, 1080, 1080);
    x.beginPath(); x.arc(540, 540, 500, 0, Math.PI * 2);
    x.lineWidth = 90; x.strokeStyle = "#7a1f1f"; x.stroke();
    x.beginPath(); x.arc(540, 540, 448, 0, Math.PI * 2);
    x.lineWidth = 8; x.strokeStyle = "#d4af37"; x.stroke();
    x.textAlign = "center"; x.fillStyle = "#ffe9b0";
    x.font = "bold 64px Georgia, serif";
    x.fillText("Muskan ♥ Sachin", 540, 1010);
    x.font = "44px Georgia, serif"; x.fillText("13 · 05 · 2027", 540, 120);
    download(c, "dp-frame.png");
    note("DP frame downloaded — put your photo behind it in any photo editor.");
  });
  on("badgeBtn", () => download(poster({
    title: "I Am Coming!", sub: "Muskan ♥ Sachin",
    lines: ["13 May 2027", "Baghua, Uttar Pradesh", "", "See you at the shaadi!"]
  }), "i-am-coming-badge.png"));
  on("qrPosterBtn", () => {
    const c = poster({ title: "Scan & Open", sub: "Wedding Invitation",
      lines: ["Muskan & Sachin", "13 May 2027 · Baghua"] });
    const img = new Image(); img.crossOrigin = "anonymous";
    img.onload = () => { c.getContext("2d").drawImage(img, 340, 1080, 400, 400); download(c, "qr-poster.png"); };
    img.onerror = () => download(c, "qr-poster.png");
    img.src = "https://api.qrserver.com/v1/create-qr-code/?size=400x400&margin=8&color=5c0e14&bgcolor=fff8ec&data=" + encodeURIComponent(SITE);
  });
  on("teamCardBtn", () => {
    let m = 128, s = 121;
    try { const t = JSON.parse(localStorage.getItem("wedding-team") || "{}"); if (t.m) m = t.m; if (t.s) s = t.s; } catch (e) {}
    download(poster({ title: "Team Muskan vs Team Sachin", sub: m + " ♥ " + s,
      lines: ["Who will win?", "Vote on the invitation!", "13 May 2027 · Baghua"] }), "team-result.png");
  });
  on("wishCardBtn", () => download(poster({
    title: "Best Wishes!", sub: "Muskan ♥ Sachin",
    lines: ["May your life together", "be full of love,", "laughter and blessings.", "", "13 May 2027 · Baghua"]
  }), "wishes-card.png"));
  on("vcardBtn", () => {
    const v = "BEGIN:VCARD\nVERSION:3.0\nFN:Sachin Gupta (Wedding)\nTEL;TYPE=CELL:+918354886311\nADR:;;Sachin's House, Baghua;Uttar Pradesh;;272125;India\nURL:" + SITE + "\nEND:VCARD";
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([v], { type: "text/vcard" }));
    a.download = "sachin-wedding-contact.vcf"; a.click();
    note("Contact card downloaded.");
  });
  async function copyText(t, msg) {
    try { await navigator.clipboard.writeText(t); note(msg); }
    catch (e) { note(t); }
  }
  on("captionHiBtn", () => copyText("🙏 मुस्कान ♥ सचिन 🙏\nशुभ विवाह 13 मई 2027, बघुआ (UP)\nनिमंत्रण देखें 👉 " + myLink + "\n#SachinWedsMuskan #Shaadi", "Hindi caption copied!"));
  on("captionEnBtn", () => copyText("Muskan ♥ Sachin\n13 May 2027 · Baghua, UP\nOpen the invitation 👉 " + myLink + "\n#SachinWedsMuskan #IndianWedding", "English caption copied!"));
  on("groupMsgBtn", () => copyText("🙏 Namaskar parivaar 🙏\nBado ke aashirwad se Muskan aur Sachin ka Shubh Vivah 13 May 2027 ko Baghua mein hai. Haldi 12 May, Vidai aur Bahu Bhoj 14 May.\nDigital nimantran yahan dekhen, voice bhi sun sakte hain 👉 " + myLink + "\nKripya padharkar aashirwad dein. 🙏", "Family group message copied!"));
  on("copyLinkBtn", () => copyText(myLink, "Link copied!"));
  const enc = encodeURIComponent;
  const tg = document.getElementById("tgShare"), fb = document.getElementById("fbShare"), xx = document.getElementById("xShare");
  if (tg) tg.href = "https://t.me/share/url?url=" + enc(myLink) + "&text=" + enc("Muskan & Sachin Wedding Invitation · 13 May 2027 · Baghua");
  if (fb) fb.href = "https://www.facebook.com/sharer/sharer.php?u=" + enc(myLink);
  if (xx) xx.href = "https://twitter.com/intent/tweet?text=" + enc("Muskan ♥ Sachin · 13 May 2027 · Baghua #SachinWedsMuskan") + "&url=" + enc(myLink);
  /* Guest photos: preview + share from guest's own phone */
  const gpBtn = document.getElementById("guestPhotosBtn"), gpIn = document.getElementById("guestPhotos"), gpGrid = document.getElementById("guestPhotoGrid");
  if (gpBtn && gpIn) {
    gpBtn.addEventListener("click", () => gpIn.click());
    gpIn.addEventListener("change", () => {
      [...gpIn.files].slice(0, 12).forEach((f) => {
        const img = document.createElement("img");
        img.src = URL.createObjectURL(f); img.alt = "Guest shaadi photo";
        img.title = "Tap to share";
        img.addEventListener("click", async () => {
          if (navigator.canShare && navigator.canShare({ files: [f] })) {
            try { await navigator.share({ files: [f], text: "#SachinWedsMuskan" }); } catch (e) {}
          }
        });
        gpGrid.appendChild(img);
      });
      note("Photos added! Tap any photo to share it.");
    });
  }
})();

/* ═══ Digital shagun: open GPay/UPI app with amount ═══ */
(function () {
  const payBtn = document.getElementById("payUpiBtn");
  if (!payBtn) return;
  const cfg = window.WEDDING_CONFIG || {};
  const amtInput = document.getElementById("shagunAmount");
  document.querySelectorAll(".amt").forEach((b) => b.addEventListener("click", () => {
    document.querySelectorAll(".amt").forEach((x) => x.classList.toggle("active", x === b));
    if (amtInput) amtInput.value = b.dataset.amt;
  }));
  if (amtInput) amtInput.addEventListener("input", () =>
    document.querySelectorAll(".amt").forEach((x) => x.classList.toggle("active", x.dataset.amt === amtInput.value)));
  payBtn.addEventListener("click", () => {
    const pa = cfg.upiId || "guptasaurabh98765-2@oksbi";
    const amt = amtInput && amtInput.value ? parseFloat(amtInput.value) : 0;
    let url = "upi://pay?pa=" + encodeURIComponent(pa) +
      "&pn=" + encodeURIComponent(cfg.upiName || "Sachin & Muskan") +
      "&tn=" + encodeURIComponent("Shagun for Muskan & Sachin Wedding") + "&cu=INR";
    if (amt > 0) url += "&am=" + amt.toFixed(2);
    const note = document.getElementById("upiNote");
    if (note) note.textContent = "Opening your UPI app… enter amount and pay 🙏";
    window.location.href = url;
    setTimeout(() => {
      if (note && !document.hidden) note.textContent = "App didn't open? Please try again, or open GPay and scan the QR poster from Share section.";
    }, 2500);
  });
})();

/* Share karein: native share sheet */
(function(){
  const b=document.getElementById("shareHubBtn"); if(!b) return;
  b.addEventListener("click", async ()=>{
    const guest=new URLSearchParams(location.search).get("to");
    const url="https://sachinwedsmuskan.duckdns.org/"+(guest?"?to="+encodeURIComponent(guest).replace(/%20/g,"+"):"");
    const data={title:"Muskan & Sachin Wedding Invitation",text:"Muskan ♥ Sachin · 13 May 2027 · Baghua\n#SachinWedsMuskan",url};
    if(navigator.share){ try{ await navigator.share(data); }catch(e){} }
    else { try{ await navigator.clipboard.writeText(url); const n=document.getElementById("shareNote"); if(n)n.textContent="Link copied!"; }catch(e){} }
  });
})();

/* ═══ Royal UI: loader, hero background, gold dust, parallax ═══ */
(function(){
  const loader=document.getElementById("royalLoader");
  if(loader) setTimeout(()=>{loader.classList.add("gone"); setTimeout(()=>loader.remove(),800);},1100);
  const hero=document.querySelector(".hero");
  if(hero && window.__ROYAL_BG){
    hero.style.backgroundImage="url("+(window.__ROYAL_BG_BLUR||window.__ROYAL_BG)+")";
    let ticking=false;
    window.addEventListener("scroll",()=>{
      if(ticking) return; ticking=true;
      requestAnimationFrame(()=>{
        const y=window.scrollY;
        if(y<window.innerHeight) hero.style.backgroundPosition="center calc(18% + "+(y*0.25)+"px)";
        ticking=false;
      });
    },{passive:true});
  }
  if(!window.matchMedia("(prefers-reduced-motion: reduce)").matches){
    setInterval(()=>{
      if(document.hidden) return;
      const d=document.createElement("span"); d.className="gold-dust";
      d.style.left=(Math.random()*100)+"vw";
      const s=3+Math.random()*5; d.style.width=s+"px"; d.style.height=s+"px";
      d.style.animationDuration=(5+Math.random()*5)+"s";
      document.body.appendChild(d);
      setTimeout(()=>d.remove(),10500);
    },1300);
  }
})();

/* ═══ Animation upgrades ═══ */
(function(){
  const reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  /* Name letters one by one */
  document.querySelectorAll(".hero-names span").forEach((sp,si)=>{
    const text=sp.textContent; sp.textContent="";
    [...text].forEach((ch,i)=>{
      const s=document.createElement("span"); s.className="ltr"; s.textContent=ch;
      s.style.animationDelay=(si*0.55+i*0.09+0.3)+"s"; sp.appendChild(s);
    });
  });
  /* Doors + fireworks on open */
  const openBtn=document.getElementById("openBtn");
  function fireworks(){
    if(reduced) return;
    for(let b=0;b<3;b++) setTimeout(()=>{
      const x=20+Math.random()*60, y=18+Math.random()*30;
      for(let i=0;i<26;i++){
        const s=document.createElement("span"); s.className="sparkle"; s.textContent="✦";
        s.style.left=x+"vw"; s.style.top=y+"vh"; s.style.color=["#ffe9b0","#d4af37","#ff9db0","#9fe8c9"][i%4];
        const a=(i/26)*Math.PI*2, d=70+Math.random()*90;
        s.style.setProperty("--dx",Math.cos(a)*d+"px"); s.style.setProperty("--dy",Math.sin(a)*d+"px");
        document.body.appendChild(s); setTimeout(()=>s.remove(),900);
      }
    },b*420);
  }
  if(openBtn) openBtn.addEventListener("click",()=>{document.body.classList.add("opened"); document.querySelector(".ganesh")?.classList.add("bell-shake"); setTimeout(fireworks,500);});
  /* 3D tilt cards */
  if(!reduced) document.querySelectorAll(".family-card,.event-card").forEach(card=>{
    card.addEventListener("pointermove",e=>{
      const r=card.getBoundingClientRect();
      const rx=((e.clientY-r.top)/r.height-.5)*-8, ry=((e.clientX-r.left)/r.width-.5)*10;
      card.style.transform=`perspective(800px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-3px)`;
    });
    card.addEventListener("pointerleave",()=>card.style.transform="");
  });
  /* Reveal variations */
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("visible");io.unobserve(e.target);}}),{threshold:.12});
  document.querySelectorAll(".reveal").forEach(el=>io.observe(el));
  /* Countdown flip on change */
  document.querySelectorAll("#countdown [class*=num],#countdown strong,#countdown b").forEach(el=>{
    new MutationObserver(()=>{el.classList.remove("flip-anim");void el.offsetWidth;el.classList.add("flip-anim");})
      .observe(el,{childList:true,characterData:true,subtree:true});
  });
  /* Timeline draw + garland sway by scroll */
  let lastY=scrollY;
  addEventListener("scroll",()=>{
    const tl=document.querySelector(".timeline");
    if(tl){const r=tl.getBoundingClientRect();const p=Math.min(1,Math.max(0,(innerHeight-r.top)/(r.height+innerHeight*.4)));tl.style.setProperty("--tl",p);}
    const v=Math.max(-7,Math.min(7,(scrollY-lastY)*.35)); lastY=scrollY;
    document.documentElement.style.setProperty("--sway",v+"deg");
  },{passive:true});
  /* Tap sparkle + touch trail */
  let lastTrail=0;
  document.addEventListener("pointerdown",e=>{
    if(reduced) return;
    for(let i=0;i<10;i++){
      const s=document.createElement("span"); s.className="sparkle"; s.textContent="✦";
      s.style.left=e.clientX+"px"; s.style.top=e.clientY+"px"; s.style.color="#d4af37";
      const a=Math.random()*Math.PI*2,d=34+Math.random()*54;
      s.style.setProperty("--dx",Math.cos(a)*d+"px"); s.style.setProperty("--dy",Math.sin(a)*d+"px");
      document.body.appendChild(s); setTimeout(()=>s.remove(),900);
    }
  },{passive:true});
  document.addEventListener("pointermove",e=>{
    if(reduced||e.pointerType==="mouse"&&e.buttons===0) {
      if(e.pointerType!=="touch") return;
    }
    const now=Date.now(); if(now-lastTrail<70) return; lastTrail=now;
    const d=document.createElement("span"); d.className="trail-dot";
    d.style.left=e.clientX+"px"; d.style.top=e.clientY+"px";
    document.body.appendChild(d); setTimeout(()=>d.remove(),820);
  },{passive:true});
  /* Scratch sparkle trail */
  const sc=document.getElementById("scratchCanvas");
  if(sc) sc.addEventListener("pointermove",e=>{
    if(reduced||Math.random()>.5) return;
    const s=document.createElement("span"); s.className="sparkle"; s.textContent="✧";
    s.style.left=e.clientX+"px"; s.style.top=e.clientY+"px"; s.style.color="#ffe9b0";
    s.style.setProperty("--dx",(Math.random()*40-20)+"px"); s.style.setProperty("--dy",(-30-Math.random()*30)+"px");
    document.body.appendChild(s); setTimeout(()=>s.remove(),900);
  },{passive:true});
  /* Diya wave */
  document.addEventListener("click",e=>{
    const diya=e.target.closest(".diya"); if(!diya) return;
    const row=diya.parentElement; if(!row) return;
    [...row.querySelectorAll(".diya")].forEach((d,i)=>setTimeout(()=>{d.classList.add("lit");},i*130));
  });
  /* Peacock floats */
  ["left:10px","right:10px"].forEach((pos,i)=>{
    const p=document.createElement("div"); p.className="peacock-float"; p.textContent="🦚";
    p.setAttribute("style",pos); p.style.animationDelay=(i*1.4)+"s"; p.setAttribute("aria-hidden","true");
    document.body.appendChild(p);
  });
  /* Music bars */
  const bars=document.createElement("div"); bars.className="music-bars"; bars.innerHTML="<i></i><i></i><i></i><i></i>";
  document.body.appendChild(bars);
  setInterval(()=>{bars.classList.toggle("on",!!(window.__musicIsOn&&window.__musicIsOn()));},900);
  /* Thank-you confetti rain */
  const thanks=document.querySelector("#thankyou,.thank-you,footer");
  if(thanks&&!reduced){
    const tio=new IntersectionObserver(es=>es.forEach(e=>{
      if(e.isIntersecting){ if(window.__burstPetals) window.__burstPetals(60); fireworks(); tio.disconnect(); }
    }),{threshold:.35});
    tio.observe(thanks);
  }
})();

/* ═══ Canva posters: lazy load, cover background, download/share ═══ */
(function(){
  const cover=document.querySelector(".cover,#cover");
  if(cover&&window.__ROYAL_BG){
    cover.style.backgroundImage="linear-gradient(rgba(255,248,236,.88),rgba(255,243,218,.92)),url("+window.__ROYAL_BG+")";
  }
  let loading=null;
  function loadPosters(){
    if(window.__POSTERS) return Promise.resolve();
    if(!loading) loading=new Promise((res,rej)=>{
      const sc=document.createElement("script");
      sc.src="posters.js?v=20261228z22"; sc.onload=res; sc.onerror=rej;
      document.head.appendChild(sc);
    });
    return loading;
  }
  function fill(){
    document.querySelectorAll("img[data-poster]").forEach(img=>{
      const src=window.__POSTERS&&window.__POSTERS[img.dataset.poster];
      if(src&&!img.src) img.src=src;
    });
  }
  const targets=document.querySelectorAll("#invitation,#share,.share-more");
  if("IntersectionObserver" in window&&targets.length){
    const io=new IntersectionObserver(es=>{
      if(es.some(e=>e.isIntersecting)){ loadPosters().then(fill).catch(()=>{}); io.disconnect(); }
    },{rootMargin:"600px"});
    targets.forEach(t=>io.observe(t));
  } else loadPosters().then(fill).catch(()=>{});
  document.addEventListener("click",async e=>{
    const dl=e.target.closest("[data-download-poster]");
    const sh=e.target.closest("[data-share-poster]");
    if(!dl&&!sh) return;
    const key=(dl||sh).dataset.downloadPoster||(dl||sh).dataset.sharePoster;
    try{ await loadPosters(); fill(); }catch(err){ return; }
    const src=window.__POSTERS[key]; if(!src) return;
    if(dl){
      const a=document.createElement("a"); a.href=src;
      a.download="Muskan-Sachin-"+key+".jpg"; a.click();
    } else {
      try{
        const blob=await (await fetch(src)).blob();
        const file=new File([blob],"Muskan-Sachin-Invitation.jpg",{type:"image/jpeg"});
        if(navigator.canShare&&navigator.canShare({files:[file]}))
          await navigator.share({files:[file],title:"Muskan & Sachin Wedding Invitation"});
        else { const a=document.createElement("a"); a.href=src; a.download=file.name; a.click(); }
      }catch(err){}
    }
  });
})();

/* ═══ Original shaadi music loop (shehnai + harmonium + tabla + tanpura) ═══ */
(function(){
  let audio=null, loading=null, wantOn=false;
  function load(){
    if(window.__SHAADI_MUSIC) return Promise.resolve();
    if(!loading) loading=new Promise((res,rej)=>{
      const sc=document.createElement("script");
      sc.src="music.js?v=20261228z22"; sc.onload=res; sc.onerror=rej;
      document.head.appendChild(sc);
    });
    return loading;
  }
  if("requestIdleCallback" in window) requestIdleCallback(()=>load().catch(()=>{}),{timeout:5000});
  const oldSet=window.__setMusic;
  window.__setMusic=async function(on){
    wantOn=!!on;
    if(!on){ if(audio) audio.pause(); if(oldSet) oldSet(false); return; }
    if(window.__muted) return;
    try{ await load(); }catch(e){ if(oldSet) oldSet(true); return; }
    if(!wantOn) return;
    if(oldSet) oldSet(false);
    if(!audio){ audio=new Audio(window.__SHAADI_MUSIC); audio.loop=true; audio.volume=0.55; audio.preload="auto"; }
    audio.play().catch(()=>{ if(oldSet) oldSet(true); });
  };
  const oldIsOn=window.__musicIsOn;
  window.__musicIsOn=()=>!!(audio&&!audio.paused)||!!(oldIsOn&&oldIsOn());
})();

/* ═══ Polish upgrades ═══ */
(function(){
  /* Dark royal default only when guest has not chosen a theme */
  if(!localStorage.getItem("wedding-theme")) document.body.classList.add("night");
  /* Sticky mini header */
  const mh=document.createElement("div"); mh.className="mini-header";
  mh.textContent="Muskan ♥ Sachin · 13 May 2027"; document.body.appendChild(mh);
  /* Back to top diya */
  const bt=document.createElement("button"); bt.className="back-top"; bt.type="button";
  bt.textContent="🪔"; bt.setAttribute("aria-label","Upar jayein"); document.body.appendChild(bt);
  bt.addEventListener("click",()=>scrollTo({top:0,behavior:"smooth"}));
  /* Progress diya */
  const pd=document.createElement("div"); pd.className="progress-diya"; pd.textContent="🪔";
  pd.setAttribute("aria-hidden","true"); document.body.appendChild(pd);
  /* Section dots */
  const secs=[...document.querySelectorAll("section[id]")].slice(0,9);
  const dots=document.createElement("div"); dots.className="section-dots";
  secs.forEach(sec=>{
    const b=document.createElement("button"); b.type="button";
    b.setAttribute("aria-label",sec.id);
    b.addEventListener("click",()=>sec.scrollIntoView({behavior:"smooth"}));
    dots.appendChild(b);
  });
  document.body.appendChild(dots);
  addEventListener("scroll",()=>{
    mh.classList.toggle("show",scrollY>innerHeight*.35);
    bt.classList.toggle("show",scrollY>innerHeight*1.4);
    const max=document.documentElement.scrollHeight-innerHeight;
    pd.style.left=(max>0?(scrollY/max)*100:0)+"%";
    let current=0;
    secs.forEach((sec,i)=>{ if(sec.getBoundingClientRect().top<innerHeight*.45) current=i; });
    [...dots.children].forEach((d,i)=>d.classList.toggle("active",i===current));
  },{passive:true});
  /* Button ripple */
  document.addEventListener("pointerdown",e=>{
    const btn=e.target.closest(".btn,button"); if(!btn) return;
    const r=btn.getBoundingClientRect(), s=Math.max(r.width,r.height);
    const rip=document.createElement("span"); rip.className="ripple";
    rip.style.width=rip.style.height=s+"px";
    rip.style.left=(e.clientX-r.left-s/2)+"px"; rip.style.top=(e.clientY-r.top-s/2)+"px";
    btn.appendChild(rip); setTimeout(()=>rip.remove(),700);
  },{passive:true});
  /* Wax seal on RSVP submit */
  const seal=document.createElement("div"); seal.className="wax-seal"; seal.textContent="M ♥ S";
  document.body.appendChild(seal);
  const form=document.getElementById("rsvpForm");
  if(form) form.addEventListener("submit",()=>{
    seal.classList.remove("stamp"); void seal.offsetWidth; seal.classList.add("stamp");
  });
  /* Marigold rain on Haldi card tap */
  document.addEventListener("click",e=>{
    const card=e.target.closest(".event-card"); if(!card) return;
    if(!/haldi/i.test(card.textContent)) return;
    for(let i=0;i<34;i++){
      const f=document.createElement("span"); f.className="marigold-drop";
      f.textContent=["🌼","🏵️","🌻"][i%3];
      f.style.left=Math.random()*100+"vw";
      f.style.fontSize=(15+Math.random()*16)+"px";
      f.style.animationDuration=(2.4+Math.random()*2.2)+"s";
      document.body.appendChild(f); setTimeout(()=>f.remove(),5000);
    }
  });
})();

/* ═══ One floating menu: sound, music, theme, language, top ═══ */
(function(){
  const wrap=document.createElement("div"); wrap.className="fab-wrap";
  const menu=document.createElement("div"); menu.className="fab-menu";
  const main=document.createElement("button"); main.type="button"; main.className="fab-main";
  main.textContent="✦"; main.setAttribute("aria-label","Menu kholein");
  const labels={muteBtn:"🔊 Sound",musicBtn:"🎵 Music",themeBtn:"🌙 Theme",langBtn:"हिं / EN"};
  ["muteBtn","musicBtn","themeBtn","langBtn"].forEach(id=>{
    const b=document.getElementById(id); if(!b) return;
    b.hidden=false; b.dataset.fabLabel=labels[id];
    const orig=b.textContent.trim();
    b.textContent=labels[id];
    new MutationObserver(()=>{ if(b.textContent!==labels[id]&&!b.textContent.includes("/")) b.textContent=labels[id]; })
      .observe(b,{childList:true,characterData:true,subtree:true});
    menu.appendChild(b);
  });
  const top=document.querySelector(".back-top");
  if(top){ top.textContent="🪔 Upar"; menu.appendChild(top); }
  wrap.appendChild(menu); wrap.appendChild(main);
  document.body.appendChild(wrap);
  main.addEventListener("click",e=>{e.stopPropagation();wrap.classList.toggle("open");});
  document.addEventListener("click",e=>{ if(!wrap.contains(e.target)) wrap.classList.remove("open"); });
})();
