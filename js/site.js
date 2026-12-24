function safeArray(value) {
    return Array.isArray(value) ? value : [];
  }
  
  function safeText(value, fallback = "") {
    return value ?? fallback;
  }
  
  function byId(id) {
    return document.getElementById(id);
  }
  
  function splitNameLines(name = "") {
    const parts = name.trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return ["Your", "Name"];
    return parts;
  }
  
  function getProjectById(id) {
    return safeArray(window.PROJECTS).find(project => String(project.id) === String(id));
  }
  
  function getURLParam(key) {
    const params = new URLSearchParams(window.location.search);
    return params.get(key);
  }
  
  function formatProjectMeta(project) {
    const bits = [project.type, project.year].filter(Boolean);
    return bits.join(" · ");
  }
  
  function titleFromSlug(slug = "") {
    return slug
      .split("-")
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
  }
  
  function getYouTubeThumb(youtubeId) {
    return `https://i.ytimg.com/vi/${youtubeId}/maxresdefault.jpg`;
  }
  
  function getHoverEmbedHTML(youtubeId, title = "Preview") {
    return `
      <iframe
        src="https://www.youtube.com/embed/${youtubeId}?autoplay=1&mute=1&controls=0&playsinline=1&rel=0&loop=1&playlist=${youtubeId}"
        title="${title}"
        allow="autoplay; fullscreen; picture-in-picture"
        allowfullscreen
        referrerpolicy="strict-origin-when-cross-origin">
      </iframe>
    `;
  }
  
  function getProjectEmbedHTML(youtubeId, title = "Project video") {
    return `
      <iframe
        src="https://www.youtube.com/embed/${youtubeId}?playsinline=1&rel=0"
        title="${title}"
        allow="autoplay; fullscreen; picture-in-picture"
        allowfullscreen
        referrerpolicy="strict-origin-when-cross-origin">
      </iframe>
    `;
  }
  
  function attachPreviewHover(scope) {
    const cards = scope.querySelectorAll(".video-card");
  
    cards.forEach(card => {
      const youtubeId = card.dataset.youtubeId;
      const videoWrap = card.querySelector(".poster-video");
      const posterImg = card.querySelector(".poster-img");
  
      if (!youtubeId || !videoWrap) return;
  
      card.addEventListener("mouseenter", () => {
        if (!videoWrap.innerHTML.trim()) {
          videoWrap.innerHTML = getHoverEmbedHTML(youtubeId, `${card.dataset.title || "Preview"} preview`);
        }
        videoWrap.classList.add("active");
        if (posterImg) posterImg.classList.add("hide");
      });
  
      card.addEventListener("mouseleave", () => {
        videoWrap.classList.remove("active");
        if (posterImg) posterImg.classList.remove("hide");
        videoWrap.innerHTML = "";
      });
    });
  }
  
  function createNav() {
    const profile = window.PROFILE || {};
    const page = document.body.dataset.page || "";
  
    const nav = document.createElement("nav");
    nav.id = "nav";
  
    nav.innerHTML = `
      <a href="index.html" class="nav-left">${safeText(profile.name, "Your Name")}</a>
      <div class="nav-right">
        <a href="work.html" class="nav-link ${page === "work" ? "cur" : ""}">Work</a>
        <a href="photos.html" class="nav-link ${page === "photos" ? "cur" : ""}">Photos</a>
        <a href="about.html" class="nav-link ${page === "about" ? "cur" : ""}">About</a>
  
        ${
          profile.instagram
            ? `<a href="${profile.instagram}" target="_blank" rel="noopener noreferrer" class="nav-link nav-icon" title="Instagram">
                <svg viewBox="0 0 24 24"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/></svg>
              </a>`
            : ""
        }
  
        ${
          profile.email
            ? `<a href="mailto:${profile.email}" class="nav-link nav-icon" title="Email">
                <svg viewBox="0 0 24 24"><path d="M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z"/></svg>
              </a>`
            : ""
        }
      </div>
    `;
  
    document.body.prepend(nav);
  }
  
  function setupReveal() {
    const revealEls = document.querySelectorAll(".reveal");
    if (!revealEls.length) return;
  
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry, index) => {
        if (entry.isIntersecting) {
          setTimeout(() => {
            entry.target.classList.add("in");
          }, index * 70);
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
  
    revealEls.forEach(el => observer.observe(el));
  }
  
  function renderProjectCard(project, index, featuredMode = false) {
    const thumb = project.coverImage || (project.youtubeId ? getYouTubeThumb(project.youtubeId) : "");
  
    return `
      <a href="project.html?id=${project.id}"
         class="poster-card video-card reveal"
         data-youtube-id="${safeText(project.youtubeId, "")}"
         data-title="${safeText(project.title, "Project")}">
        <div class="poster-img" style="background-image:url('${thumb}')"></div>
  
        ${
          project.youtubeId
            ? `<div class="poster-video"></div>`
            : ""
        }
  
        <div class="poster-caption">
          <div class="poster-title">${safeText(project.title)}</div>
          <div class="poster-meta">${formatProjectMeta(project)}</div>
        </div>
  
        <div class="poster-arrow">↗</div>
      </a>
    `;
  }
  
  function getHomeProject(projectId) {
    return projectId ? getProjectById(projectId) : null;
  }

  function resolveHeroSlide(slide) {
    if (slide.type !== "project") {
      return {
        ...slide,
        meta: safeText(slide.meta, "Showreel"),
        href: safeText(slide.href, "work.html"),
        cta: safeText(slide.cta, "View work ↗")
      };
    }

    const project = getHomeProject(slide.projectId);
    if (!project) return null;

    return {
      ...slide,
      title: safeText(project.title, "Project"),
      meta: formatProjectMeta(project),
      href: `project.html?id=${project.id}`,
      cta: "View project ↗"
    };
  }

  function renderHeroSlide(slide, index) {
    const theme = slide.textTheme === "dark" ? "dark" : "light";
    const overlayStrength = Number.isFinite(slide.overlayStrength) ? slide.overlayStrength : 0.12;

    return `
      <article
        class="home-carousel-slide theme-${theme} ${index === 0 ? "active" : ""}"
        data-slide-index="${index}"
        data-text-theme="${theme}"
        style="--hero-overlay-strength:${overlayStrength}"
        aria-hidden="${index === 0 ? "false" : "true"}">
        <div class="home-carousel-media">
          ${slide.previewVideo ? `
            <video
              class="home-carousel-video"
              data-src="${slide.previewVideo}"
              poster="${safeText(slide.poster, "")}"
              muted autoplay loop playsinline preload="none"
              tabindex="-1" aria-hidden="true"></video>
          ` : `
            <img src="${safeText(slide.poster, "")}" alt="" fetchpriority="${index === 0 ? "high" : "auto"}">
          `}
        </div>
        <div class="home-carousel-overlay" aria-hidden="true"></div>
        <div class="home-carousel-copy">
          <h1>${safeText(slide.title, "Featured work")}</h1>
          <p>${safeText(slide.meta, "")}</p>
          <a href="${slide.href}" draggable="false">${slide.cta}</a>
        </div>
      </article>
    `;
  }

  function setupHeroCarousel(slidesData) {
    const root = byId("home-carousel");
    const track = byId("home-carousel-track");
    const slides = [...track.querySelectorAll(".home-carousel-slide")];
    const counter = byId("home-carousel-counter");
    const previous = byId("hero-prev");
    const next = byId("hero-next");
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let current = 0;
    let pointerStart = null;
    let suppressClick = false;
    let carouselInView = true;

    function prepareVideo(video) {
      if (!video || video.src || !video.dataset.src) return;
      video.src = video.dataset.src;
      video.removeAttribute("data-src");
      video.load();
    }

    function playActiveVideo(slide) {
      const video = slide.querySelector("video");
      if (!video || reduceMotion.matches || !carouselInView) return;
      prepareVideo(video);
      const playAttempt = video.play();
      if (playAttempt) playAttempt.catch(() => {});
    }

    function activateSlide(nextIndex) {
      if (!slides.length) return;
      const normalized = (nextIndex + slides.length) % slides.length;

      slides.forEach((slide, index) => {
        const active = index === normalized;
        slide.classList.toggle("active", active);
        slide.setAttribute("aria-hidden", String(!active));
        slide.querySelectorAll("a, button").forEach(control => {
          control.tabIndex = active ? 0 : -1;
        });

        const video = slide.querySelector("video");
        if (video && !active) video.pause();
      });

      current = normalized;
      track.style.transform = `translate3d(-${current * 100}%, 0, 0)`;
      counter.textContent = `${String(current + 1).padStart(2, "0")} / ${String(slides.length).padStart(2, "0")}`;

      const theme = slidesData[current].textTheme === "dark" ? "dark" : "light";
      root.dataset.navTheme = theme;
      playActiveVideo(slides[current]);
    }

    previous.addEventListener("click", () => activateSlide(current - 1));
    next.addEventListener("click", () => activateSlide(current + 1));

    document.addEventListener("keydown", event => {
      const target = event.target;
      const isTyping = target instanceof Element && (
        target.matches("input, textarea, select") || target.isContentEditable
      );
      const bounds = root.getBoundingClientRect();
      const carouselVisible = bounds.bottom > 0 && bounds.top < window.innerHeight;
      if (isTyping || !carouselVisible) return;

      if (event.key === "ArrowLeft") {
        event.preventDefault();
        activateSlide(current - 1);
      }
      if (event.key === "ArrowRight") {
        event.preventDefault();
        activateSlide(current + 1);
      }
    });

    root.addEventListener("pointerdown", event => {
      if (event.button !== 0) return;
      pointerStart = { x: event.clientX, y: event.clientY, id: event.pointerId };
      suppressClick = false;
    });

    root.addEventListener("pointermove", event => {
      if (!pointerStart || event.pointerId !== pointerStart.id) return;
      const horizontalDistance = event.clientX - pointerStart.x;
      const verticalDistance = event.clientY - pointerStart.y;
      if (Math.abs(horizontalDistance) > 10 && Math.abs(horizontalDistance) > Math.abs(verticalDistance)) {
        suppressClick = true;
      }
    });

    root.addEventListener("pointerup", event => {
      if (!pointerStart || event.pointerId !== pointerStart.id) return;
      const distance = event.clientX - pointerStart.x;
      if (Math.abs(distance) >= 52) activateSlide(current + (distance < 0 ? 1 : -1));
      pointerStart = null;
      window.setTimeout(() => { suppressClick = false; }, 0);
    });

    root.addEventListener("pointercancel", () => {
      pointerStart = null;
      suppressClick = false;
    });

    root.addEventListener("click", event => {
      if (suppressClick && event.target.closest("a")) {
        event.preventDefault();
        event.stopPropagation();
      }
    }, true);

    document.addEventListener("visibilitychange", () => {
      const video = slides[current] && slides[current].querySelector("video");
      if (!video) return;
      if (document.hidden) video.pause();
      else playActiveVideo(slides[current]);
    });

    reduceMotion.addEventListener("change", () => {
      slides.forEach(slide => slide.querySelector("video")?.pause());
      if (!reduceMotion.matches) playActiveVideo(slides[current]);
    });

    if ("IntersectionObserver" in window) {
      const visibilityObserver = new IntersectionObserver(entries => {
        carouselInView = entries[0].isIntersecting;
        const activeVideo = slides[current] && slides[current].querySelector("video");
        if (!activeVideo) return;
        if (carouselInView) playActiveVideo(slides[current]);
        else activeVideo.pause();
      }, { threshold: 0.05 });
      visibilityObserver.observe(root);
    }

    activateSlide(0);
  }

  function renderHomeAbout(home) {
    const about = home.about || {};
    const container = byId("home-about");
    container.innerHTML = `
      <div class="home-about-statement reveal">
        <div class="home-section-kicker">${safeText(about.eyebrow, "Introduction")}</div>
        <h2>${safeText(about.statement, "[PLACEHOLDER] Add your opening statement.")}</h2>
      </div>
      <div class="home-about-support reveal">
        <p>${safeText(about.copy, "[PLACEHOLDER] Add a short introduction.")}</p>
        <a href="${safeText(about.href, "about.html")}">${safeText(about.linkLabel, "About ↗")}</a>
      </div>
    `;
  }

  function setupFragmentPlayback(container) {
    const videos = [...container.querySelectorAll(".fragment-video")];
    if (!videos.length || !("IntersectionObserver" in window)) return;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        const video = entry.target;
        if (entry.isIntersecting && !reduceMotion.matches) {
          if (!video.src && video.dataset.src) {
            video.src = video.dataset.src;
            video.removeAttribute("data-src");
            video.load();
          }
          const playAttempt = video.play();
          if (playAttempt) playAttempt.catch(() => {});
        } else {
          video.pause();
        }
      });
    }, { rootMargin: "180px 0px", threshold: 0.05 });

    videos.forEach(video => observer.observe(video));
  }

  function renderFragments(home) {
    const fragments = safeArray(home.fragments);
    const grid = byId("fragments-grid");
    grid.innerHTML = fragments.map((fragment, index) => `
      <div class="fragment-tile ${safeText(fragment.gridClass, "")}">
        <video
          class="fragment-video"
          data-src="${safeText(fragment.src, "")}"
          poster="${safeText(fragment.poster, "")}"
          muted loop playsinline preload="none"
          tabindex="-1" aria-hidden="true"></video>
        <span class="sr-only">Decorative fragment ${index + 1}</span>
      </div>
    `).join("");
    setupFragmentPlayback(grid);
  }

  function resolveShortFormItem(item) {
    const project = getHomeProject(item.projectId);
    if (!project) return { ...item };
    return {
      ...item,
      title: safeText(item.title || project.title, "Short form"),
      year: safeText(item.year || project.year, ""),
      type: safeText(item.type, "Short Form"),
      href: safeText(item.href, `project.html?id=${project.id}`)
    };
  }

  function setupShortFormPreviews(container) {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    container.querySelectorAll(".short-form-card").forEach(card => {
      const video = card.querySelector("video");
      if (!video) return;

      card.addEventListener("mouseenter", () => {
        if (!video.src && video.dataset.src) {
          video.src = video.dataset.src;
          video.removeAttribute("data-src");
          video.load();
        }
        const playAttempt = video.play();
        if (playAttempt) playAttempt.catch(() => {});
      });
      card.addEventListener("mouseleave", () => video.pause());
      card.addEventListener("focusin", () => {
        if (video.src) video.play().catch(() => {});
      });
      card.addEventListener("focusout", () => video.pause());
    });
  }

  function renderShortForm(home) {
    const rail = byId("short-form-rail");
    const items = safeArray(home.shortForm).map(resolveShortFormItem);
    rail.innerHTML = items.map(item => `
      <a class="short-form-card" href="${safeText(item.href, "work.html")}">
        <div class="short-form-media">
          <img src="${safeText(item.poster, "")}" alt="" loading="lazy">
          ${item.previewVideo ? `
            <video data-src="${item.previewVideo}" muted loop playsinline preload="none" tabindex="-1" aria-hidden="true"></video>
          ` : ""}
        </div>
        <div class="short-form-title">${safeText(item.title, "[PLACEHOLDER] Video name")}</div>
        <div class="short-form-meta">${[item.year, item.type].filter(Boolean).join(" · ")}</div>
      </a>
    `).join("");
    setupShortFormPreviews(rail);
  }

  function resolveFeaturedPhoto(item) {
    if (!item.photoId) return item;
    const photo = safeArray(window.PHOTOS).find(candidate => String(candidate.id) === String(item.photoId));
    return photo ? { ...photo, ...item } : item;
  }

  function renderHomePhotography(home) {
    const grid = byId("home-photo-grid");
    const photos = safeArray(home.featuredPhotos).map(resolveFeaturedPhoto);
    grid.innerHTML = photos.map(photo => `
      <figure class="home-photo-item ${safeText(photo.gridClass, "")} reveal">
        <img src="${safeText(photo.image, "")}" alt="${safeText(photo.alt || photo.title, "Selected photograph")}" loading="lazy">
      </figure>
    `).join("");
  }

  function renderHomeContact(home) {
    const profile = window.PROFILE || {};
    const contact = home.contact || {};
    const container = byId("home-contact");
    if (contact.backgroundImage) {
      container.style.backgroundImage = `url('${contact.backgroundImage}')`;
      container.classList.add("has-background");
    }

    const socialItems = [
      ["Instagram", profile.instagram],
      ["YouTube", contact.youtube],
      ["Vimeo", contact.vimeo]
    ];

    container.innerHTML = `
      <div class="home-contact-inner">
        <div class="home-contact-copy reveal">
          <div class="home-section-kicker">${safeText(contact.eyebrow, "Contact")}</div>
          <h2>${safeText(contact.statement, "[PLACEHOLDER] Add a closing statement.")}</h2>
        </div>
        <div class="home-contact-details reveal">
          ${profile.email ? `<a class="home-contact-email" href="mailto:${profile.email}">${profile.email}</a>` : ""}
          <div class="home-contact-socials">
            ${socialItems.map(([label, href]) => href
              ? `<a href="${href}" target="_blank" rel="noopener noreferrer">${label} ↗</a>`
              : `<span>${label} <small>[add URL]</small></span>`
            ).join("")}
          </div>
        </div>
        <div class="home-contact-footer">
          <span>© ${new Date().getFullYear()} ${safeText(profile.name, "Portfolio")}</span>
          <a href="#home-carousel">Back to top ↑</a>
        </div>
      </div>
    `;
  }

  function setupHomeNavTheme() {
    const themedSections = [...document.querySelectorAll(".home-v1 > [data-nav-theme]")];
    let ticking = false;

    function updateTheme() {
      const sampleY = Math.min(48, window.innerHeight / 2);
      const activeSection = themedSections.find(section => {
        const bounds = section.getBoundingClientRect();
        return bounds.top <= sampleY && bounds.bottom > sampleY;
      });
      if (activeSection) document.body.dataset.navTheme = activeSection.dataset.navTheme;
      ticking = false;
    }

    window.addEventListener("scroll", () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(updateTheme);
    }, { passive: true });
    updateTheme();
  }

  function renderHome() {
    const home = window.HOME || {};
    const slides = safeArray(home.heroSlides).map(resolveHeroSlide).filter(Boolean);
    const track = byId("home-carousel-track");

    if (slides.length) {
      track.innerHTML = slides.map(renderHeroSlide).join("");
      setupHeroCarousel(slides);
    } else {
      track.innerHTML = `<div class="empty-state">Add homepage hero slides in <strong>home.js</strong>.</div>`;
    }

    renderHomeAbout(home);
    renderFragments(home);
    renderShortForm(home);
    renderHomePhotography(home);
    renderHomeContact(home);
    setupHomeNavTheme();
  }
  
  function getUniqueCategories() {
    const projects = safeArray(window.PROJECTS);
    const cats = projects.map(p => p.category).filter(Boolean);
    return [...new Set(cats)];
  }
  
  function renderWorkFilters() {
    const filtersWrap = byId("filters");
    const categories = getUniqueCategories();
  
    filtersWrap.innerHTML = `
      <button class="filter-btn active" data-filter="all">All</button>
      ${categories.map(cat => `
        <button class="filter-btn" data-filter="${cat}">${titleFromSlug(cat)}</button>
      `).join("")}
    `;
  
    filtersWrap.addEventListener("click", (e) => {
      const btn = e.target.closest(".filter-btn");
      if (!btn) return;
  
      filtersWrap.querySelectorAll(".filter-btn").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
  
      renderProjectsGrid(btn.dataset.filter);
    });
  }
  
  function renderProjectsGrid(filter = "all") {
    const grid = byId("poster-grid");
    const projects = safeArray(window.PROJECTS);
    const filtered = filter === "all"
      ? projects
      : projects.filter(project => project.category === filter);
  
    if (!filtered.length) {
      grid.innerHTML = `<div class="empty-state">No projects found for this category yet.</div>`;
      return;
    }
  
    grid.innerHTML = filtered
      .map((project, index) => renderProjectCard(project, index, filter === "all"))
      .join("");
  
    attachPreviewHover(grid);
    setupReveal();
  }
  
  function renderWork() {
    renderWorkFilters();
    renderProjectsGrid("all");
  }
  
  function renderProjectPage() {
    const projectId = getURLParam("id");
    const project = getProjectById(projectId);
    const container = byId("project-root");
  
    if (!project) {
      container.innerHTML = `
        <div class="container">
          <div class="empty-state">
            Project not found. Check the <strong>id</strong> in the URL and your <strong>projects.js</strong>.
          </div>
        </div>
      `;
      return;
    }
  
    const credits = project.credits || {};
    const gallery = safeArray(project.gallery);
  
    const infoRows = [
      ["Type", project.type],
      ["Year", project.year],
      ["Role", project.role],
      ["Client", project.client],
      ["Duration", project.duration],
      ["Location", project.location]
    ].filter(([, value]) => value);
  
    Object.entries(credits).forEach(([key, value]) => {
      if (!value) return;
      infoRows.push([titleFromSlug(key), value]);
    });
  
    const videoEmbed = project.youtubeId
      ? getProjectEmbedHTML(project.youtubeId, safeText(project.title))
      : `
        <div class="empty-state" style="color:#fff;padding:2rem;">
          Add a <strong>youtubeId</strong> in <strong>projects.js</strong>.
        </div>
      `;
  
    container.innerHTML = `
      <div class="container">
        <div class="project-layout">
          <div>
            <div class="project-video-wrap reveal">
              ${videoEmbed}
            </div>
  
            ${
              gallery.length
                ? `<div class="project-gallery">
                    ${gallery.map(item => `
                      <div class="project-gallery-item reveal">
                        <img src="${item}" alt="${safeText(project.title)} still">
                      </div>
                    `).join("")}
                  </div>`
                : ""
            }
          </div>
  
          <aside class="project-side reveal">
            <div class="project-kicker">${safeText(project.category ? titleFromSlug(project.category) : project.type, "Project")}</div>
            <h1>${safeText(project.title)}</h1>
            <div class="project-meta">${formatProjectMeta(project)}</div>
            <div class="project-desc">${safeText(project.synopsis || project.description || "")}</div>
  
            <div class="project-info-list">
              ${infoRows.map(([key, value]) => `
                <div class="info-row">
                  <div class="info-key">${key}</div>
                  <div class="info-value">${value}</div>
                </div>
              `).join("")}
            </div>
          </aside>
        </div>
      </div>
    `;
  
    document.title = `${safeText(project.title)} — ${safeText((window.PROFILE || {}).name, "Portfolio")}`;
    setupReveal();
  }
  
  function renderPhotos() {
    const photos = safeArray(window.PHOTOS);
    const grid = byId("photo-grid");
  
    if (!photos.length) {
      grid.innerHTML = `<div class="empty-state">Add photo objects in <strong>photos.js</strong> and they’ll appear here.</div>`;
      return;
    }
  
    grid.innerHTML = photos.map((photo, index) => `
      <figure class="photo-card ${index === 0 ? "large" : ""} reveal">
        <img src="${safeText(photo.image, "")}" alt="${safeText(photo.alt || photo.title || "Photo")}">
        ${photo.title ? `<figcaption>${photo.title}</figcaption>` : ""}
      </figure>
    `).join("");
  
    setupReveal();
  }
  
  function renderAbout() {
    const profile = window.PROFILE || {};
    const stats = safeArray(profile.stats);
    const skills = safeArray(profile.skills);
    const slides = safeArray(profile.aboutHeroSlides);
  
    byId("about-name").innerHTML = splitNameLines(safeText(profile.name, "Your Name"))
      .map(line => `<span class="about-name-line">${line}</span>`)
      .join("");
  
    byId("about-role").textContent = safeText(profile.subtitle || profile.title, "Filmmaker");
    byId("about-intro").textContent = safeText(profile.aboutIntro || profile.intro, "");
    byId("about-text").textContent = safeText(profile.aboutBody || "", "");
  
    const aboutPhoto = byId("about-photo");
    if (aboutPhoto) {
      aboutPhoto.src = safeText(profile.profileImage || profile.heroImage, "");
      aboutPhoto.alt = safeText(profile.name, "Profile image");
    }
  
    const slidesWrap = byId("about-hero-slides");
    if (slidesWrap) {
      const slideImages = slides.length ? slides : [safeText(profile.profileImage || profile.heroImage, "")];
  
      slidesWrap.innerHTML = slideImages.map((src, index) => `
        <div class="about-hero-slide ${index === 0 ? "active" : ""}" style="background-image:url('${src}')"></div>
      `).join("");
  
      const slideEls = slidesWrap.querySelectorAll(".about-hero-slide");
      let current = 0;
  
      if (slideEls.length > 1) {
        setInterval(() => {
          slideEls[current].classList.remove("active");
          current = (current + 1) % slideEls.length;
          slideEls[current].classList.add("active");
        }, 3200);
      }
    }
  
    const statsWrap = byId("about-stats");
    statsWrap.innerHTML = stats.map(stat => `
      <div class="stat-item reveal">
        <div class="stat-num">${safeText(stat.number, "")}</div>
        <div class="stat-label">${safeText(stat.label, "")}</div>
      </div>
    `).join("");
  
    const skillsWrap = byId("skills-wrap");
    skillsWrap.innerHTML = skills.map(skill => `
      <div class="skill-tag">${skill}</div>
    `).join("");
  
    setupReveal();
  }
  
  function initPage() {
    createNav();
  
    const page = document.body.dataset.page;
  
    if (page === "home") renderHome();
    if (page === "work") renderWork();
    if (page === "project") renderProjectPage();
    if (page === "photos") renderPhotos();
    if (page === "about") renderAbout();
  
    setupReveal();
  }
  
  document.addEventListener("DOMContentLoaded", initPage);
