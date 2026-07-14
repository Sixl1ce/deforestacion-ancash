/* ============================================================
   SEARCH.JS — Internal Search Engine
   Blog/Vlog: Deforestación en Áncash, Perú
   ============================================================
   Indexes all section content, species, places, and terms.
   Provides real-time fuzzy search with keyboard navigation.
   ============================================================ */

const SiteSearch = (() => {
  'use strict';

  let _index = [];
  let _modal = null;
  let _input = null;
  let _resultsContainer = null;
  let _activeIndex = -1;

  /**
   * Build the search index from page content.
   * Each entry: { title, section, sectionId, keywords }
   */
  function buildIndex() {
    _index = [];

    // Index all sections with data-search-title attribute
    const sections = document.querySelectorAll('section[id]');
    sections.forEach(section => {
      const heading = section.querySelector('h2, h3');
      const title = heading ? heading.textContent.trim() : '';
      const text = section.textContent.trim().toLowerCase();
      const id = section.id;

      if (title) {
        _index.push({
          title,
          section: title,
          sectionId: id,
          text
        });
      }

      // Index individual cards, timeline items, FAQ items within each section
      section.querySelectorAll('.card__title, .timeline__title, .faq-item__question, .news-card__title').forEach(el => {
        _index.push({
          title: el.textContent.trim(),
          section: title,
          sectionId: id,
          text: (el.closest('.card, .timeline__item, .faq-item, .news-card')?.textContent || '').toLowerCase()
        });
      });
    });

    // Add manual entries for important terms
    const manualEntries = [
      { title: 'Queñua (Polylepis)', section: 'Flora de Áncash', sectionId: 'curiosidades', text: 'queñua polylepis bosque alto andino áncash' },
      { title: 'Puya Raimondii', section: 'Flora de Áncash', sectionId: 'curiosidades', text: 'puya raimondii planta más grande bromeliácea ancash' },
      { title: 'Oso de anteojos', section: 'Fauna de Áncash', sectionId: 'curiosidades', text: 'oso anteojos tremarctos ornatus andino peligro' },
      { title: 'Cordillera Blanca', section: 'Huaraz', sectionId: 'huaraz', text: 'cordillera blanca glaciar huascarán parque nacional' },
      { title: 'Parque Nacional Huascarán', section: 'Huaraz', sectionId: 'huaraz', text: 'parque nacional huascarán patrimonio unesco reserva biosfera' },
      { title: 'Río Santa', section: 'Huaraz', sectionId: 'huaraz', text: 'río santa cuenca agua ancash callejón huaylas' },
      { title: 'Tala ilegal', section: 'Deforestación en Áncash', sectionId: 'ancash', text: 'tala ilegal madera extracción forestal serfor' },
      { title: 'Cambio climático', section: 'Impacto mundial', sectionId: 'impacto-mundial', text: 'cambio climático calentamiento global co2 emisiones temperatura' },
      { title: 'Reforestación', section: 'Soluciones', sectionId: 'soluciones', text: 'reforestación plantar árboles restauración bosques nativos' },
      { title: 'SERFOR', section: 'Referencias', sectionId: 'referencias', text: 'serfor servicio nacional forestal fauna silvestre perú' },
      { title: 'Global Forest Watch', section: 'Referencias', sectionId: 'referencias', text: 'global forest watch monitoreo satelital bosques deforestación mundial' },
    ];
    _index.push(...manualEntries);
  }

  /**
   * Search the index with a query string.
   * @param {string} query
   * @returns {Array} Matching results
   */
  function search(query) {
    if (!query || query.length < 2) return [];
    
    const terms = query.toLowerCase().split(/\s+/).filter(t => t.length > 1);
    if (terms.length === 0) return [];

    const scored = _index
      .map(entry => {
        let score = 0;
        const titleLower = entry.title.toLowerCase();

        terms.forEach(term => {
          // Exact title match → high score
          if (titleLower.includes(term)) score += 10;
          // Section match
          if (entry.section.toLowerCase().includes(term)) score += 5;
          // Body text match
          if (entry.text.includes(term)) score += 2;
        });

        return { ...entry, score };
      })
      .filter(r => r.score > 0)
      .sort((a, b) => b.score - a.score);

    // Deduplicate by sectionId + title
    const seen = new Set();
    return scored.filter(r => {
      const key = `${r.sectionId}|${r.title}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    }).slice(0, 10);
  }

  /**
   * Render results in the modal.
   */
  function renderResults(results) {
    _activeIndex = -1;
    if (!_resultsContainer) return;

    if (results.length === 0 && _input.value.length >= 2) {
      _resultsContainer.innerHTML = `
        <div class="search-modal__empty">
          No se encontraron resultados para "<strong>${_escapeHtml(_input.value)}</strong>"
        </div>`;
      return;
    }

    if (results.length === 0) {
      _resultsContainer.innerHTML = `
        <div class="search-modal__empty">
          Escribe al menos 2 caracteres para buscar...
        </div>`;
      return;
    }

    _resultsContainer.innerHTML = results.map((r, i) => `
      <a href="#${r.sectionId}" class="search-modal__result" data-index="${i}" role="option">
        <div class="search-modal__result-title">${_highlightMatch(r.title, _input.value)}</div>
        <div class="search-modal__result-section">📍 ${r.section}</div>
      </a>
    `).join('');

    // Click handlers
    _resultsContainer.querySelectorAll('.search-modal__result').forEach(el => {
      el.addEventListener('click', () => close());
    });
  }

  /**
   * Highlight matching text segments.
   */
  function _highlightMatch(text, query) {
    const terms = query.toLowerCase().split(/\s+/).filter(t => t.length > 1);
    let result = _escapeHtml(text);
    terms.forEach(term => {
      const regex = new RegExp(`(${_escapeRegex(term)})`, 'gi');
      result = result.replace(regex, '<mark>$1</mark>');
    });
    return result;
  }

  function _escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  function _escapeRegex(str) {
    return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  /**
   * Keyboard navigation in results.
   */
  function handleKeydown(e) {
    const items = _resultsContainer.querySelectorAll('.search-modal__result');
    if (items.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      _activeIndex = Math.min(_activeIndex + 1, items.length - 1);
      updateActive(items);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      _activeIndex = Math.max(_activeIndex - 1, 0);
      updateActive(items);
    } else if (e.key === 'Enter' && _activeIndex >= 0) {
      e.preventDefault();
      items[_activeIndex].click();
    } else if (e.key === 'Escape') {
      close();
    }
  }

  function updateActive(items) {
    items.forEach((item, i) => {
      if (i === _activeIndex) {
        item.style.background = `rgba(var(--color-primary-rgb), 0.12)`;
        item.scrollIntoView({ block: 'nearest' });
      } else {
        item.style.background = '';
      }
    });
  }

  // ---- Public API ----
  function open() {
    if (!_modal) return;
    _modal.classList.add('open');
    _modal.setAttribute('aria-hidden', 'false');
    _input.focus();
    document.body.style.overflow = 'hidden';
  }

  function close() {
    if (!_modal) return;
    _modal.classList.remove('open');
    _modal.setAttribute('aria-hidden', 'true');
    _input.value = '';
    _resultsContainer.innerHTML = '';
    document.body.style.overflow = '';
  }

  function init() {
    _modal = document.getElementById('search-modal');
    _input = document.getElementById('search-input');
    _resultsContainer = document.getElementById('search-results');

    if (!_modal || !_input || !_resultsContainer) return;

    buildIndex();

    // Input handler with debounce
    let debounceTimer;
    _input.addEventListener('input', () => {
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(() => {
        const results = search(_input.value);
        renderResults(results);
      }, 150);
    });

    // Keyboard navigation
    _input.addEventListener('keydown', handleKeydown);

    // Close on backdrop click
    _modal.addEventListener('click', (e) => {
      if (e.target === _modal) close();
    });

    // Global keyboard shortcut: Ctrl+K or Cmd+K
    document.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        _modal.classList.contains('open') ? close() : open();
      }
    });

    // Search button listeners
    document.querySelectorAll('[data-action="open-search"]').forEach(btn => {
      btn.addEventListener('click', open);
    });
  }

  return { init, open, close, buildIndex };
})();
