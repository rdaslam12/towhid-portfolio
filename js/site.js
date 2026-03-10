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
  
  function renderHome() {
    const profile = window.PROFILE || {};
    const projects = safeArray(window.PROJECTS);
    const featured = projects.filter(p => p.featured).slice(0, 3);
    const fallbackFeatured = featured.length ? featured : projects.slice(0, 3);
  
    byId("hero-kicker").textContent = safeText(profile.title, "Filmmaker");
    byId("hero-title").innerHTML = splitNameLines(safeText(profile.name, "Your Name"))
      .map(line => `<span>${line}</span>`)
      .join("<br>");
    byId("hero-subtitle").textContent = safeText(profile.subtitle, "");
    byId("hero-intro").textContent = safeText(profile.intro, "");
    const heroImageEl = byId("home-hero-image");
    if (heroImageEl) {
    heroImageEl.src = safeText(profile.heroImage || profile.profileImage, "");
    heroImageEl.alt = safeText(profile.name, "Profile image");
    }
  
    const featuredGrid = byId("featured-grid");
  
    if (!fallbackFeatured.length) {
      featuredGrid.innerHTML = `<div class="empty-state">Add some projects in <strong>projects.js</strong> and they will appear here.</div>`;
      return;
    }
  
    featuredGrid.innerHTML = fallbackFeatured
      .map((project, index) => renderProjectCard(project, index, true))
      .join("");
  
    attachPreviewHover(featuredGrid);
    setupReveal();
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