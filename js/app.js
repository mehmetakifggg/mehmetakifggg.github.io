/* Mehmet Akif Gokdemir — portfolyo sitesi */
(() => {
  gsap.registerPlugin(ScrollTrigger);
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const app = $("#app");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* ---------- dil ---------- */
  let lang = "tr";
  try { lang = localStorage.getItem("lang") || (navigator.language.startsWith("tr") ? "tr" : "en"); } catch (e) {}
  const t = (k) => I18N[lang][k];
  const tx = (v) => (v && typeof v === "object" && !Array.isArray(v) ? v[lang] : v) || "";
  const img = (n, small) => `img/${n}${small ? "_k" : ""}.webp`;
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const pad = (n) => String(n).padStart(2, "0");
  const dims = (n) => (SIZES[n] ? `width="${SIZES[n][0]}" height="${SIZES[n][1]}"` : "");

  /* ---------- yumusak kaydirma ---------- */
  let lenis = null;
  if (!reduce && window.Lenis) {
    lenis = new Lenis({ duration: 1.15, smoothWheel: true });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  const scrollTo = (y, immediate) => (lenis ? lenis.scrollTo(y, { immediate, offset: 0 }) : window.scrollTo(0, typeof y === "number" ? y : (y.getBoundingClientRect().top + scrollY)));

  /* ---------- bolunmus baslik ---------- */
  const splitWords = (text) =>
    esc(text).split(" ").map((w) => `<span class="w"><span>${w}</span></span>`).join(" ");

  /* ---------- kayan bant ---------- */
  const marqueeHTML = (items, red) => {
    const one = items.map((m, i) => `<span class="${i % 2 ? "o" : ""}">${esc(m)}</span><b>✶</b>`).join("");
    return `<div class="marquee${red ? " red" : ""}"><div class="marquee-track">${one}${one}${one}${one}</div></div>`;
  };

  /* ---------- ana sayfa ---------- */
  function homeHTML() {
    const posters = PROJECTS.find((p) => p.slug === "afisler");
    const works = PROJECTS.map((p, i) => `
      <li class="work">
        <a href="#/is/${p.slug}" data-link data-preview="${img(p.cover, true)}" data-cursor="${esc(t("view"))}">
          <span class="thumb"><img src="${img(p.cover, true)}" alt="" loading="lazy"></span>
          <span class="num">${pad(i + 1)}</span>
          <span class="t">${esc(tx(p.title))}</span>
          <span class="c">${esc(tx(p.cat))}</span>
          <span class="y">${esc(p.year)}</span>
        </a>
      </li>`).join("");
    const wall = posters.images.map((im, i) => `
      <figure class="hwall-item" data-lb="afisler" data-i="${i}" data-cursor="${esc(t("view"))}" tabindex="0" role="button" aria-label="${esc(t("view"))}: ${esc(tx(im.cap))}">
        <img src="${img(im.img, true)}" alt="${esc(tx(im.cap))}" ${dims(im.img)}>
        <figcaption>${esc(tx(im.cap))}</figcaption>
      </figure>`).join("");
    return `
    <section class="hero">
      <div class="hero-top mono"><span>${esc(t("folio"))}</span><span>${esc(t("location").split(" — ")[0])}</span></div>
      <div class="floaters">
        <div class="floater" data-depth="1.2"><img src="${img("arka-bahce", true)}" alt=""></div>
        <div class="floater" data-depth="-0.9"><img src="${img("afis-pastirma", true)}" alt=""></div>
        <div class="floater" data-depth="0.6"><img src="${img("ill-wukong", true)}" alt=""></div>
        <div class="floater" data-depth="-1.4"><img src="${img("cowboy-bebop", true)}" alt=""></div>
      </div>
      <h1 class="hero-word display" lang="tr" aria-label="Mehmet Akif Gökdemir">
        <span class="line" aria-hidden="true"><span>Akif</span></span>
        <span class="line" aria-hidden="true"><span>Gökdemir</span></span>
      </h1>
      <div class="hero-foot">
        <p class="hero-role">${esc(t("role"))}<small>${esc(t("hero_sub"))}</small></p>
        <div class="scroll-hint mono"><i></i>${esc(t("hero_scroll"))}</div>
      </div>
    </section>
    ${marqueeHTML(t("marquee"))}
    <section class="section" id="works">
      <div class="sec-head"><h2 class="display split">${splitWords(t("works_title"))}</h2><span class="mono">${esc(t("works_hint"))} ↘</span></div>
      <ul class="works">${works}</ul>
    </section>
    <section class="hwall" id="wall">
      <div class="hwall-head sec-head"><h2 class="display split">${splitWords(t("posters_title"))}</h2><span class="mono">${pad(posters.images.length)} ${lang === "tr" ? "afiş" : "posters"} →</span></div>
      <div class="hwall-pin"><div class="hwall-track">${wall}</div>
      <div class="hwall-progress"><i></i></div></div>
    </section>
    ${marqueeHTML(t("marquee").slice().reverse(), true)}
    ${aboutHTML()}
    ${contactHTML()}`;
  }

  function aboutHTML() {
    return `
    <section class="section" id="about">
      <div class="sec-head"><h2 class="display split">${splitWords(t("about_title"))}</h2><span class="mono">${esc(t("location"))}</span></div>
      <div class="about-grid">
        <div class="about-img"><img src="img/hakkimda.webp" alt="Mehmet Akif Gökdemir" loading="lazy"></div>
        <div>
          <div class="about-text reveal-lines">${t("about_text").map((p) => `<p>${esc(p)}</p>`).join("")}</div>
          <div class="about-meta">
            <div><h3 class="mono">${esc(t("skills_title"))}</h3><div class="tags">${t("skills").map((s) => `<span>${esc(s)}</span>`).join("")}</div></div>
            <div><h3 class="mono">${esc(t("tools_title"))}</h3><div class="tags">${TOOLS.map((s) => `<span>${esc(s)}</span>`).join("")}</div></div>
          </div>
          <div class="about-cta">
            <span class="open-to mono"><i></i>${esc(t("open_to"))}</span>
            <a class="btn" href="${SITE.pdf}" download data-cursor="PDF">↓ ${esc(t("pdf_btn"))}</a>
          </div>
        </div>
      </div>
    </section>`;
  }

  function contactHTML() {
    const [a, b] = t("contact_title");
    return `
    <section class="section contact" id="contact">
      <span class="mono">${esc(t("contact_kicker"))}</span>
      <h2 class="display"><span class="line"><span>${esc(a)}</span></span><span class="line"><span>${esc(b)}</span></span></h2>
      <div class="mail-row">
        <a class="mail" href="mailto:${SITE.email}" data-cursor="Mail">${SITE.email}</a>
        <button class="btn" id="copy">${esc(t("copy"))}</button>
      </div>
      <div class="socials"><a href="${SITE.behance}" target="_blank" rel="noopener">Behance ↗</a><a href="mailto:${SITE.email}">E-mail ↗</a><a href="${SITE.pdf}" download>PDF ↓</a></div>
    </section>
    <footer><span>© ${new Date().getFullYear()} ${SITE.name}</span><span>${esc(t("footer"))}</span></footer>`;
  }

  /* ---------- proje sayfasi ---------- */
  function projectHTML(p) {
    const i = PROJECTS.indexOf(p);
    const nx = PROJECTS[(i + 1) % PROJECTS.length];
    const c = p.case && p.case[lang];
    const caseHTML = c ? `<div class="case">${[["brief", "01"], ["challenge", "02"], ["goal", "03"], ["solution", "04"]]
      .map(([k, n]) => `<div class="reveal"><h3 class="mono"><i>${n}</i>${esc(t(k))}</h3><p>${esc(c[k])}</p></div>`).join("")}</div>` : "";
    const cls = (k) => (p.slug === "afisler" ? "tall" : p.wide ? "full" : k === 0 && !p.video ? "full" : "");
    let items = "";
    if (p.video) {
      items += `<figure class="g-item full reveal-img"><div class="frame"><video src="img/${p.video}" poster="${img(p.cover)}" autoplay muted loop playsinline></video></div>
        <figcaption class="mono"><span>${lang === "tr" ? "Hareketli kapak" : "Motion cover"}</span><span>${pad(0)}</span></figcaption></figure>`;
    }
    items += p.images.map((im, k) => `
      <figure class="g-item ${cls(k)} reveal-img" data-lb="${p.slug}" data-i="${k}" data-cursor="${esc(t("view"))}" tabindex="0" role="button" aria-label="${esc(t("view"))}: ${esc(tx(im.cap))}">
        <div class="frame"><img src="${img(im.img)}" alt="${esc(tx(im.cap))}" loading="lazy" class="${im.pixel ? "pixel" : ""}" ${dims(im.img)}></div>
        <figcaption class="mono"><span>${esc(tx(im.cap))}</span><span>${pad(k + 1)}</span></figcaption>
      </figure>`).join("");
    return `
    <section class="p-hero">
      <div class="p-hero-bg"><img src="${img(p.cover)}" alt=""></div>
      <a href="#/#works" class="back mono" data-link>← ${esc(t("back"))}</a>
      <div class="p-cat mono">${esc(tx(p.cat))}</div>
      <h1 class="display p-title split">${splitWords(tx(p.title))}</h1>
      <div class="p-meta mono">
        <div><span>${esc(t("client"))}</span><b>${esc(tx(p.client))}</b></div>
        <div><span>${esc(t("year"))}</span><b>${esc(p.year)}</b></div>
        <div><span>${esc(t("tools"))}</span><b>${esc(p.tools)}</b></div>
        <div><span>${esc(t("type"))}</span><b>${esc(tx(p.cat))}</b></div>
      </div>
    </section>
    ${c ? "" : `<p class="p-lead reveal">${esc(tx(p.lead))}</p>`}
    ${caseHTML}
    <section class="gallery">${items}</section>
    <a class="next" href="#/is/${nx.slug}" data-link data-cursor="${esc(t("next"))}">
      <span class="mono">${esc(t("next"))} →</span>
      <div class="display">${esc(tx(nx.title))}</div>
    </a>
    ${contactHTML()}`;
  }

  /* ---------- animasyonlar ---------- */
  let ctx = null;
  const ease = "expo.out";

  function animate(isHome, intro) {
    ctx && ctx.revert();
    ctx = gsap.context(() => {
      if (reduce) return;

      // bolunmus basliklar
      $$(".split").forEach((el) => {
        gsap.from($$(".w > span", el), {
          yPercent: 110, rotate: 4, duration: 1.2, ease, stagger: 0.06,
          scrollTrigger: { trigger: el, start: "top 88%" },
        });
      });
      // metin bloklari
      $$(".reveal, .about-text p, .about-meta, .about-cta").forEach((el) => {
        gsap.from(el, { y: 50, opacity: 0, duration: 1.1, ease, scrollTrigger: { trigger: el, start: "top 90%" } });
      });
      // gorseller: alttan acilan perde
      $$(".reveal-img .frame").forEach((el) => {
        const m = el.querySelector("img, video");
        gsap.timeline({ scrollTrigger: { trigger: el, start: "top 88%" } })
          .from(el, { clipPath: "inset(100% 0 0 0)", duration: 1.3, ease: "power4.inOut" })
          .from(m, { scale: 1.3, duration: 1.8, ease }, 0);
      });
      // kayan bantlar: kaydirma hizina tepki veren sonsuz dongu
      $$(".marquee-track").forEach((tr, n) => {
        const dir = n % 2 ? 1 : -1;
        const loop = dir < 0
          ? gsap.fromTo(tr, { xPercent: 0 }, { xPercent: -25, duration: 22, ease: "none", repeat: -1 })
          : gsap.fromTo(tr, { xPercent: -25 }, { xPercent: 0, duration: 22, ease: "none", repeat: -1 });
        ScrollTrigger.create({
          onUpdate: (s) => {
            const v = Math.min(6, Math.abs(s.getVelocity()) / 300);
            gsap.to(loop, { timeScale: 1 + v, duration: 0.2, overwrite: true,
              onComplete: () => gsap.to(loop, { timeScale: 1, duration: 1.2, ease: "power2.out", overwrite: true }) });
          },
        });
      });

      if (isHome) homeAnims(intro);
      else projectAnims();
    }, app);
  }

  function homeAnims(intro) {
    // hero kelimeleri
    const tl = gsap.timeline({ delay: intro ? 0.15 : 0.05 });
    tl.from(".hero-word .line > span", { yPercent: 105, duration: 1.4, ease: "expo.out", stagger: 0.12 })
      .from(".floater", { y: 120, opacity: 0, rotate: 0, duration: 1.4, ease, stagger: 0.08 }, 0.25)
      .from(".hero-foot, .hero-top", { opacity: 0, y: 20, duration: 1, ease }, 0.6);
    // hero kaydirma paralaksi
    gsap.to(".hero-word", { yPercent: 18, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
    $$(".floater").forEach((f) => {
      const d = parseFloat(f.dataset.depth);
      gsap.to(f, { y: -260 * d, rotate: 8 * d, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
    });
    // fare ile hero paralaksi
    if (fine) {
      const hero = $(".hero");
      const movers = $$(".floater img").map((im) => ({ el: im, d: parseFloat(im.parentElement.dataset.depth),
        x: gsap.quickTo(im, "x", { duration: 1.2, ease: "power3" }), y: gsap.quickTo(im, "y", { duration: 1.2, ease: "power3" }) }));
      hero.addEventListener("mousemove", (e) => {
        const nx = e.clientX / innerWidth - 0.5, ny = e.clientY / innerHeight - 0.5;
        movers.forEach((m) => { m.x(nx * 60 * m.d); m.y(ny * 40 * m.d); });
      });
    }
    // is listesi satirlari
    gsap.from(".work", { opacity: 0, y: 40, duration: 1, ease, stagger: 0.07, scrollTrigger: { trigger: ".works", start: "top 85%" } });
    // yatay afis duvari (sabitle + yatay kaydir)
    const track = $(".hwall-track");
    if (track && innerWidth > 820) {
      let rt;
      $$("img", track).forEach((im) => im.complete || im.addEventListener("load", () => { clearTimeout(rt); rt = setTimeout(() => ScrollTrigger.refresh(), 120); }, { once: true }));
      const dist = () => track.scrollWidth - innerWidth;
      gsap.to(track, {
        x: () => -dist(), ease: "none",
        scrollTrigger: { trigger: ".hwall-pin", start: "top top", end: () => "+=" + dist(), pin: true, scrub: 0.8, invalidateOnRefresh: true, anticipatePin: 1 },
      });
      gsap.to(".hwall-progress i", { scaleX: 1, ease: "none", scrollTrigger: { trigger: ".hwall-pin", start: "top top", end: () => "+=" + dist(), scrub: true } });
      $$(".hwall-item img").forEach((im) => gsap.from(im, { scale: 1.25, ease: "none", scrollTrigger: { trigger: "#wall", start: "top bottom", end: "top top", scrub: true } }));
    }
    // hakkimda gorseli
    gsap.from(".about-img", { clipPath: "inset(0 0 100% 0)", duration: 1.4, ease: "power4.inOut", scrollTrigger: { trigger: ".about-img", start: "top 80%" } });
    gsap.to(".about-img img", { yPercent: -8, ease: "none", scrollTrigger: { trigger: "#about", start: "top bottom", end: "bottom top", scrub: true } });
    contactAnims();
  }

  function projectAnims() {
    gsap.from(".p-hero-bg img", { scale: 1.35, opacity: 0, duration: 2, ease });
    gsap.from(".p-cat, .back, .p-meta > div", { y: 20, opacity: 0, duration: 1, ease, stagger: 0.06, delay: 0.3 });
    gsap.to(".p-hero-bg img", { yPercent: 15, ease: "none", scrollTrigger: { trigger: ".p-hero", start: "top top", end: "bottom top", scrub: true } });
    contactAnims();
  }

  function contactAnims() {
    gsap.from(".contact h2 .line > span", { yPercent: 105, duration: 1.3, ease, stagger: 0.1, scrollTrigger: { trigger: ".contact", start: "top 70%" } });
  }

  /* ---------- imlec + onizleme ---------- */
  const cursor = $("#cursor"), label = $(".cursor-label"), preview = $("#preview"), pInner = $(".preview-inner");
  if (fine) {
    const cx = gsap.quickTo(cursor, "x", { duration: 0.18, ease: "power3" }), cy = gsap.quickTo(cursor, "y", { duration: 0.18, ease: "power3" });
    const px = gsap.quickTo(preview, "x", { duration: 0.7, ease: "power3" }), py = gsap.quickTo(preview, "y", { duration: 0.7, ease: "power3" });
    const pr = gsap.quickTo(preview, "rotation", { duration: 0.7, ease: "power3" });
    let lastX = 0;
    addEventListener("mousemove", (e) => {
      cx(e.clientX); cy(e.clientY); px(e.clientX); py(e.clientY);
      pr(gsap.utils.clamp(-12, 12, (e.clientX - lastX) * 0.6)); lastX = e.clientX;
    });
    document.addEventListener("mouseover", (e) => {
      const c = e.target.closest("[data-cursor]");
      cursor.classList.toggle("big", !!c);
      label.textContent = c ? c.dataset.cursor : "";
      const w = e.target.closest("[data-preview]");
      if (w) {
        const src = w.dataset.preview;
        if (pInner.dataset.src !== src) {
          const im = new Image(); im.src = src; im.alt = "";
          pInner.appendChild(im); pInner.dataset.src = src;
          gsap.fromTo(im, { opacity: 0 }, { opacity: 1, duration: 0.35 });
          while (pInner.children.length > 3) pInner.firstChild.remove();
        }
        preview.classList.add("on");
      } else preview.classList.remove("on");
    });
  }

  /* ---------- lightbox ---------- */
  const lb = $("#lightbox"), lbImg = $("#lightbox img"), lbCap = $(".lb-cap");
  let lbList = [], lbI = 0;
  const lbShow = () => {
    const it = lbList[lbI];
    lbImg.src = img(it.img); lbImg.className = it.pixel ? "pixel" : ""; lbImg.alt = tx(it.cap);
    lbCap.textContent = `${pad(lbI + 1)} / ${pad(lbList.length)} — ${tx(it.cap)}`;
    gsap.fromTo(lbImg, { opacity: 0, scale: 0.97 }, { opacity: 1, scale: 1, duration: 0.45, ease });
  };
  let lbReturn = null;
  const lbOpen = (slug, i) => {
    lbList = PROJECTS.find((p) => p.slug === slug).images; lbI = i;
    lbReturn = document.activeElement;
    lb.classList.add("on"); lb.setAttribute("aria-hidden", "false"); lenis && lenis.stop(); lbShow();
    $(".lb-close").focus();
  };
  const lbClose = () => {
    lb.classList.remove("on"); lb.setAttribute("aria-hidden", "true"); lenis && lenis.start();
    lbReturn && lbReturn.focus && lbReturn.focus({ preventScroll: true });
  };
  const lbStep = (d) => { lbI = (lbI + d + lbList.length) % lbList.length; lbShow(); };
  $(".lb-close").onclick = lbClose; $(".lb-prev").onclick = () => lbStep(-1); $(".lb-next").onclick = () => lbStep(1);
  lb.addEventListener("click", (e) => { if (e.target === lb) lbClose(); });
  addEventListener("keydown", (e) => {
    if (!lb.classList.contains("on")) {
      // klavyeyle gorsel acma (Enter / Bosluk)
      const f = (e.key === "Enter" || e.key === " ") && e.target.closest && e.target.closest("[data-lb]");
      if (f) { e.preventDefault(); lbOpen(f.dataset.lb, +f.dataset.i); }
      return;
    }
    if (e.key === "Escape") lbClose(); if (e.key === "ArrowRight") lbStep(1); if (e.key === "ArrowLeft") lbStep(-1);
    if (e.key === "Tab") { // odak pencere icinde kalsin
      const bs = $$("button", lb), i = bs.indexOf(document.activeElement);
      e.preventDefault(); bs[(i + (e.shiftKey ? -1 : 1) + bs.length) % bs.length].focus();
    }
  });
  // icerige gec baglantisi (hash yonlendirmesini tetiklemeden)
  $(".skip").addEventListener("click", (e) => { e.preventDefault(); app.focus(); });
  app.addEventListener("click", (e) => {
    const f = e.target.closest("[data-lb]");
    if (f) lbOpen(f.dataset.lb, +f.dataset.i);
    const cp = e.target.closest("#copy");
    if (cp) {
      const say = (k) => { cp.textContent = t(k); setTimeout(() => (cp.textContent = t("copy")), 1600); };
      if (navigator.clipboard) navigator.clipboard.writeText(SITE.email).then(() => say("copied"), () => say("copy_fail"));
      else say("copy_fail");
    }
  });

  /* ---------- yonlendirme ---------- */
  let first = true;
  function route(keepScroll) {
    let h = location.hash || "#/";
    // bilinmeyen proje adresi: sessizce en uste degil, is listesine git
    const bad = h.match(/^#\/is\/([\w-]+)/);
    if (bad && !PROJECTS.some((x) => x.slug === bad[1])) { h = "#/#works"; history.replaceState(null, "", h); }
    const m = h.match(/^#\/is\/([\w-]+)/);
    const anchor = (h.match(/^#\/#(\w+)/) || [])[1];
    const p = m && PROJECTS.find((x) => x.slug === m[1]);
    const y = scrollY;
    preview.classList.remove("on"); cursor.classList.remove("big");
    document.documentElement.lang = lang;
    $$("[data-i18n]").forEach((el) => (el.textContent = t(el.dataset.i18n)));
    $$(".lang button").forEach((b) => b.classList.toggle("on", b.dataset.lang === lang));
    lb.setAttribute("aria-label", t("lb_label"));
    [["lb-close", "lb_close"], ["lb-prev", "lb_prev"], ["lb-next", "lb_next"]].forEach(([c, k]) => $("." + c).setAttribute("aria-label", t(k)));

    app.innerHTML = p ? projectHTML(p) : homeHTML();
    document.title = p ? `${tx(p.title)} — Mehmet Akif Gökdemir` : `Mehmet Akif Gökdemir — ${t("role")}`;
    animate(!p, first);
    ScrollTrigger.refresh();

    if (keepScroll) scrollTo(y, true);
    else if (anchor && $("#" + anchor)) {
      scrollTo(0, true);
      requestAnimationFrame(() => scrollTo($("#" + anchor), first));
    } else scrollTo(0, true);
    first = false;
  }

  // sayfa gecisi: kirmizi perde
  const wipe = document.createElement("div");
  wipe.style.cssText = "position:fixed;inset:0;background:var(--red);z-index:88;transform:scaleY(0);transform-origin:bottom;pointer-events:none";
  document.body.appendChild(wipe);
  let busy = false;
  addEventListener("hashchange", () => {
    const toAnchorOnHome = /^#\/#/.test(location.hash) && $(".hero");
    if (toAnchorOnHome) { const a = $("#" + location.hash.slice(3)); if (a) return scrollTo(a); }
    if (reduce || busy) return route();
    busy = true;
    gsap.timeline({ onComplete: () => (busy = false) })
      .set(wipe, { transformOrigin: "bottom" })
      .to(wipe, { scaleY: 1, duration: 0.32, ease: "power3.in" })
      .add(() => route())
      .set(wipe, { transformOrigin: "top" })
      .to(wipe, { scaleY: 0, duration: 0.4, ease: "power3.out" });
  });

  // dil degistirme
  $$(".lang button").forEach((b) => (b.onclick = () => {
    if (b.dataset.lang === lang) return;
    lang = b.dataset.lang;
    try { localStorage.setItem("lang", lang); } catch (e) {}
    route(true);
  }));

  /* ---------- yukleyici ---------- */
  function boot() {
    const srcs = ["arka-bahce", "afis-pastirma", "ill-wukong", "cowboy-bebop"].map((n) => img(n, true));
    let done = 0;
    const prog = { v: 0 };
    const count = $("#count"), bar = $(".loader-bar i");
    const finish = () => {
      gsap.to(prog, {
        v: 100, duration: 0.3, ease: "power2.out", overwrite: true,
        onUpdate: () => { count.textContent = Math.round(prog.v); bar.style.width = prog.v + "%"; },
        onComplete: () => {
          gsap.timeline()
            .to("#loader .loader-count, #loader .loader-name", { yPercent: -60, opacity: 0, duration: 0.4, ease: "power3.in" })
            .to("#loader", { clipPath: "inset(0 0 100% 0)", duration: 0.7, ease: "power4.inOut" }, "-=0.1")
            .add(() => { $("#loader").remove(); document.body.classList.remove("loading"); route(); }, "-=0.35");
        },
      });
    };
    // ayni oturumda ikinci kez gelen ya da hareket azaltan ziyaretciye yukleyici gosterme
    let seen = false;
    try { seen = sessionStorage.getItem("seen") === "1"; sessionStorage.setItem("seen", "1"); } catch (e) {}
    if (reduce || seen) { $("#loader").remove(); return route(); }
    document.body.classList.add("loading");
    // sayac gercek yuklemeyi gosterir (sahte bekleme yok); tikla/tusa bas = atla
    let ended = false;
    const end = () => { if (!ended) { ended = true; finish(); } };
    const step = () => { gsap.to(prog, { v: Math.max(prog.v, (done / srcs.length) * 90), duration: 0.3, onUpdate: () => { count.textContent = Math.round(prog.v); bar.style.width = prog.v + "%"; } }); };
    srcs.forEach((s) => { const im = new Image(); im.onload = im.onerror = () => { done++; step(); if (done === srcs.length) end(); }; im.src = s; });
    $("#loader").addEventListener("click", end);
    addEventListener("keydown", end, { once: true });
    setTimeout(end, 2500);
  }
  boot();
  addEventListener("load", () => ScrollTrigger.refresh());
})();
