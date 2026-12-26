/* Built with Blood — directory interactions */
(function () {
  'use strict';

  var data = window.BLOOD_DATA;
  if (!data || !Array.isArray(data.apps)) return;

  var apps = data.apps;
  var categories = data.categories;
  var categoryById = {};
  var categoryIndex = {};
  categories.forEach(function (cat, i) {
    categoryById[cat.id] = cat;
    categoryIndex[cat.id] = i;
  });

  var total = apps.length;
  var categoryCounts = {};
  categories.forEach(function (cat) {
    categoryCounts[cat.id] = apps.filter(function (app) { return app.category === cat.id; }).length;
  });
  var featuredCount = apps.filter(function (app) { return app.featured; }).length;
  var rewriteCount = apps.filter(function (app) { return app.type === 'Rewrite'; }).length;

  var state = { category: 'all', query: '' };
  var navLinks = document.querySelectorAll('.site-nav a[data-cat]');

  var els = {
    search: document.getElementById('search'),
    searchClear: document.getElementById('search-clear'),
    chips: document.getElementById('category-chips'),
    groups: document.getElementById('groups'),
    count: document.getElementById('results-count'),
    reset: document.getElementById('reset-filters'),
    empty: document.getElementById('empty-state'),
    emptyReset: document.getElementById('empty-reset'),
    statTotal: document.getElementById('stat-total'),
    statCats: document.getElementById('stat-cats'),
    statFeatured: document.getElementById('stat-featured'),
    statRewrites: document.getElementById('stat-rewrites'),
    ledgerBar: document.getElementById('ledger-bar')
  };

  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
    });
  }

  function normalize(value) {
    return String(value == null ? '' : value)
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
  }

  function plural(number, unit) {
    return number + ' ' + unit + (number === 1 ? '' : 's');
  }

  /* ---------- Static stats ---------- */

  if (els.statTotal) els.statTotal.textContent = String(total);
  if (els.statCats) els.statCats.textContent = String(categories.length);
  if (els.statFeatured) els.statFeatured.textContent = String(featuredCount);
  if (els.statRewrites) els.statRewrites.textContent = String(rewriteCount);

  if (els.ledgerBar) {
    els.ledgerBar.innerHTML = categories.map(function (cat) {
      var n = categoryCounts[cat.id] || 0;
      return '<span data-cat="' + esc(cat.id) + '" style="flex:' + n + ' 1 0" title="' + esc(cat.name + ': ' + n) + '"></span>';
    }).join('');
    els.ledgerBar.setAttribute(
      'aria-label',
      'Apps by category: ' + categories.map(function (cat) {
        return cat.name + ' ' + (categoryCounts[cat.id] || 0);
      }).join(', ')
    );
  }

  /* ---------- Category chips ---------- */

  function chipHTML(id, label, count, withDot) {
    return '<button type="button" class="chip" data-cat="' + esc(id) + '" aria-pressed="false">' +
      (withDot ? '<span class="dot" aria-hidden="true"></span>' : '') +
      '<span>' + esc(label) + '</span>' +
      '<span class="count">' + count + '</span>' +
      '</button>';
  }

  if (els.chips) {
    els.chips.innerHTML =
      chipHTML('all', 'All builds', total, false) +
      categories.map(function (cat) {
        return chipHTML(cat.id, cat.name, categoryCounts[cat.id] || 0, true);
      }).join('');
  }

  /* ---------- Query string sync ---------- */

  function readFromUrl() {
    var params = new URLSearchParams(window.location.search);
    var cat = params.get('cat');
    state.category = cat && categoryById[cat] ? cat : 'all';
    state.query = params.get('q') || '';
    if (els.search) els.search.value = state.query;
  }

  function writeToUrl() {
    var params = new URLSearchParams();
    if (state.category !== 'all') params.set('cat', state.category);
    var query = state.query.trim();
    if (query) params.set('q', query);
    var qs = params.toString();
    var next = window.location.pathname + (qs ? '?' + qs : '') + window.location.hash;
    if (next !== window.location.pathname + window.location.search + window.location.hash) {
      window.history.replaceState(null, '', next);
    }
  }

  /* ---------- Filtering ---------- */

  function searchHaystack(app) {
    var cat = categoryById[app.category];
    return normalize([
      app.name,
      app.tagline,
      app.description,
      app.builder,
      app.handle,
      app.metric,
      app.note,
      app.source,
      app.type,
      cat ? cat.name : '',
      (app.alternatives || []).join(' ')
    ].join(' '));
  }

  function filteredApps() {
    var terms = normalize(state.query.trim()).split(/\s+/).filter(Boolean);
    return apps.filter(function (app) {
      if (state.category !== 'all' && app.category !== state.category) return false;
      if (!terms.length) return true;
      var haystack = searchHaystack(app);
      return terms.every(function (term) { return haystack.indexOf(term) !== -1; });
    });
  }

  /* ---------- Card template ---------- */

  function cardHTML(app, order) {
    var cat = categoryById[app.category];
    var isRewrite = app.type === 'Rewrite';
    var initial = (app.builder || '?').trim().charAt(0).toUpperCase() || '?';
    var builder = app.builderUrl
      ? '<a href="' + esc(app.builderUrl) + '" target="_blank" rel="noopener noreferrer">' + esc(app.builder) + '</a>'
      : '<span>' + esc(app.builder) + '</span>';
    var handle = app.handle ? '<span class="handle">' + esc(app.handle) + '</span>' : '';
    var alternatives = (app.alternatives || []).map(function (alt) {
      return '<li>' + esc(alt) + '</li>';
    }).join('');

    var links = [
      '<a class="card-link" href="' + esc(app.xPost) + '" target="_blank" rel="noopener noreferrer">X post <span aria-hidden="true">→</span></a>',
      '<a class="card-link is-repo" href="' + esc(app.repo) + '" target="_blank" rel="noopener noreferrer">GitHub repo <span aria-hidden="true">→</span></a>'
    ];
    if (app.demo) {
      links.push('<a class="card-link is-demo" href="' + esc(app.demo) + '" target="_blank" rel="noopener noreferrer">Demo <span aria-hidden="true">→</span></a>');
    }

    var threadNote = app.threadPost
      ? '<p class="thread-note"><a href="' + esc(app.threadPost) + '" target="_blank" rel="noopener noreferrer">Featured in @mikejt4’s Dec 25 launch thread <span aria-hidden="true">→</span></a></p>'
      : '';

    return '' +
      '<article class="card" data-cat="' + esc(app.category) + '" style="--i:' + order + '">' +
        '<div class="card-meta">' +
          '<span class="cat-tag">' + esc(cat ? cat.name : app.category) + '</span>' +
          '<span class="type-tag' + (isRewrite ? ' is-rewrite' : '') + '">' + esc(app.type) + '</span>' +
        '</div>' +
        '<h4>' + esc(app.name) + '</h4>' +
        '<p class="card-tagline">' + esc(app.tagline) + '</p>' +
        '<p class="card-desc">' + esc(app.description) + '</p>' +
        (app.metric ? '<p class="card-metric">' + esc(app.metric) + '</p>' : '') +
        (app.note ? '<p class="card-note"><span>Note</span> ' + esc(app.note) + '</p>' : '') +
        '<div class="replaces">' +
          '<span class="replaces-label">Replaces</span>' +
          '<ul class="replaces-list" aria-label="Alternatives it replaces">' + alternatives + '</ul>' +
        '</div>' +
        '<footer class="card-footer">' +
          '<p class="builder"><span class="builder-mark" aria-hidden="true">' + esc(initial) + '</span>' + builder + handle + '</p>' +
          '<div class="card-links">' + links.join('') + '</div>' +
          threadNote +
        '</footer>' +
      '</article>';
  }

  function syncNav() {
    Array.prototype.forEach.call(navLinks, function (link) {
      if (link.getAttribute('data-cat') === state.category) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    });
  }

  /* ---------- Render ---------- */

  function render() {
    var matches = filteredApps();
    var byCategory = {};
    matches.forEach(function (app) {
      (byCategory[app.category] = byCategory[app.category] || []).push(app);
    });

    var html = '';
    var cardOrder = 0;
    categories.forEach(function (cat) {
      var items = byCategory[cat.id];
      if (!items || !items.length) return;
      var index = String(categoryIndex[cat.id] + 1).padStart(2, '0');
      html += '<section class="group" data-cat="' + esc(cat.id) + '" aria-labelledby="cat-' + esc(cat.id) + '">' +
        '<header class="group-head">' +
          '<div class="group-head-main">' +
            '<div class="group-title-line">' +
              '<span class="group-index" aria-hidden="true">' + index + '</span>' +
              '<h3 id="cat-' + esc(cat.id) + '">' + esc(cat.name) + '</h3>' +
            '</div>' +
            '<p class="group-blurb">' + esc(cat.blurb) + '</p>' +
          '</div>' +
          '<span class="group-count">' + plural(items.length, 'app') + '</span>' +
        '</header>' +
        '<div class="cards">' +
          items.map(function (app) { return cardHTML(app, cardOrder++); }).join('') +
        '</div>' +
      '</section>';
    });

    if (els.groups) els.groups.innerHTML = html;

    var hasMatches = matches.length > 0;
    if (els.empty) els.empty.hidden = hasMatches;
    if (els.groups) els.groups.hidden = !hasMatches;

    var query = state.query.trim();
    var parts = ['Showing ' + matches.length + ' of ' + plural(total, 'app')];
    if (state.category !== 'all') parts.push('in ' + categoryById[state.category].name);
    if (query) parts.push('for “' + query + '”');
    if (els.count) els.count.textContent = parts.join(' ');

    var isFiltered = state.category !== 'all' || query.length > 0;
    if (els.reset) els.reset.hidden = !isFiltered;
    if (els.searchClear) els.searchClear.hidden = state.query.length === 0;

    if (els.chips) {
      Array.prototype.forEach.call(els.chips.querySelectorAll('.chip'), function (chip) {
        chip.setAttribute('aria-pressed', chip.getAttribute('data-cat') === state.category ? 'true' : 'false');
      });
    }

    syncNav();
    writeToUrl();
  }

  /* ---------- Events ---------- */

  function setCategory(id) {
    if (id !== 'all' && !categoryById[id]) return;
    state.category = id;
    render();
  }

  function clearAll() {
    state.category = 'all';
    state.query = '';
    if (els.search) els.search.value = '';
    render();
  }

  if (els.chips) {
    els.chips.addEventListener('click', function (event) {
      var chip = event.target.closest ? event.target.closest('.chip') : null;
      if (!chip) return;
      setCategory(chip.getAttribute('data-cat'));
    });
  }

  if (els.search) {
    els.search.addEventListener('input', function () {
      state.query = els.search.value;
      render();
    });
    els.search.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && els.search.value) {
        state.query = '';
        els.search.value = '';
        render();
      }
    });
  }

  if (els.searchClear) {
    els.searchClear.addEventListener('click', function () {
      state.query = '';
      if (els.search) {
        els.search.value = '';
        els.search.focus();
      }
      render();
    });
  }

  if (els.reset) els.reset.addEventListener('click', clearAll);
  if (els.emptyReset) els.emptyReset.addEventListener('click', function () {
    clearAll();
    if (els.search) els.search.focus();
  });

  window.addEventListener('popstate', function () {
    readFromUrl();
    render();
  });

  /* ---------- Boot ---------- */

  readFromUrl();
  render();
})();
