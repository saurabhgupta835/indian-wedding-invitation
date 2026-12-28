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
  const upiEl = $("#upiId");
  if (cfg.upiId) {
    upiEl.textContent = cfg.upiId;
    $("#copyUpiBtn").addEventListener("click", async () => {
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
  function voiceSrc(){ const l=localStorage.getItem("wedding-voice-lang")||"hi";
    return l==="en"?(window.__VOICE_EN||window.__VOICE_MP3):l==="bho"?(window.__VOICE_BHO||window.__VOICE_MP3):window.__VOICE_MP3; }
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
  function play() {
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
