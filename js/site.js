(() => {
  "use strict";
  const $ = (s, root=document) => root.querySelector(s);
  const $$ = (s, root=document) => [...root.querySelectorAll(s)];
  let lang = "en", artworks = [], exhibitions = [], artist = {}, buma = {};
  let activeFilter = "all", availableOnly = false, visibleCount = 9, currentArtwork = null;
  const text = (en,id) => lang === "id" ? (id || en || "") : (en || id || "");
  const safe = value => String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const labelStatus = status => status === "sold" ? (lang==="id"?"TERJUAL":"SOLD") : (lang==="id"?"TERSEDIA":"AVAILABLE");

  function applyLanguage() {
    document.documentElement.lang = lang;
    $$("[data-en][data-id]").forEach(el => { el.innerHTML = lang === "id" ? el.dataset.id : el.dataset.en; });
    $("#lang-switch").textContent = lang === "en" ? "EN / ID" : "ID / EN";
    $("#artist-statement").textContent = text(artist.statement_en, artist.statement_id);
    $("#education").textContent = text(artist.education_en, artist.education_id);
    $("#buma-title").textContent = buma.title || "The World of Buma";
    $("#buma-subtitle").textContent = text(buma.subtitle_en, buma.subtitle_id);
    $("#buma-body").textContent = text(buma.body_en, buma.body_id);
    renderWorks();
    renderExhibitions();
    if (currentArtwork) fillLightbox(currentArtwork);
  }

  function filteredWorks() {
    return artworks.filter(w => {
      const year = Number(w.year) || 0;
      const matchFilter = activeFilter === "all" ||
        (activeFilter === "older" && year < 2024) ||
        String(w.year) === activeFilter;
      return matchFilter && (!availableOnly || w.status === "available");
    });
  }

  function renderWorks() {
    const list = filteredWorks();
    const shown = list.slice(0, visibleCount);
    $("#works-count").textContent = `${list.length} ${lang==="id"?"KARYA":"WORKS"}`;
    $("#art-grid").innerHTML = shown.map((w, i) => {
      const originalIndex = artworks.indexOf(w);
      const image = w.image || "";
      return `<article class="art-card reveal is-visible" tabindex="0" role="button" aria-label="${safe(w.title)}" data-index="${originalIndex}">
        <div class="art-image"><img loading="lazy" src="${safe(image)}" alt="${safe(w.title)} by Adwin Lambert"><span class="art-status">${labelStatus(w.status)}</span></div>
        <div class="art-caption"><div><h3>${safe(w.title)}</h3><p>${safe(w.dimensions || "")}${w.medium ? " · "+safe(w.medium) : ""}</p></div><span class="art-year">${safe(w.year || "")}</span></div>
      </article>`;
    }).join("");
    $("#load-more").hidden = shown.length >= list.length;
    $("#empty-state").hidden = list.length !== 0;
    $$(".art-card").forEach(card => {
      const open = () => openLightbox(Number(card.dataset.index));
      card.addEventListener("click", open);
      card.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); } });
    });
  }

  /* Artwork inquiry buttons */
  function getInstagramHandle(value) {
    const raw = String(value || "").trim();
    if (!raw) return "";

    if (/^https?:\/\//i.test(raw)) {
      try {
        const url = new URL(raw);
        const host = url.hostname.toLowerCase().replace(/^www\./, "");

        if (host === "instagram.com" || host === "m.instagram.com") {
          return (url.pathname.split("/").filter(Boolean)[0] || "").replace(/^@/, "");
        }

        if (host === "ig.me") {
          return (url.pathname.split("/").filter(Boolean).pop() || "").replace(/^@/, "");
        }

        return "";
      } catch {
        return "";
      }
    }

    return raw.replace(/^@/, "").replace(/^\/+|\/+$/g, "");
  }

  function ensureInquiryButtons() {
    const info = $(".lightbox-info");
    if (!info) return;

    const details = info.querySelector("dl");

    if (!$("#whatsapp-inquiry")) {
      const button = document.createElement("a");
      button.id = "whatsapp-inquiry";
      button.className = "instagram-inquiry";
      button.target = "_blank";
      button.rel = "noopener noreferrer";
      button.textContent = "Inquire via WhatsApp";
      button.hidden = true;

      if (details) details.insertAdjacentElement("afterend", button);
      else info.appendChild(button);
    }

    if (!$("#instagram-inquiry")) {
      const button = document.createElement("a");
      button.id = "instagram-inquiry";
      button.className = "instagram-inquiry";
      button.target = "_blank";
      button.rel = "noopener noreferrer";
      button.textContent = "Inquire via Instagram DM";
      button.hidden = true;

      // Copy the artwork-specific message when the visitor opens Instagram DM.
      button.addEventListener("click", async () => {
        const message = button.dataset.copyMessage || "";
        if (!message) return;

        try {
          await navigator.clipboard.writeText(message);
        } catch (error) {
          // Fallback for browsers where Clipboard API is unavailable.
          const temporary = document.createElement("textarea");
          temporary.value = message;
          temporary.setAttribute("readonly", "");
          temporary.style.position = "fixed";
          temporary.style.opacity = "0";
          document.body.appendChild(temporary);
          temporary.select();
          try { document.execCommand("copy"); } catch (_) {}
          temporary.remove();
        }
      });

      const whatsappButton = $("#whatsapp-inquiry");
      if (whatsappButton) whatsappButton.insertAdjacentElement("afterend", button);
      else if (details) details.insertAdjacentElement("afterend", button);
      else info.appendChild(button);
    }
  }

  function fillLightbox(w) {
    $("#lightbox-image").src = w.image || "";
    $("#lightbox-image").alt = w.title || "Artwork";
    $("#lightbox-year").textContent = `${lang==="id"?"TAHUN":"YEAR"} · ${w.year || ""}`;
    $("#lightbox-title").textContent = w.title || "";
    $("#lightbox-description").textContent = text(w.description_en, w.description_id);
    $("#lightbox-medium").textContent = w.medium || "—";
    $("#lightbox-size").textContent = w.dimensions || "—";
    $("#lightbox-status").textContent = labelStatus(w.status);
    $("#price-row").hidden = !w.price;
    $("#lightbox-price").textContent = w.price || "";

    ensureInquiryButtons();

    const whatsappButton = $("#whatsapp-inquiry");
    const instagramButton = $("#instagram-inquiry");
    const whatsappNumber = "6285156393628";
    const instagramHandle = getInstagramHandle(artist.instagram);
    const isAvailable = String(w.status || "").toLowerCase() === "available";
    const artworkTitle = w.title || "this artwork";
    const message = `Hello, I'm interested in acquiring "${artworkTitle}". Could you share more details?`;

    if (whatsappButton) {
      whatsappButton.hidden = !isAvailable;

      if (isAvailable) {
        whatsappButton.href = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
        whatsappButton.setAttribute("aria-label", `Inquire about ${artworkTitle} via WhatsApp`);
      } else {
        whatsappButton.removeAttribute("href");
      }
    }

    if (instagramButton) {
      instagramButton.hidden = !isAvailable || !instagramHandle;

      if (isAvailable && instagramHandle) {
        instagramButton.href = `https://ig.me/m/${instagramHandle}`;
        instagramButton.dataset.copyMessage = message;
        instagramButton.setAttribute("aria-label", `Open Instagram DM to inquire about ${artworkTitle}. Inquiry message copied to clipboard.`);
      } else {
        instagramButton.removeAttribute("href");
        delete instagramButton.dataset.copyMessage;
      }
    }
  }

  function openLightbox(index) {
    currentArtwork = artworks[index];
    if (!currentArtwork) return;
    fillLightbox(currentArtwork);
    $("#lightbox").classList.add("open");
    $("#lightbox").setAttribute("aria-hidden","false");
    document.body.classList.add("lightbox-open");
    $("#lightbox-close").focus();
  }
  function closeLightbox() {
    $("#lightbox").classList.remove("open");
    $("#lightbox").setAttribute("aria-hidden","true");
    document.body.classList.remove("lightbox-open");
    currentArtwork = null;
  }

  function renderExhibitions() {
    const grouped = new Map();
    exhibitions.forEach(item => {
      const year = String(item.year || "—");
      if (!grouped.has(year)) grouped.set(year, []);
      grouped.get(year).push(item);
    });
    const years = [...grouped.keys()].sort((a,b) => Number(b.split(/[–-]/)[0]) - Number(a.split(/[–-]/)[0]));
    $("#exhibition-list").innerHTML = years.map(year => `<div class="exhibition-year reveal">
      <strong>${safe(year)}</strong><div class="exhibition-items">${grouped.get(year).map(item => `<article class="exhibition-item">
        <h3>${safe(item.title)}</h3><p>${safe([item.type,item.venue,item.location].filter(Boolean).join(" · "))}</p>
      </article>`).join("")}</div></div>`).join("");
    observeReveals();
  }

  function setupFilters() {
    $$(".filter").forEach(button => button.addEventListener("click", () => {
      $$(".filter").forEach(b => b.classList.remove("active"));
      button.classList.add("active");
      activeFilter = button.dataset.filter;
      visibleCount = 9;
      renderWorks();
    }));
    $("#available-only").addEventListener("change", e => {
      availableOnly = e.target.checked;
      visibleCount = 9;
      renderWorks();
    });
    $("#load-more").addEventListener("click", () => { visibleCount += 9; renderWorks(); });
  }

  function setupNavigation() {
    const drawer = $("#mobile-drawer");
    const open = () => { drawer.classList.add("open"); drawer.setAttribute("aria-hidden","false"); document.body.classList.add("menu-open"); $("#menu-toggle").setAttribute("aria-expanded","true"); };
    const close = () => { drawer.classList.remove("open"); drawer.setAttribute("aria-hidden","true"); document.body.classList.remove("menu-open"); $("#menu-toggle").setAttribute("aria-expanded","false"); };
    $("#menu-toggle").addEventListener("click", open);
    $("#menu-close").addEventListener("click", close);
    $("#drawer-backdrop").addEventListener("click", close);
    $$(".drawer-panel a").forEach(a => a.addEventListener("click", close));
    $("#lang-switch").addEventListener("click", () => { lang = lang === "en" ? "id" : "en"; applyLanguage(); });
    document.addEventListener("keydown", e => { if (e.key === "Escape") { close(); closeLightbox(); } });
    $("#lightbox-close").addEventListener("click", closeLightbox);
    $("#lightbox-backdrop").addEventListener("click", closeLightbox);
  }

  function setupMotion() {
    const progress = $("#scroll-progress"), header = $("#navbar");
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - innerHeight;
      progress.style.width = `${max > 0 ? scrollY / max * 100 : 0}%`;
      header.classList.toggle("scrolled", scrollY > 24);
    };
    addEventListener("scroll", onScroll, {passive:true}); onScroll();

    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if ("IntersectionObserver" in window && !reduced) {
      const observer = new IntersectionObserver(entries => entries.forEach(entry => {
        if (entry.isIntersecting) { entry.target.classList.add("is-visible"); observer.unobserve(entry.target); }
      }), {threshold:.12});
      window.revealObserver = observer;
      observeReveals();
    } else $$(".reveal").forEach(el => el.classList.add("is-visible"));

    if (!reduced && matchMedia("(pointer:fine)").matches) {
      const hero = $("#hero-parallax");
      addEventListener("scroll", () => {
        const rect = hero.getBoundingClientRect();
        if (rect.bottom > 0 && rect.top < innerHeight) hero.style.transform = `translateY(${(rect.top - innerHeight/2) * -.025}px)`;
      }, {passive:true});
    }

    const sections = ["statement","biography","buma","works","exhibitions","contact"].map(id => document.getElementById(id));
    if ("IntersectionObserver" in window) {
      const navObserver = new IntersectionObserver(entries => entries.forEach(entry => {
        if (entry.isIntersecting) $$(".nav-link").forEach(link => link.classList.toggle("active", link.getAttribute("href") === "#"+entry.target.id));
      }), {rootMargin:"-35% 0px -55% 0px"});
      sections.forEach(s => s && navObserver.observe(s));
    }
  }

  function observeReveals() {
    if (window.revealObserver) $$(".reveal:not(.is-visible)").forEach(el => window.revealObserver.observe(el));
  }

  function setupSpores() {
    const canvas = $("#spore-canvas"), ctx = canvas.getContext("2d");
    const colors = ["45,212,191", "251,113,133", "251,191,36", "167,139,250", "34,211,238"];
    let width=0,height=0,particles=[];
    const resize=()=>{
      const dpr=Math.min(devicePixelRatio||1,2);width=innerWidth;height=innerHeight;
      canvas.width=width*dpr;canvas.height=height*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);
      particles=Array.from({length:Math.min(105,Math.floor(width/13))},()=>({
        x:Math.random()*width,y:Math.random()*height,r:Math.random()*2.1+.65,
        s:Math.random()*.34+.08,a:Math.random()*.42+.22,p:Math.random()*6.28,
        color:colors[Math.floor(Math.random()*colors.length)],twinkle:Math.random()*5+2
      }));
    };
    let frame;
    const draw=()=>{
      ctx.clearRect(0,0,width,height);
      particles.forEach(p=>{
        p.y-=p.s;p.x+=Math.sin(p.p+=.008)*.16;
        if(p.y<-8){p.y=height+8;p.x=Math.random()*width;}
        const pulse=.58+.42*Math.sin(p.p*p.twinkle);
        const alpha=p.a*pulse;
        ctx.beginPath();ctx.arc(p.x,p.y,p.r*(.85+.3*pulse),0,Math.PI*2);
        ctx.fillStyle=`rgba(${p.color},${alpha})`;ctx.shadowBlur=15*pulse;
        ctx.shadowColor=`rgba(${p.color},${Math.min(alpha+.25,.9)})`;ctx.fill();
      });
      frame=requestAnimationFrame(draw);
    };
    resize();addEventListener("resize",resize);
    if(!matchMedia("(prefers-reduced-motion: reduce)").matches)draw();
    document.addEventListener("visibilitychange",()=>{
      if(document.hidden){cancelAnimationFrame(frame);}
      else if(!matchMedia("(prefers-reduced-motion: reduce)").matches)draw();
    });
  }

  async function init() {
    try {
      const urls = ["data/artworks.json","data/artist.json","data/buma.json","data/exhibitions.json"];
      const [a,p,b,e] = await Promise.all(urls.map(url => fetch(url).then(r => { if(!r.ok) throw new Error(`Unable to load ${url}`); return r.json(); })));
      artworks = Array.isArray(a.artworks) ? a.artworks : [];
      artist = p || {}; buma = b || {}; exhibitions = Array.isArray(e.exhibitions) ? e.exhibitions : [];
      const featured = artworks.find(w => w.featured && w.status !== "sold" && w.image) || artworks.find(w => w.image);
      if (featured) {
        $("#hero-image").src = featured.image;
        $("#hero-image").alt = `${featured.title} — Adwin Lambert`;
        $("#hero-title").textContent = featured.title || "";
        $("#hero-meta").textContent = [featured.year,featured.dimensions].filter(Boolean).join(" · ");
      }
      $("#brand-name").textContent = (artist.display_name || "Adwin Lambert").trim().toUpperCase();
      if (artist.email) { $("#contact-email").href = `mailto:${artist.email}`; $("#contact-email").textContent = artist.email; }
      if (artist.instagram) $("#instagram-link").href = artist.instagram.startsWith("http") ? artist.instagram : `https://instagram.com/${artist.instagram.replace(/^@/,"")}`;
      const currentYear = new Date().getFullYear();
      const exhibitionYears = exhibitions.map(item => Number(item.year)).filter(year => Number.isFinite(year) && year > 0);
      const firstDocumentedYear = exhibitionYears.length ? Math.min(...exhibitionYears) : null;
      if ($("#exhibition-total")) $("#exhibition-total").textContent = exhibitions.length;
      if ($("#practice-years")) $("#practice-years").textContent = firstDocumentedYear ? `${Math.max(1, currentYear - firstDocumentedYear)}+` : "—";
      if ($("#current-year")) $("#current-year").textContent = currentYear;
      applyLanguage();
      observeReveals();
    } catch (error) {
      console.error(error);
      $("#art-grid").innerHTML = `<p class="empty-state">${lang==="id"?"Konten portofolio belum bisa dimuat. Coba muat ulang halaman.":"Portfolio content could not be loaded. Please refresh the page."}</p>`;
    }
  }

  setupFilters();
  setupNavigation();
  setupMotion();
  setupSpores();
  init();
})();
