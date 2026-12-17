/**
 * Lógica principal del portafolio (ES6+ puro).
 * Coordina:
 * 1. Sistema bilingüe dinámico (ES por defecto / EN opcional) + localStorage.
 * 2. Selector de tema (Dark Mode por defecto / Light Mode opcional) + localStorage.
 * 3. Renderizado dinámico de proyectos visibles desde `PROJECTS` (js/projects.js).
 * 4. Paleta de comandos sincronizada (Ctrl+K / Cmd+K) con filtro y navegación por teclado.
 */
(() => {
  'use strict';

  const STORAGE_KEYS = {
    lang: 'portfolio-lang',
    theme: 'portfolio-theme',
  };

  const state = {
    lang: getStoredValue(STORAGE_KEYS.lang, ['es', 'en'], 'es'),
    theme: getStoredValue(STORAGE_KEYS.theme, ['dark', 'light'], 'dark'),
    activeFilter: 'all',
    activeTerminalCmd: 'whoami',
    cardModes: new Map(),
    galleryIndexes: new Map(),
    expandedDetails: new Set(),
    lightbox: {
      projectId: null,
      index: 0,
    },
    paletteIndex: 0,
  };

  const dom = {
    langToggle: document.getElementById('lang-toggle'),
    langIndicators: document.querySelectorAll('[data-lang-indicator]'),
    themeToggle: document.getElementById('theme-toggle'),
    heroSystemsCount: document.getElementById('hero-systems-count'),
    terminalOutput: document.getElementById('hero-terminal-output'),
    terminalButtons: document.querySelectorAll('[data-term-cmd]'),
    filterButtons: document.querySelectorAll('[data-filter-category]'),
    projectsGrid: document.querySelector('[data-projects-grid]'),
    paletteDialog: document.getElementById('command-palette'),
    paletteInput: document.getElementById('cmd-palette-input'),
    paletteList: document.getElementById('cmd-palette-list'),
    lightboxDialog: document.getElementById('gallery-lightbox'),
    lightboxTitle: document.getElementById('lightbox-title'),
    lightboxCounter: document.getElementById('lightbox-counter'),
    lightboxCaption: document.getElementById('lightbox-caption'),
    lightboxImage: document.getElementById('lightbox-image'),
    lightboxFallback: document.getElementById('lightbox-fallback'),
  };

  /**
   * Lee una preferencia persistida validando los valores permitidos.
   */
  function getStoredValue(key, allowedValues, fallback) {
    try {
      const value = localStorage.getItem(key);
      return allowedValues.includes(value) ? value : fallback;
    } catch {
      return fallback;
    }
  }

  /**
   * Persiste una preferencia en localStorage de forma segura.
   */
  function setStoredValue(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch {
      // Ignora errores si el almacenamiento está bloqueado
    }
  }

  /**
   * Resuelve una ruta de traducción tipo 'hero.title' para el idioma activo.
   */
  function t(path, lang = state.lang) {
    const dictionary = TRANSLATIONS[lang] || TRANSLATIONS.es;
    const resolved = path.split('.').reduce((acc, part) => (acc && acc[part] !== undefined ? acc[part] : undefined), dictionary);
    if (resolved !== undefined) return resolved;

    return path.split('.').reduce((acc, part) => (acc && acc[part] !== undefined ? acc[part] : undefined), TRANSLATIONS.es) ?? path;
  }

  /**
   * Devuelve un texto localizado desde un objeto `{ es, en }` o cadena directa.
   */
  function pickLocalized(value, lang = state.lang) {
    if (value && typeof value === 'object') {
      return value[lang] ?? value.es ?? value.en ?? '';
    }
    return value ?? '';
  }

  /**
   * Escapa HTML para interpolar datos de forma segura en plantillas DOM.
   */
  function escapeHtml(raw) {
    return String(raw)
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
      .replaceAll("'", '&#39;');
  }

  /* ========================================================================
     1. Sistema de Tema (Dark Mode por defecto / Light Mode opcional)
     ======================================================================== */

  function applyTheme(theme) {
    state.theme = theme === 'light' ? 'light' : 'dark';
    setStoredValue(STORAGE_KEYS.theme, state.theme);

    if (state.theme === 'light') {
      document.documentElement.setAttribute('data-theme', 'light');
    } else {
      document.documentElement.removeAttribute('data-theme');
    }

    updateThemeToggleUI();
  }

  function updateThemeToggleUI() {
    if (!dom.themeToggle) return;
    const isLight = state.theme === 'light';
    dom.themeToggle.setAttribute('aria-pressed', String(isLight));
    dom.themeToggle.setAttribute(
      'aria-label',
      isLight ? t('nav.themeToDarkAria') : t('nav.themeToLightAria')
    );
  }

  function toggleTheme() {
    applyTheme(state.theme === 'dark' ? 'light' : 'dark');
    renderPaletteCommands();
  }

  /* ========================================================================
     2. Sistema Bilingüe Dinámico (Español por defecto / Inglés opcional)
     ======================================================================== */

  function applyLanguage(lang) {
    state.lang = lang === 'en' ? 'en' : 'es';
    setStoredValue(STORAGE_KEYS.lang, state.lang);

    document.documentElement.lang = state.lang;
    document.title = t('meta.title');

    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      el.textContent = t(key);
    });

    document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
      const key = el.getAttribute('data-i18n-placeholder');
      el.setAttribute('placeholder', t(key));
    });

    document.querySelectorAll('[data-i18n-aria]').forEach((el) => {
      const key = el.getAttribute('data-i18n-aria');
      el.setAttribute('aria-label', t(key));
    });

    dom.langIndicators.forEach((indicator) => {
      const isCurrent = indicator.getAttribute('data-lang-indicator') === state.lang;
      indicator.classList.toggle('is-active', isCurrent);
    });

    updateThemeToggleUI();
    updateHeroSystemsCount();
    renderTerminal(state.activeTerminalCmd);
    renderProjects();
    renderPaletteCommands();
    if (dom.lightboxDialog?.open) {
      updateLightboxView();
    }
  }

  function toggleLanguage() {
    applyLanguage(state.lang === 'es' ? 'en' : 'es');
  }

  function updateHeroSystemsCount() {
    if (!dom.heroSystemsCount) return;
    const visibleCount = PROJECTS.filter((project) => project.visible === true).length;
    const suffixKey = visibleCount === 1 ? 'hero.metaSystemsSingular' : 'hero.metaSystemsPlural';
    dom.heroSystemsCount.textContent = `${visibleCount} ${t(suffixKey)}`;
  }

  /* ========================================================================
     3. Terminal Interactiva del Hero
     ======================================================================== */

  function renderTerminal(command) {
    const cmd = ['whoami', 'stack', 'status'].includes(command) ? command : 'whoami';
    state.activeTerminalCmd = cmd;

    dom.terminalButtons.forEach((btn) => {
      btn.classList.toggle('is-active', btn.getAttribute('data-term-cmd') === cmd);
    });

    if (dom.terminalOutput) {
      const lines = t(`terminal.${cmd}`);
      dom.terminalOutput.innerHTML = Array.isArray(lines) ? lines.join('') : '';
    }
  }

  /* ========================================================================
     4. Renderizado Escalable de Proyectos desde js/projects.js
     ======================================================================== */

  /**
   * Formatea identificadores técnicos clave dentro de un texto previamente escapado.
   */
  function formatInlineCode(escapedText) {
    return escapedText.replace(
      /(POST \/api\/analizar-mensaje|\/salud|diagnostico\.js|practica_guiada\.js|revisar_mensaje\.js|trivia_segura\.js|resultado_final\.js|verificar_mvp\.py|datos\.js|writeBatch|SheetJS|sessionStorage|textContent|escapar\(\))/g,
      '<code class="inline-code">$1</code>'
    );
  }

  function renderPanelBullets(bullets, iconName, accentClass) {
    if (!Array.isArray(bullets) || bullets.length === 0) return '';
    const itemsHtml = bullets
      .map((item) => {
        const formatted = formatInlineCode(escapeHtml(item));
        return `
          <li class="panel-bullet-item">
            <span class="material-symbols-outlined icon-16 panel-bullet-icon ${accentClass}" aria-hidden="true">${escapeHtml(iconName)}</span>
            <span>${formatted}</span>
          </li>
        `;
      })
      .join('');
    return `<ul class="panel-bullets">${itemsHtml}</ul>`;
  }

  function renderGalleryViewer(project, lang) {
    const gallery = project.media?.gallery;
    if (!Array.isArray(gallery) || gallery.length === 0) return '';

    const total = gallery.length;
    const currentIndex = Math.max(0, Math.min(state.galleryIndexes.get(project.id) ?? 0, total - 1));
    state.galleryIndexes.set(project.id, currentIndex);

    const src = gallery[currentIndex];
    const baseAlt = pickLocalized(project.media?.alt, lang) || pickLocalized(project.title, lang);
    const screenLabel = `${t('projects.gallery.screenLabel')} ${currentIndex + 1} / ${total}`;

    return `
      <div class="gallery-viewer" data-gallery-viewer="${escapeHtml(project.id)}">
        <div class="gallery-stage">
          <button
            type="button"
            class="gallery-image-trigger"
            data-open-gallery="${escapeHtml(project.id)}"
            aria-label="${escapeHtml(t('projects.gallery.expandBtn'))} — ${escapeHtml(screenLabel)}"
          >
            <img
              src="${escapeHtml(src)}"
              alt="${escapeHtml(baseAlt)} (${escapeHtml(screenLabel)})"
              class="gallery-image"
              data-gallery-img
              loading="lazy"
            >
            <div class="gallery-fallback" data-gallery-fallback hidden>
              <span class="material-symbols-outlined icon-24 text-accent-secondary" aria-hidden="true">image_not_supported</span>
              <span class="font-mono text-xs text-primary-ink">${escapeHtml(t('projects.gallery.fallbackTitle'))}</span>
              <span class="text-xs text-secondary-ink">${escapeHtml(t('projects.gallery.fallbackHint'))}</span>
            </div>
          </button>
        </div>

        <div class="gallery-controls">
          <div class="gallery-nav-group">
            <button
              type="button"
              class="gallery-nav-btn"
              data-gallery-prev="${escapeHtml(project.id)}"
              aria-label="${escapeHtml(t('projects.gallery.prevAria'))}"
            >
              <span class="material-symbols-outlined icon-16" aria-hidden="true">chevron_left</span>
            </button>
            <span class="gallery-counter tabular-nums" data-gallery-counter>${currentIndex + 1} / ${total}</span>
            <button
              type="button"
              class="gallery-nav-btn"
              data-gallery-next="${escapeHtml(project.id)}"
              aria-label="${escapeHtml(t('projects.gallery.nextAria'))}"
            >
              <span class="material-symbols-outlined icon-16" aria-hidden="true">chevron_right</span>
            </button>
          </div>

          <button
            type="button"
            class="gallery-expand-btn"
            data-open-gallery="${escapeHtml(project.id)}"
          >
            <span class="material-symbols-outlined icon-14" aria-hidden="true">zoom_in</span>
            <span>${escapeHtml(t('projects.gallery.expandBtn'))}</span>
          </button>
        </div>
      </div>
    `;
  }

  function renderCollapsibleDetails(project, lang) {
    const groups = pickLocalized(project.media?.uxPreview?.collapsibleDetails, lang);
    if (!project.collapsible || !Array.isArray(groups) || groups.length === 0) {
      return '';
    }

    const isExpanded = state.expandedDetails.has(project.id);
    const btnLabel = isExpanded ? t('projects.card.hideDetails') : t('projects.card.showDetails');

    const groupsHtml = groups
      .map((group) => `
        <section class="flow-detail-card">
          <h4 class="flow-detail-title">${escapeHtml(group.heading)}</h4>
          ${renderPanelBullets(group.items, 'check_circle', 'text-accent-primary')}
        </section>
      `)
      .join('');

    return `
      <div class="flow-toggle-row">
        <button
          type="button"
          class="flow-toggle-btn"
          data-toggle-details="${escapeHtml(project.id)}"
          aria-expanded="${isExpanded ? 'true' : 'false'}"
        >
          <span data-details-label>${escapeHtml(btnLabel)}</span>
          <span class="material-symbols-outlined icon-16 flow-toggle-chevron" aria-hidden="true">expand_more</span>
        </button>
      </div>
      <div class="flow-details-panel" data-details-panel="${escapeHtml(project.id)}" ${isExpanded ? '' : 'hidden'}>
        <div class="flow-details-grid">${groupsHtml}</div>
      </div>
    `;
  }

  function renderUxPanel(project, lang) {
    const media = project.media || {};
    const ux = media.uxPreview || {};
    const bullets = pickLocalized(ux.bullets, lang);
    const hasGallery = Array.isArray(media.gallery) && media.gallery.length > 0;

    if (hasGallery) {
      return `
        <div class="panel-header">
          <span class="font-mono text-xs text-primary-ink">${escapeHtml(pickLocalized(ux.headerLeft || project.title, lang))}</span>
          <span class="panel-badge panel-badge-primary">${escapeHtml(pickLocalized(ux.badge, lang) || project.year || '')}</span>
        </div>
        ${renderGalleryViewer(project, lang)}
        ${renderPanelBullets(bullets, 'check_circle', 'text-accent-primary')}
        ${renderCollapsibleDetails(project, lang)}
      `;
    }

    if (media.image) {
      const alt = escapeHtml(pickLocalized(media.alt, lang) || pickLocalized(project.title, lang));
      return `
        <div class="panel-header">
          <span class="font-mono text-xs text-primary-ink">${escapeHtml(pickLocalized(ux.headerLeft || project.title, lang))}</span>
          <span class="panel-badge panel-badge-primary">${escapeHtml(pickLocalized(ux.badge, lang) || project.year || '')}</span>
        </div>
        <img src="${escapeHtml(media.image)}" alt="${alt}" class="project-media-img" loading="lazy">
        ${renderPanelBullets(bullets, 'check_circle', 'text-accent-primary')}
      `;
    }

    return `
      <div class="panel-header">
        <span class="font-mono text-xs text-primary-ink">${escapeHtml(pickLocalized(ux.headerLeft, lang))}</span>
        <span class="panel-badge panel-badge-primary">${escapeHtml(pickLocalized(ux.badge, lang))}</span>
      </div>
      ${renderPanelBullets(bullets, 'check_circle', 'text-accent-primary')}
    `;
  }

  function renderArchPanel(project, lang) {
    const arch = project.media?.archPreview || {};
    const bullets = pickLocalized(arch.bullets, lang);
    const nodes = Array.isArray(arch.nodes) ? arch.nodes : [];
    const nodesHtml = nodes.length > 0
      ? `<div class="arch-pipeline">${nodes
          .map((node, index) => {
            const highlightClass =
              node.highlight === 'primary'
                ? 'arch-node-primary'
                : node.highlight === 'secondary'
                  ? 'arch-node-secondary'
                  : '';
            const arrow = index < nodes.length - 1
              ? '<span class="material-symbols-outlined icon-16 text-accent-secondary" aria-hidden="true">arrow_forward</span>'
              : '';
            return `<div class="arch-node ${highlightClass}">${escapeHtml(node.label)}</div>${arrow}`;
          })
          .join('')}</div>`
      : '';

    return `
      <div class="panel-header">
        <span class="font-mono text-xs text-accent-secondary">${escapeHtml(pickLocalized(arch.headerLeft, lang))}</span>
        <span class="font-mono text-xs text-secondary-ink tabular-nums">${escapeHtml(pickLocalized(arch.headerRight, lang))}</span>
      </div>
      ${nodesHtml}
      ${renderPanelBullets(bullets, 'terminal', 'text-accent-secondary')}
    `;
  }

  function renderCardFooter(project) {
    const demoHref = (project.demoUrl || project.liveUrl || '').trim();
    const repoHref = (project.repoUrl || '').trim();
    const presentationHref = (project.presentationUrl || '').trim();
    const galleryCount = Array.isArray(project.media?.gallery) ? project.media.gallery.length : 0;

    const demoButton = demoHref
      ? `<a href="${escapeHtml(demoHref)}" target="_blank" rel="noopener noreferrer" class="btn btn-primary">
          <span>${escapeHtml(t('projects.card.demoBtn'))}</span>
          <span class="material-symbols-outlined icon-16" aria-hidden="true">open_in_new</span>
        </a>`
      : galleryCount > 0
        ? `<button type="button" class="btn btn-primary" data-open-gallery="${escapeHtml(project.id)}">
            <span class="material-symbols-outlined icon-16" aria-hidden="true">photo_library</span>
            <span>${escapeHtml(t('projects.gallery.openGalleryBtn'))} (${galleryCount})</span>
          </button>`
        : '';

    const privateBadge = project.repoPrivate
      ? `<span class="repo-private-pill" title="${escapeHtml(t('projects.card.repoPrivate'))}">
          <span class="material-symbols-outlined icon-14" aria-hidden="true">lock</span>
          <span>${escapeHtml(t('projects.card.repoPrivate'))}</span>
        </span>`
      : '';

    const repoButton = repoHref
      ? `<a href="${escapeHtml(repoHref)}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary">
          <span class="material-symbols-outlined icon-16" aria-hidden="true">code</span>
          <span>${escapeHtml(t('projects.card.sourceCode'))}</span>
          ${privateBadge}
        </a>`
      : `<button type="button" disabled aria-disabled="true" class="btn btn-secondary btn-disabled">
          <span class="material-symbols-outlined icon-16" aria-hidden="true">code</span>
          <span>${escapeHtml(t('projects.card.sourceCode'))} · ${escapeHtml(t('projects.card.comingSoon'))}</span>
        </button>`;

    const presentationButton = presentationHref
      ? `<a href="${escapeHtml(presentationHref)}" target="_blank" rel="noopener noreferrer" class="btn btn-ghost">
          <span class="material-symbols-outlined icon-16" aria-hidden="true">slideshow</span>
          <span>${escapeHtml(t('projects.card.presentationBtn'))}</span>
        </a>`
      : `<button type="button" disabled aria-disabled="true" class="btn btn-ghost btn-disabled">
          <span class="material-symbols-outlined icon-16" aria-hidden="true">slideshow</span>
          <span>${escapeHtml(t('projects.card.presentationBtn'))} · ${escapeHtml(t('projects.card.comingSoon'))}</span>
        </button>`;

    return `${demoButton}${repoButton}${presentationButton}`;
  }

  function createProjectCardHtml(project) {
    const lang = state.lang;
    const activeTab = state.cardModes.get(project.id) || 'ux';
    const isUx = activeTab === 'ux';
    const eyebrowClass = project.accent === 'secondary' ? 'text-accent-secondary' : 'text-accent-primary';
    const title = escapeHtml(pickLocalized(project.title, lang));
    const categoryLabel = escapeHtml(pickLocalized(project.categoryLabel, lang));
    const summary = escapeHtml(pickLocalized(project.summary, lang));
    const logoSrc = (project.logo || '').trim();
    const logoHtml = logoSrc
      ? `<div class="project-logo-banner">
          <img src="${escapeHtml(logoSrc)}" alt="${title}" class="project-logo-img" data-project-logo loading="lazy">
        </div>`
      : '';
    const stackHtml = (project.stack || [])
      .map((tech) => `<span class="tech-tag">${escapeHtml(tech)}</span>`)
      .join('');

    return `
      <article class="spotlight-card project-card" data-project-id="${escapeHtml(project.id)}" data-category="${escapeHtml(project.category)}">
        <div class="project-card-body">
          <header class="project-card-header">
            <span class="project-eyebrow ${eyebrowClass}">${categoryLabel}</span>
            ${logoHtml}
            <h3 class="project-title">${title}</h3>
          </header>

          <div data-project-tabs="${escapeHtml(project.id)}">
            <div role="tablist" aria-label="${escapeHtml(t('projects.tabs.tablistAriaPrefix'))} ${title}" class="project-tablist">
              <button
                type="button"
                role="tab"
                class="project-tab"
                aria-selected="${isUx ? 'true' : 'false'}"
                data-tab-target="ux"
              >${escapeHtml(t('projects.tabs.ux'))}</button>
              <button
                type="button"
                role="tab"
                class="project-tab"
                aria-selected="${!isUx ? 'true' : 'false'}"
                data-tab-target="arch"
              >${escapeHtml(t('projects.tabs.arch'))}</button>
            </div>

            <div role="tabpanel" data-tab-panel="ux" class="project-panel" ${isUx ? '' : 'hidden'}>
              ${renderUxPanel(project, lang)}
            </div>

            <div role="tabpanel" data-tab-panel="arch" class="project-panel" ${!isUx ? '' : 'hidden'}>
              ${renderArchPanel(project, lang)}
            </div>
          </div>

          <p class="project-summary">
            <strong>${escapeHtml(t('projects.card.problemLabel'))}</strong> ${summary}
          </p>

          <div class="tag-list">${stackHtml}</div>
        </div>

        <footer class="project-footer">
          ${renderCardFooter(project)}
        </footer>
      </article>
    `;
  }

  function renderProjects() {
    if (!dom.projectsGrid) return;

    const visibleProjects = PROJECTS.filter((project) => project.visible === true);
    const filteredProjects = state.activeFilter === 'all'
      ? visibleProjects
      : visibleProjects.filter((project) =>
          Array.isArray(project.categories)
            ? project.categories.includes(state.activeFilter)
            : project.category === state.activeFilter
        );

    if (filteredProjects.length === 0) {
      dom.projectsGrid.innerHTML = `
        <div class="empty-projects-state">
          <span class="material-symbols-outlined icon-24 text-accent-secondary" aria-hidden="true">layers_clear</span>
          <h3 class="project-title">${escapeHtml(t('projects.empty.title'))}</h3>
          <p class="section-subtitle">${escapeHtml(t('projects.empty.description'))}</p>
          <button type="button" class="btn btn-secondary" data-reset-filter>
            ${escapeHtml(t('projects.empty.resetButton'))}
          </button>
        </div>
      `;
      return;
    }

    dom.projectsGrid.innerHTML = filteredProjects.map(createProjectCardHtml).join('');
  }

  function applyFilter(category) {
    state.activeFilter = category || 'all';
    dom.filterButtons.forEach((btn) => {
      const isActive = btn.getAttribute('data-filter-category') === state.activeFilter;
      btn.setAttribute('aria-pressed', String(isActive));
    });
    renderProjects();
  }

  /* ========================================================================
     5. Paleta de Comandos (Ctrl+K / Cmd+K) sincronizada con Idioma y Tema
     ======================================================================== */

  function getPaletteCommands() {
    return [
      {
        id: 'nav-projects',
        icon: 'folder_open',
        accent: 'primary',
        label: t('palette.commands.viewProjects'),
        type: t('palette.types.section'),
        run: () => scrollToSection('#projects'),
      },
      {
        id: 'nav-stack',
        icon: 'memory',
        accent: 'secondary',
        label: t('palette.commands.inspectStack'),
        type: t('palette.types.bento'),
        run: () => scrollToSection('#stack'),
      },
      {
        id: 'nav-contact',
        icon: 'mail',
        accent: 'primary',
        label: t('palette.commands.contactMe'),
        type: t('palette.types.action'),
        run: () => scrollToSection('#contact'),
      },
      {
        id: 'contact-email',
        icon: 'alternate_email',
        accent: 'primary',
        label: t('palette.commands.sendEmail'),
        type: t('palette.types.contact'),
        run: () => {
          window.location.href = 'mailto:hinkelamerth@gmail.com';
        },
      },
      {
        id: 'contact-phone',
        icon: 'call',
        accent: 'secondary',
        label: t('palette.commands.callPhone'),
        type: t('palette.types.contact'),
        run: () => {
          window.location.href = 'tel:+573137043728';
        },
      },
      {
        id: 'filter-all',
        icon: 'apps',
        accent: 'primary',
        label: t('palette.commands.filterAll'),
        type: t('palette.types.filter'),
        run: () => {
          applyFilter('all');
          scrollToSection('#projects');
        },
      },
      {
        id: 'filter-fullstack',
        icon: 'language',
        accent: 'primary',
        label: t('palette.commands.filterFullstack'),
        type: t('palette.types.filter'),
        run: () => {
          applyFilter('fullstack');
          scrollToSection('#projects');
        },
      },
      {
        id: 'filter-python',
        icon: 'terminal',
        accent: 'secondary',
        label: t('palette.commands.filterPython'),
        type: t('palette.types.filter'),
        run: () => {
          applyFilter('python');
          scrollToSection('#projects');
        },
      },
      {
        id: 'filter-ux',
        icon: 'palette',
        accent: 'primary',
        label: t('palette.commands.filterUx'),
        type: t('palette.types.filter'),
        run: () => {
          applyFilter('ux');
          scrollToSection('#projects');
        },
      },
      {
        id: 'toggle-language',
        icon: 'translate',
        accent: 'secondary',
        label: t('palette.commands.toggleLang'),
        type: `${t('palette.types.lang')} · ${state.lang.toUpperCase()}`,
        keepOpen: true,
        run: () => toggleLanguage(),
      },
      {
        id: 'toggle-theme',
        icon: state.theme === 'dark' ? 'light_mode' : 'dark_mode',
        accent: 'primary',
        label: t('palette.commands.toggleTheme'),
        type: `${t('palette.types.theme')} · ${state.theme === 'dark' ? 'Dark' : 'Light'}`,
        keepOpen: true,
        run: () => toggleTheme(),
      },
    ];
  }

  function getFilteredCommands() {
    const query = (dom.paletteInput?.value || '').trim().toLowerCase();
    const commands = getPaletteCommands();
    if (!query) return commands;
    return commands.filter(
      (cmd) =>
        cmd.label.toLowerCase().includes(query) ||
        cmd.type.toLowerCase().includes(query)
    );
  }

  function renderPaletteCommands() {
    if (!dom.paletteList) return;
    const filtered = getFilteredCommands();

    if (filtered.length === 0) {
      dom.paletteList.innerHTML = `<div class="palette-empty">${escapeHtml(t('palette.empty'))}</div>`;
      state.paletteIndex = 0;
      return;
    }

    if (state.paletteIndex >= filtered.length) {
      state.paletteIndex = 0;
    }

    dom.paletteList.innerHTML = filtered
      .map((cmd, index) => {
        const iconClass = cmd.accent === 'secondary' ? 'text-accent-secondary' : 'text-accent-primary';
        const selectedClass = index === state.paletteIndex ? 'is-selected' : '';
        return `
          <button
            type="button"
            role="option"
            aria-selected="${index === state.paletteIndex ? 'true' : 'false'}"
            class="palette-item ${selectedClass}"
            data-palette-idx="${index}"
          >
            <span class="palette-item-left">
              <span class="material-symbols-outlined icon-18 ${iconClass}" aria-hidden="true">${escapeHtml(cmd.icon)}</span>
              <span class="palette-item-label">${escapeHtml(cmd.label)}</span>
            </span>
            <span class="palette-item-type">${escapeHtml(cmd.type)}</span>
          </button>
        `;
      })
      .join('');
  }

  function executePaletteCommand(index) {
    const filtered = getFilteredCommands();
    const cmd = filtered[index];
    if (!cmd) return;
    cmd.run();
    if (!cmd.keepOpen) {
      closePalette();
    }
  }

  function openPalette() {
    if (!dom.paletteDialog || typeof dom.paletteDialog.showModal !== 'function') return;
    if (!dom.paletteDialog.open) {
      dom.paletteDialog.showModal();
    }
    if (dom.paletteInput) {
      dom.paletteInput.value = '';
      dom.paletteInput.focus();
    }
    state.paletteIndex = 0;
    renderPaletteCommands();
  }

  function closePalette() {
    if (dom.paletteDialog && dom.paletteDialog.open) {
      dom.paletteDialog.close();
    }
  }

  function scrollToSection(selector) {
    const target = document.querySelector(selector);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  }

  /* ========================================================================
     5b. Galería Interactiva en Tarjeta y Lightbox
     ======================================================================== */

  function getProjectById(projectId) {
    return PROJECTS.find((item) => item.id === projectId);
  }

  function toggleProjectDetails(projectId) {
    if (!projectId) return;
    const willExpand = !state.expandedDetails.has(projectId);
    if (willExpand) {
      state.expandedDetails.add(projectId);
    } else {
      state.expandedDetails.delete(projectId);
    }

    const escapedId = CSS.escape(projectId);
    const btn = dom.projectsGrid?.querySelector(`[data-toggle-details="${escapedId}"]`);
    const panel = dom.projectsGrid?.querySelector(`[data-details-panel="${escapedId}"]`);
    const labelEl = btn?.querySelector('[data-details-label]');

    if (btn) btn.setAttribute('aria-expanded', String(willExpand));
    if (labelEl) {
      labelEl.textContent = willExpand ? t('projects.card.hideDetails') : t('projects.card.showDetails');
    }
    if (panel) panel.hidden = !willExpand;
  }

  function stepInlineGallery(projectId, delta) {
    const project = getProjectById(projectId);
    const gallery = project?.media?.gallery;
    if (!Array.isArray(gallery) || gallery.length === 0) return;

    const total = gallery.length;
    const current = state.galleryIndexes.get(projectId) ?? 0;
    const next = (current + delta + total) % total;
    state.galleryIndexes.set(projectId, next);

    const viewer = dom.projectsGrid?.querySelector(`[data-gallery-viewer="${CSS.escape(projectId)}"]`);
    if (!viewer) return;

    const img = viewer.querySelector('[data-gallery-img]');
    const fallback = viewer.querySelector('[data-gallery-fallback]');
    const counter = viewer.querySelector('[data-gallery-counter]');
    const trigger = viewer.querySelector('.gallery-image-trigger');

    const baseAlt = pickLocalized(project.media?.alt, state.lang) || pickLocalized(project.title, state.lang);
    const screenLabel = `${t('projects.gallery.screenLabel')} ${next + 1} / ${total}`;

    if (counter) counter.textContent = `${next + 1} / ${total}`;
    if (trigger) trigger.setAttribute('aria-label', `${t('projects.gallery.expandBtn')} — ${screenLabel}`);
    if (fallback) fallback.hidden = true;
    if (img) {
      delete img.dataset.retried;
      img.hidden = false;
      img.alt = `${baseAlt} (${screenLabel})`;
      img.src = gallery[next];
    }
  }

  function openLightbox(projectId) {
    const project = getProjectById(projectId);
    const gallery = project?.media?.gallery;
    if (!dom.lightboxDialog || !Array.isArray(gallery) || gallery.length === 0) return;

    state.lightbox.projectId = projectId;
    state.lightbox.index = state.galleryIndexes.get(projectId) ?? 0;
    updateLightboxView();

    if (!dom.lightboxDialog.open && typeof dom.lightboxDialog.showModal === 'function') {
      dom.lightboxDialog.showModal();
    }
  }

  function updateLightboxView() {
    const project = getProjectById(state.lightbox.projectId);
    const gallery = project?.media?.gallery;
    if (!project || !Array.isArray(gallery) || gallery.length === 0) return;

    const total = gallery.length;
    const idx = Math.max(0, Math.min(state.lightbox.index, total - 1));
    state.lightbox.index = idx;
    state.galleryIndexes.set(project.id, idx);

    const title = pickLocalized(project.title, state.lang);
    const baseAlt = pickLocalized(project.media?.alt, state.lang) || title;
    const screenLabel = `${t('projects.gallery.screenLabel')} ${idx + 1} / ${total}`;

    if (dom.lightboxTitle) dom.lightboxTitle.textContent = title;
    if (dom.lightboxCounter) dom.lightboxCounter.textContent = `${idx + 1} / ${total}`;
    if (dom.lightboxCaption) dom.lightboxCaption.textContent = screenLabel;
    if (dom.lightboxFallback) dom.lightboxFallback.hidden = true;

    if (dom.lightboxImage) {
      delete dom.lightboxImage.dataset.retried;
      dom.lightboxImage.hidden = false;
      dom.lightboxImage.alt = `${baseAlt} (${screenLabel})`;
      dom.lightboxImage.src = gallery[idx];
    }

    // Sincroniza también la miniatura de la tarjeta si sigue visible en el DOM
    stepInlineGallery(project.id, 0);
  }

  function stepLightbox(delta) {
    const project = getProjectById(state.lightbox.projectId);
    const gallery = project?.media?.gallery;
    if (!Array.isArray(gallery) || gallery.length === 0) return;
    state.lightbox.index = (state.lightbox.index + delta + gallery.length) % gallery.length;
    updateLightboxView();
  }

  function closeLightbox() {
    if (dom.lightboxDialog?.open) {
      dom.lightboxDialog.close();
    }
  }

  function handleImageError(img) {
    if (!(img instanceof HTMLImageElement)) return;
    const rawSrc = img.getAttribute('src') || '';

    if (img.hasAttribute('data-project-logo')) {
      if (img.dataset.retried !== 'true') {
        img.dataset.retried = 'true';
        if (rawSrc.includes('./assets/img/veterinaria/')) {
          img.setAttribute('src', rawSrc.replace('./assets/img/veterinaria/', './assets/img/'));
          return;
        }
        if (rawSrc.includes('./assets/img/')) {
          img.setAttribute('src', rawSrc.replace('./assets/img/', './assets/img/veterinaria/'));
          return;
        }
      }
      const banner = img.closest('.project-logo-banner');
      if (banner) {
        banner.hidden = true;
      }
      img.hidden = true;
      return;
    }

    if (img.dataset.retried !== 'true') {
      if (rawSrc.includes('./assets/')) {
        img.dataset.retried = 'true';
        img.setAttribute('src', rawSrc.replace('./assets/', './asset/'));
        return;
      }
      if (rawSrc.includes('./asset/')) {
        img.dataset.retried = 'true';
        img.setAttribute('src', rawSrc.replace('./asset/', './assets/'));
        return;
      }
    }

    img.hidden = true;
    const container = img.closest('.gallery-image-trigger, .lightbox-media-frame');
    const fallback = container?.querySelector('[data-gallery-fallback], #lightbox-fallback');
    if (fallback) {
      fallback.hidden = false;
    }
  }

  /* ========================================================================
     6. Eventos Globales y Delegación
     ======================================================================== */

  function bindEvents() {
    // Spotlight cursor tracking (delegado para tarjetas estáticas y dinámicas)
    document.addEventListener('pointermove', (event) => {
      const card = event.target.closest('.spotlight-card');
      if (!card) return;
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--mouse-x', `${event.clientX - rect.left}px`);
      card.style.setProperty('--mouse-y', `${event.clientY - rect.top}px`);
    });

    // Interruptor de idioma ES | EN
    dom.langToggle?.addEventListener('click', toggleLanguage);

    // Interruptor de tema Sol / Luna
    dom.themeToggle?.addEventListener('click', toggleTheme);

    // Botones de la terminal del Hero
    dom.terminalButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        renderTerminal(btn.getAttribute('data-term-cmd'));
      });
    });

    // Filtros por categoría
    dom.filterButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        applyFilter(btn.getAttribute('data-filter-category'));
      });
    });

    // Delegación dentro del grid de proyectos: galería, detalles desplegables, tabs UX/Arquitectura y reset
    dom.projectsGrid?.addEventListener('click', (event) => {
      const toggleDetailsBtn = event.target.closest('[data-toggle-details]');
      if (toggleDetailsBtn) {
        toggleProjectDetails(toggleDetailsBtn.getAttribute('data-toggle-details'));
        return;
      }

      const prevBtn = event.target.closest('[data-gallery-prev]');
      if (prevBtn) {
        stepInlineGallery(prevBtn.getAttribute('data-gallery-prev'), -1);
        return;
      }

      const nextBtn = event.target.closest('[data-gallery-next]');
      if (nextBtn) {
        stepInlineGallery(nextBtn.getAttribute('data-gallery-next'), 1);
        return;
      }

      const openGalleryBtn = event.target.closest('[data-open-gallery]');
      if (openGalleryBtn) {
        openLightbox(openGalleryBtn.getAttribute('data-open-gallery'));
        return;
      }

      const resetBtn = event.target.closest('[data-reset-filter]');
      if (resetBtn) {
        applyFilter('all');
        return;
      }

      const tab = event.target.closest('[role="tab"][data-tab-target]');
      if (!tab) return;

      const tabContainer = tab.closest('[data-project-tabs]');
      if (!tabContainer) return;

      const projectId = tabContainer.getAttribute('data-project-tabs');
      const targetMode = tab.getAttribute('data-tab-target');
      state.cardModes.set(projectId, targetMode);

      tabContainer.querySelectorAll('[role="tab"]').forEach((item) => {
        item.setAttribute('aria-selected', String(item === tab));
      });
      tabContainer.querySelectorAll('[role="tabpanel"]').forEach((panel) => {
        panel.hidden = panel.getAttribute('data-tab-panel') !== targetMode;
      });
    });

    // Manejo seguro de errores de carga en imágenes de galería y lightbox
    document.addEventListener(
      'error',
      (event) => {
        if (event.target instanceof HTMLImageElement) {
          handleImageError(event.target);
        }
      },
      true
    );

    // Controles del Lightbox de galería
    document.querySelectorAll('[data-close-lightbox]').forEach((btn) => {
      btn.addEventListener('click', closeLightbox);
    });
    document.querySelectorAll('[data-lightbox-prev]').forEach((btn) => {
      btn.addEventListener('click', () => stepLightbox(-1));
    });
    document.querySelectorAll('[data-lightbox-next]').forEach((btn) => {
      btn.addEventListener('click', () => stepLightbox(1));
    });
    dom.lightboxDialog?.addEventListener('click', (event) => {
      if (event.target === dom.lightboxDialog) closeLightbox();
    });
    document.addEventListener('keydown', (event) => {
      if (!dom.lightboxDialog?.open) return;
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        stepLightbox(-1);
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        stepLightbox(1);
      }
    });

    // Paleta de comandos: apertura, cierre, búsqueda y teclado
    document.querySelectorAll('[data-open-palette]').forEach((btn) => {
      btn.addEventListener('click', openPalette);
    });
    document.querySelectorAll('[data-close-palette]').forEach((btn) => {
      btn.addEventListener('click', closePalette);
    });

    dom.paletteDialog?.addEventListener('click', (event) => {
      if (event.target === dom.paletteDialog) closePalette();
    });

    dom.paletteInput?.addEventListener('input', () => {
      state.paletteIndex = 0;
      renderPaletteCommands();
    });

    dom.paletteInput?.addEventListener('keydown', (event) => {
      const filtered = getFilteredCommands();
      if (filtered.length === 0) return;

      if (event.key === 'ArrowDown') {
        event.preventDefault();
        state.paletteIndex = (state.paletteIndex + 1) % filtered.length;
        renderPaletteCommands();
      } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        state.paletteIndex = (state.paletteIndex - 1 + filtered.length) % filtered.length;
        renderPaletteCommands();
      } else if (event.key === 'Enter') {
        event.preventDefault();
        executePaletteCommand(state.paletteIndex);
      }
    });

    dom.paletteList?.addEventListener('click', (event) => {
      const item = event.target.closest('[data-palette-idx]');
      if (!item) return;
      executePaletteCommand(Number(item.getAttribute('data-palette-idx')));
    });

    document.addEventListener('keydown', (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        if (dom.paletteDialog?.open) closePalette();
        else openPalette();
      }
    });
  }

  /* ========================================================================
     7. Inicialización
     ======================================================================== */

  function init() {
    applyTheme(state.theme);
    applyLanguage(state.lang);
    bindEvents();
  }

  init();
})();
