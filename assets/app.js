(function () {
  var D = window.PORTFOLIO;
  var view = document.getElementById('view');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var TABS = [['projects', 'Projects'], ['social', 'Social media'], ['pos', 'Point-of-sale'], ['ui', 'UI'], ['editorial', 'Editorial']];

  var esc = function (s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };
  var arrow = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17L17 7M8 7h9v9"></path></svg>';

  // logos: two copies so the loop is seamless
  var logoHtml = D.logos.map(function (l) { return '<img src="' + esc(l.src) + '" alt="' + esc(l.name) + '" loading="lazy">'; }).join('');
  var logoCopy = D.logos.map(function (l) { return '<img src="' + esc(l.src) + '" alt="" aria-hidden="true" loading="lazy">'; }).join('');
  document.getElementById('logos').innerHTML = logoHtml + logoCopy;

  // hero video respects reduced motion
  var hero = document.querySelector('.hero-video');
  var syncHero = function () { if (reduce.matches) hero.pause(); else hero.play().catch(function () {}); };
  syncHero();
  reduce.addEventListener('change', syncHero);

  var statsHtml = function (stats) {
    return stats.map(function (s) {
      return '<div class="stat"><span class="stat-n">' + esc(s[0]) + '</span><span class="stat-l">' + esc(s[1]) + '</span></div>';
    }).join('');
  };
  var mediaHtml = function (media) {
    return media.map(function (m) {
      return '<a class="btn" href="' + esc(m[1]) + '" target="_blank" rel="noopener" aria-label="Media: ' + esc(m[0]) + ' (opens in a new tab)">Media' + arrow + '</a>';
    }).join('');
  };
  var imgsHtml = function (items) {
    return items.map(function (it) {
      return '<img src="' + esc(it[0]) + '" alt="" loading="lazy"' + (it[1] ? ' class="full"' : '') + '>';
    }).join('');
  };
  var videosHtml = function (list, title) {
    if (!list.length) return '';
    return '<div class="cols videos">' + list.map(function (v, i) {
      var cls = (list.length % 2 === 1 && i === 0) ? ' full' : '';
      if (v.kind === 'file') {
        return '<div class="native' + cls + '"><video src="' + esc(v.src) + '" controls playsinline preload="metadata"></video></div>';
      }
      var label = esc((title || 'Project') + ' video' + (v.note ? ' — ' + v.note : ''));
      return '<div class="embed' + cls + '"><iframe src="' + esc(v.embed) + '" title="' + label + '" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe></div>';
    }).join('') + '</div>';
  };

  var render = {
    projects: function () {
      return '<div class="grid">' + D.projects.map(function (p) {
        return '<div class="card">' +
          '<button class="card-btn" data-open="' + esc(p.id) + '">' +
          '<span class="card-img"><img src="' + esc(p.cover) + '" alt="" loading="lazy"></span>' +
          '<span class="client">' + esc(p.client) + '</span>' +
          '<span class="card-title">' + esc(p.title) + '</span>' +
          '</button>' +
          ((p.stats.length || p.media.length) ? '<div class="card-meta">' + statsHtml(p.stats) + mediaHtml(p.media) + '</div>' : '') +
          '</div>';
      }).join('') + '</div>';
    },
    project: function (id) {
      var p = D.projects.filter(function (x) { return x.id === id; })[0] || D.projects[0];
      return '<article>' +
        '<button class="back" data-go="projects"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"></path></svg>All projects</button>' +
        '<div class="d-head">' +
          '<div class="d-title"><span class="client">' + esc(p.brand || p.client) + '</span><h2>' + esc(p.title) + '</h2><span class="role">' + esc(p.role) + '</span></div>' +
          '<div class="d-side">' +
            (p.stats.length ? '<div class="d-stats">' + statsHtml(p.stats) + '</div>' : '') +
            (p.media.length ? '<div class="d-media">' + mediaHtml(p.media) + '</div>' : '') +
          '</div>' +
        '</div>' +
        '<div class="desc">' + p.desc.map(function (t) { return '<p>' + esc(t) + '</p>'; }).join('') + '</div>' +
        (p.links.length ? '<div class="links">' + p.links.map(function (l) { return '<a class="btn light" href="' + esc(l[1]) + '" target="_blank" rel="noopener">' + esc(l[0]) + '</a>'; }).join('') + '</div>' : '') +
        videosHtml(p.videos, (p.brand || p.client).split('|')[0].trim()) +
        p.sections.map(function (s) {
          return '<section class="sec">' + (s[0] ? '<h3>' + esc(s[0]) + '</h3>' : '') + '<div class="cols">' + imgsHtml(s[1]) + '</div></section>';
        }).join('') +
        '</article>';
    },
    cat: function (key) {
      var c = D.cats[key];
      return '<div class="cat"><h2>' + esc(c.title) + '</h2><p class="intro">' + esc(c.intro) + '</p>' +
        videosHtml(c.videos, c.title) +
        '<div class="cols">' + imgsHtml(c.gallery) + '</div></div>';
    }
  };

  var tabsEl = document.getElementById('tabs');
  tabsEl.innerHTML = TABS.map(function (t) { return '<button class="tab" data-go="' + t[0] + '" aria-pressed="false">' + t[1] + '</button>'; }).join('');

  var parse = function () {
    var h = decodeURIComponent(location.hash.slice(1));
    if (h.indexOf('project-') === 0) return { view: 'project', id: h.slice(8) };
    if (D.cats[h]) return { view: 'cat', id: h };
    return { view: 'projects' };
  };
  var html = function (r) { return r.view === 'project' ? render.project(r.id) : r.view === 'cat' ? render.cat(r.id) : render.projects(); };
  var markTabs = function (r) {
    var cur = r.view === 'cat' ? r.id : 'projects';
    [].forEach.call(tabsEl.children, function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-go') === cur)); });
  };
  var toTop = function () {
    var w = document.getElementById('work');
    if (w.getBoundingClientRect().top < 0) w.scrollIntoView({ block: 'start' });
  };

  var timer = null, first = true;
  var show = function () {
    var r = parse();
    markTabs(r);
    if (first || reduce.matches) {
      view.innerHTML = html(r);
      if (!first) toTop();
      first = false;
      return;
    }
    clearTimeout(timer);
    view.classList.add('out');
    timer = setTimeout(function () {
      view.innerHTML = html(r);
      view.classList.remove('out');
      view.classList.add('pre');
      toTop();
      void view.offsetWidth;
      view.classList.remove('pre');
    }, 340);
  };
  window.addEventListener('hashchange', show);

  document.addEventListener('click', function (e) {
    var go = e.target.closest('[data-go]');
    var open = e.target.closest('[data-open]');
    if (go) { e.preventDefault(); var g = go.getAttribute('data-go'); location.hash = g === 'projects' ? 'projects' : g; if (g === 'projects' && go.classList.contains('brand')) window.scrollTo({ top: 0, behavior: reduce.matches ? 'auto' : 'smooth' }); }
    if (open) { location.hash = 'project-' + open.getAttribute('data-open'); }
  });

  show();
})();
