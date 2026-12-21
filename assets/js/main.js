/* dambit studio. — interactions */
(function () {
  'use strict';

  var doc = document;
  var body = doc.body;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- header ---------- */
  var head = doc.getElementById('siteHead');
  var toTop = doc.getElementById('toTop');
  var lastY = 0;
  function onScroll() {
    var y = window.scrollY || window.pageYOffset;
    if (y > 24) head.classList.add('is-scrolled');
    else head.classList.remove('is-scrolled');
    lastY = y;

    var cta = doc.getElementById('mCta');
    if (cta) {
      if (y > 560 && !body.classList.contains('menu-open')) cta.classList.add('is-show');
      else cta.classList.remove('is-show');
    }

    // back-to-top button: hidden around the hero, fades in once the visitor scrolls down
    if (toTop) {
      if (y > 400) toTop.classList.add('is-show');
      else toTop.classList.remove('is-show');
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- mobile menu ---------- */
  var menuBtn = doc.getElementById('menuBtn');
  var menu = doc.getElementById('mobileMenu');
  function closeMenu() {
    body.classList.remove('menu-open');
    menuBtn.setAttribute('aria-expanded', 'false');
    menu.setAttribute('aria-hidden', 'true');
    menuBtn.setAttribute('aria-label', '메뉴 열기');
  }
  function openMenu() {
    body.classList.add('menu-open');
    menuBtn.setAttribute('aria-expanded', 'true');
    menu.setAttribute('aria-hidden', 'false');
    menuBtn.setAttribute('aria-label', '메뉴 닫기');
  }
  if (menuBtn && menu) {
    menuBtn.addEventListener('click', function () {
      body.classList.contains('menu-open') ? closeMenu() : openMenu();
    });
    menu.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', closeMenu);
    });
    doc.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && body.classList.contains('menu-open')) closeMenu();
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 900 && body.classList.contains('menu-open')) closeMenu();
    });
  }

  /* ---------- reveal ---------- */
  var reveals = doc.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add('is-in');
          io.unobserve(en.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.06 });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* ---------- active nav ---------- */
  var navLinks = Array.prototype.slice.call(doc.querySelectorAll('.nav-desk a'));
  var sections = navLinks.map(function (a) {
    return doc.querySelector(a.getAttribute('href'));
  });
  if ('IntersectionObserver' in window && sections.length) {
    var navIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          navLinks.forEach(function (a) {
            a.classList.toggle('is-current', a.getAttribute('href') === '#' + en.target.id);
          });
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(function (s) { if (s) navIO.observe(s); });
  }

  /* ---------- tabs ---------- */
  var tabs = Array.prototype.slice.call(doc.querySelectorAll('.tab'));
  var panels = { studio: doc.getElementById('panel-studio'), snap: doc.getElementById('panel-snap') };
  var ink = doc.querySelector('.tab-ink');

  function moveInk() {
    var active = tabs.filter(function (t) { return t.classList.contains('is-active'); })[0];
    if (!active || !ink) return;
    var a = active.getBoundingClientRect(), p = ink.parentNode.getBoundingClientRect();
    ink.style.width = a.width + 'px';
    ink.style.transform = 'translateX(' + (a.left - p.left) + 'px)';
  }
  function selectTab(name, focus) {
    tabs.forEach(function (t) {
      var on = t.dataset.tab === name;
      t.classList.toggle('is-active', on);
      t.setAttribute('aria-selected', on ? 'true' : 'false');
      t.tabIndex = on ? 0 : -1;
      var panel = panels[t.dataset.tab];
      if (!panel) return;
      if (on) {
        panel.classList.add('is-active');
        panel.removeAttribute('hidden');
        panel.querySelectorAll('.reveal').forEach(function (el) { el.classList.add('is-in'); });
        if (focus) t.focus();
      } else {
        panel.classList.remove('is-active');
        panel.setAttribute('hidden', '');
      }
    });
    moveInk();
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { selectTab(t.dataset.tab, false); });
    t.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        var next = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
        selectTab(next.dataset.tab, true);
      }
    });
  });
  if (tabs.length) {
    moveInk();
    window.addEventListener('resize', moveInk);
    if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(moveInk);
  }
  doc.querySelectorAll('[data-tab-target]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      selectTab(btn.dataset.tabTarget, false);
    });
  });
  if (doc.querySelector('.tab[data-tab="snap"]') && location.hash === '#price-snap') {
    selectTab('snap', false);
  }

  /* ---------- snap strengths index (editorial row highlight) ---------- */
  var snapIndex = doc.getElementById('snapIndex');
  if (snapIndex) {
    var snapRows = Array.prototype.slice.call(snapIndex.querySelectorAll('.si-row'));
    var snapLead = snapRows[0];

    var lightRow = function (row) {
      snapRows.forEach(function (r) { r.classList.toggle('is-on', r === row); });
    };

    snapRows.forEach(function (row) {
      row.addEventListener('mouseenter', function () { lightRow(row); });
      row.addEventListener('focus', function () { lightRow(row); });
      row.addEventListener('click', function () { lightRow(row); });
    });

    // a mouse leaving the list returns the glow to the first line;
    // on touch screens the tapped line stays lit.
    var hoverFine = window.matchMedia && window.matchMedia('(hover:hover)').matches;
    if (hoverFine) {
      snapIndex.addEventListener('mouseleave', function () {
        if (doc.activeElement && snapIndex.contains(doc.activeElement)) return;
        lightRow(snapLead);
      });
    }
    snapIndex.addEventListener('focusout', function (e) {
      if (!e.relatedTarget || !snapIndex.contains(e.relatedTarget)) lightRow(snapLead);
    });
  }

  /* ---------- portfolio masonry (balanced columns) + category filter ---------- */
  var gallery = doc.getElementById('gallery');
  var shots = gallery ? Array.prototype.slice.call(gallery.querySelectorAll('[data-idx]')) : [];
  var filterBar = doc.getElementById('portFilter');
  var filterBtns = filterBar ? Array.prototype.slice.call(filterBar.querySelectorAll('[data-filter]')) : [];
  var emptyBox = doc.getElementById('portEmpty');
  var emptyTitle = doc.getElementById('portEmptyTitle');
  var currentFilter = 'all';
  var filterTimer;

  function byIdx(a, b) { return (+a.dataset.idx) - (+b.dataset.idx); }

  function visibleShots() {
    return shots.filter(function (el) { return !el.classList.contains('is-hidden'); });
  }

  function itemHeight(el, colW) {
    var img = el.querySelector('img');
    if (img && img.getAttribute('width') && img.getAttribute('height')) {
      return colW * (+img.getAttribute('height')) / (+img.getAttribute('width'));
    }
    return 200;
  }

  function layoutGallery() {
    if (!gallery) return;
    var wide = window.innerWidth > 900;
    var items = visibleShots().sort(byIdx);
    gallery.innerHTML = '';
    gallery.classList.toggle('is-columns', wide);
    gallery.classList.toggle('is-single', items.length === 1);
    if (!wide) {
      items.forEach(function (el) { gallery.appendChild(el); });
      markInView();
      return;
    }
    var cols = items.length <= 2 ? items.length : 3;
    var g = parseFloat(getComputedStyle(gallery).columnGap) || 20;
    var colW = (gallery.clientWidth - g * (cols - 1)) / cols;
    var columns = [];
    var heights = [];
    for (var i = 0; i < cols; i++) {
      var c = doc.createElement('div');
      c.className = 'gcol';
      gallery.appendChild(c);
      columns.push(c);
      heights.push(0);
    }
    // first row keeps the editorial order; the rest fill the shortest column, tallest first
    var lead = items.slice(0, cols);
    lead.forEach(function (el, i) {
      columns[i].appendChild(el);
      heights[i] += itemHeight(el, colW) + g;
    });
    items.slice(cols).sort(function (a, b) {
      return itemHeight(b, colW) - itemHeight(a, colW);
    }).forEach(function (el) {
      var target = heights.indexOf(Math.min.apply(null, heights));
      columns[target].appendChild(el);
      heights[target] += itemHeight(el, colW) + g;
    });
    // keep the editorial order inside each column
    columns.forEach(function (c) {
      Array.prototype.slice.call(c.children).sort(byIdx).forEach(function (el) { c.appendChild(el); });
    });
    markInView();
  }

  // nodes moved between columns are re-inserted, so the scroll-reveal observer can skip them:
  // anything already on screen is shown outright
  function markInView() {
    var vh = window.innerHeight;
    visibleShots().forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.top < vh * 0.94 && r.bottom > 0) el.classList.add('is-in');
    });
  }

  function filterShots(cat) {
    currentFilter = cat;
    shots.forEach(function (el) {
      var tags = (el.dataset.category || '').split(/\s+/);
      var show = cat === 'all' || tags.indexOf(cat) !== -1;
      el.classList.toggle('is-hidden', !show);
    });
    var n = visibleShots().length;
    if (emptyBox) {
      emptyBox.hidden = n > 0;
      if (!n && emptyTitle) emptyTitle.textContent = cat + ' 사진은 준비 중입니다.';
    }
    layoutGallery();
    // the grid cross-fades, so the filtered set is shown without a second entrance animation
    visibleShots().forEach(function (el) { el.classList.add('is-in'); });
  }

  filterBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var cat = btn.dataset.filter;
      if (cat === currentFilter) return;
      filterBtns.forEach(function (b) {
        var on = b === btn;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      if (reduce || !gallery) { filterShots(cat); return; }
      gallery.classList.add('is-filtering');
      clearTimeout(filterTimer);
      filterTimer = setTimeout(function () {
        filterShots(cat);
        requestAnimationFrame(function () { gallery.classList.remove('is-filtering'); });
      }, 170);
    });
  });

  layoutGallery();
  var rz;
  window.addEventListener('resize', function () {
    clearTimeout(rz);
    rz = setTimeout(layoutGallery, 180);
  });

  /* ---------- gallery lightbox ---------- */
  var lb = doc.getElementById('lightbox');
  var lbImg = doc.getElementById('lbImg');
  var lbCap = doc.getElementById('lbCap');
  var current = 0;

  function show(i) {
    var list = visibleShots();
    if (!list.length) return;
    current = (i + list.length) % list.length;
    if (lb) lb.classList.toggle('is-single', list.length < 2);
    var shot = list[current];
    var img = shot.querySelector('img');
    lbImg.src = shot.dataset.full || img.src;
    lbImg.alt = img.alt;
    var cap = shot.querySelector('figcaption');
    lbCap.textContent = cap
      ? Array.prototype.map.call(cap.children, function (c) {
          var t = c.textContent.trim();
          if (!t) {
            var im = c.querySelector('img');
            t = im ? (im.alt || '') : '';
          }
          return t;
        }).join(' · ')
      : '';
  }
  if (lb) {
    shots.forEach(function (shot) {
      shot.setAttribute('tabindex', '0');
      shot.setAttribute('role', 'button');
      var img = shot.querySelector('img');
      shot.setAttribute('aria-label', (img ? img.alt : '사진') + ' — 크게 보기');
      function open() { show(visibleShots().indexOf(shot)); lb.showModal(); body.classList.add('is-locked'); }
      shot.addEventListener('click', open);
      shot.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); }
      });
    });
    lb.addEventListener('close', function () { body.classList.remove('is-locked'); });
    doc.getElementById('lbClose').addEventListener('click', function () { lb.close(); });
    doc.getElementById('lbPrev').addEventListener('click', function () { show(current - 1); });
    doc.getElementById('lbNext').addEventListener('click', function () { show(current + 1); });
    lb.addEventListener('click', function (e) {
      if (e.target === lb) lb.close();
    });
    doc.addEventListener('keydown', function (e) {
      if (!lb.open) return;
      if (e.key === 'ArrowRight') show(current + 1);
      if (e.key === 'ArrowLeft') show(current - 1);
    });
    var touchX = null;
    lb.addEventListener('touchstart', function (e) { touchX = e.changedTouches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', function (e) {
      if (touchX === null) return;
      var dx = e.changedTouches[0].clientX - touchX;
      if (Math.abs(dx) > 50) show(current + (dx < 0 ? 1 : -1));
      touchX = null;
    }, { passive: true });
  }

  /* ---------- subtle hero parallax ---------- */
  var heroImg = doc.querySelector('.hero-figure img');
  if (heroImg && !reduce && window.innerWidth > 900) {
    var ticking = false;
    window.addEventListener('scroll', function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () {
        var y = window.scrollY;
        if (y < 900) heroImg.style.transform = 'scale(1.02) translateY(' + (y * 0.035) + 'px)';
        ticking = false;
      });
    }, { passive: true });
  }

  /* ---------- live location map ---------- */
  // the visit map runs on the kakao maps js sdk. kakao serves the sdk only when the
  // app's 카카오맵 service is switched on and the web domain is registered in the kakao
  // developers console, so a failed load falls back to the leaflet + openstreetmap
  // map the site used before. nothing else on the page uses leaflet, so it is pulled
  // in only when that fallback actually runs.
  (function () {
    var el = doc.getElementById('studioMap');
    if (!el) return;
    var hint = doc.getElementById('mapHint');

    // 담빛스튜디오 · 대전 유성구 용산2로 16-1, 1층 102호
    var studio = { lat: 36.4210244, lng: 127.3974546 };
    var outlet = { lat: 36.4235737, lng: 127.3985412 };   // 현대프리미엄아울렛 대전점
    var high = { lat: 36.4209595, lng: 127.3958696 };     // 용산고등학교
    var elem = { lat: 36.4200981, lng: 127.3949054 };     // 용산초등학교
    var home = { lat: 36.4201304, lng: 127.3983977 };     // 주변 대단지 아파트
    var frame = [studio, outlet, high, elem, home];
    var touchFirst = window.matchMedia('(pointer: coarse)').matches;
    var settled = false;                                  // one of the two maps owns the container

    function hideHint() { if (hint) hint.classList.add('is-hidden'); }

    function giveUp() {
      el.innerHTML = '<p class="map-off">지도를 불러오지 못했습니다.<br>아래 지도를 눌러 위치를 확인해 주세요.</p>';
      if (hint) hint.remove();
    }

    /* ---------- kakao maps ---------- */
    function buildKakao(api) {
      var map = new api.Map(el, {
        center: new api.LatLng(studio.lat, studio.lng),
        level: 3,
        draggable: !touchFirst,
        zoomable: false
      });
      map.addControl(new api.ZoomControl(), api.ControlPosition.LEFT);

      // fit the studio and its neighbourhood landmarks, then keep the zoom at 3~4
      // so the outlet, the schools and the housing blocks stay on screen
      var bounds = new api.LatLngBounds();
      for (var i = 0; i < frame.length; i++) bounds.extend(new api.LatLng(frame[i].lat, frame[i].lng));
      map.setBounds(bounds, 56, 56, 56, 56);
      var lv = map.getLevel();
      if (lv < 3) map.setLevel(3);
      else if (lv > 4) map.setLevel(4);

      var pin = doc.createElement('div');
      pin.className = 'map-pin';
      pin.innerHTML = '<span class="mp-ring" aria-hidden="true"></span>' +
        '<span class="mp-dot" aria-hidden="true"></span>' +
        '<span class="mp-label">담빛스튜디오 · 용산2로 16-1</span>';
      new api.CustomOverlay({
        position: new api.LatLng(studio.lat, studio.lng),
        content: pin,
        zIndex: 20
      }).setMap(map);

      // a one-finger drag would swallow the page scroll on a phone, so the map only
      // starts panning and wheel-zooming once the visitor taps it on purpose
      var awake = false;
      function wake() {
        hideHint();
        if (awake) return;
        awake = true;
        map.setZoomable(true);
        if (touchFirst) map.setDraggable(true);
      }
      api.event.addListener(map, 'click', wake);
      el.addEventListener('pointerdown', wake, { once: true });

      window.addEventListener('load', function () { map.relayout(); });
      var rt = null;
      window.addEventListener('resize', function () {
        clearTimeout(rt);
        rt = setTimeout(function () { map.relayout(); }, 180);
      });
    }

    function startKakao() {
      var api = window.kakao && window.kakao.maps;
      if (!api || settled) return;

      // if the sdk stalls (blocked key, network) the fallback takes over instead of
      // leaving an empty box behind the hint
      var done = false;
      var timer = setTimeout(function () {
        if (done) return;
        done = true;
        el.innerHTML = '';
        startLeaflet();
      }, 5000);

      try {
        api.load(function () {
          if (done) return;
          done = true;
          clearTimeout(timer);
          try {
            buildKakao(api);
            settled = true;
          } catch (e) {
            el.innerHTML = '';
            startLeaflet();
          }
        });
      } catch (e) {
        clearTimeout(timer);
        done = true;
        startLeaflet();
      }
    }

    /* ---------- fallback: leaflet + openstreetmap ---------- */
    function startLeaflet() {
      if (settled) return;
      settled = true;
      el.setAttribute('data-map', 'osm');

      var css = doc.createElement('link');
      css.rel = 'stylesheet';
      css.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
      css.integrity = 'sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY=';
      css.crossOrigin = '';
      doc.head.appendChild(css);

      var js = doc.createElement('script');
      js.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
      js.integrity = 'sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo=';
      js.crossOrigin = '';
      js.onload = buildLeaflet;
      js.onerror = giveUp;
      doc.head.appendChild(js);
    }

    function buildLeaflet() {
      if (!window.L) { giveUp(); return; }

      var map = L.map(el, {
        center: [36.4218, 127.3967],
        zoom: 16,
        zoomSnap: 0.5,
        scrollWheelZoom: false,
        worldCopyJump: true
      });

      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '&copy; OpenStreetMap contributors'
      }).addTo(map);

      L.marker([studio.lat, studio.lng], {
        title: '담빛스튜디오',
        keyboard: false,
        zIndexOffset: 600,
        icon: L.divIcon({
          className: 'map-pin',
          html: '<span class="mp-ring"></span><span class="mp-dot"></span>',
          iconSize: [0, 0],
          iconAnchor: [0, 0]
        })
      }).addTo(map).bindTooltip('<img class="map-tip-logo" src="assets/img/logo-header-ivory.png" alt="dambit studio." width="1052" height="120">', {
        permanent: true, direction: 'top', offset: [0, -16],
        className: 'map-tip map-tip-main'
      });

      function neighbour(p, name, dir, cls) {
        // square period landmark marker (same 2:1 block as the studio pin)
        L.marker([p.lat, p.lng], {
          keyboard: false,
          icon: L.divIcon({
            className: 'map-nb',
            html: '<span></span>',
            iconSize: [0, 0],
            iconAnchor: [0, 0]
          })
        }).addTo(map).bindTooltip(name, {
          permanent: true, direction: dir, offset: [8, 0],
          className: 'map-tip map-tip-nb ' + cls
        });
      }
      neighbour(home, '대단지 아파트', 'left', 'map-tip-home');
      neighbour(outlet, '현대프리미엄아울렛', 'left', 'map-tip-outlet');
      neighbour(high, '용산고등학교', 'top', '');
      neighbour(elem, '용산초등학교', 'bottom', '');

      map.fitBounds(L.latLngBounds([studio, outlet, high, elem, home].map(function (p) {
        return [p.lat, p.lng];
      })), { padding: [46, 46], maxZoom: 16 });

      function wake() {
        if (!map.scrollWheelZoom.enabled()) map.scrollWheelZoom.enable();
        if (touchFirst) map.dragging.enable();
        hideHint();
      }
      if (touchFirst) map.dragging.disable();

      map.on('click focus', wake);
      el.addEventListener('pointerdown', wake, { once: true });

      window.addEventListener('load', function () { map.invalidateSize(); });
      var rt = null;
      window.addEventListener('resize', function () {
        clearTimeout(rt);
        rt = setTimeout(function () { map.invalidateSize(); }, 180);
      });
    }

    if (window.kakao && window.kakao.maps) startKakao();
    else startLeaflet();
  })();

  /* ---------- footer visit counter ---------- */
  // small TODAY / TOTAL counter. free public counter (countapi.mileshilliard.com,
  // no key) so it runs on static GitHub Pages without CORS trouble. counted once
  // per session; any failure (ad blocker, offline, API down) just keeps it hidden.
  (function () {
    var box = doc.getElementById('footVisits');
    if (!box || !window.fetch) return;
    var outToday = doc.getElementById('fvToday');
    var outTotal = doc.getElementById('fvTotal');

    var API = 'https://countapi.mileshilliard.com/api/v1';
    var NS = 'dambitstudio_kr';

    function kstDay() {
      var d = new Date();
      try {
        return new Intl.DateTimeFormat('en-CA', {
          timeZone: 'Asia/Seoul', year: 'numeric', month: '2-digit', day: '2-digit'
        }).format(d).replace(/\D/g, '');
      } catch (e) {
        return '' + d.getFullYear() + ('0' + (d.getMonth() + 1)).slice(-2) + ('0' + d.getDate()).slice(-2);
      }
    }

    var day = kstDay();
    var guest = 'dambit-visit-num';          // cache of the numbers for this session
    var seenSession = 'dambit-visit-s-' + day; // this tab already counted today
    var seenBrowser = 'dambit-visit-b-' + day; // this browser already counted today

    function read(store, key) { try { return store.getItem(key); } catch (e) { return null; } }
    function write(store, key, val) { try { store.setItem(key, val); } catch (e) {} }

    function toNum(v) {
      var n = parseInt(v, 10);
      return isFinite(n) && n >= 0 ? n : null;
    }

    function paint(today, total) {
      if (today === null || total === null) { box.hidden = true; return; }
      outToday.textContent = today.toLocaleString('en-US');
      outTotal.textContent = total.toLocaleString('en-US');
      box.hidden = false;
      requestAnimationFrame(function () { box.classList.add('is-on'); });
    }

    function ask(key, mode) {
      var opts = { mode: 'cors', credentials: 'omit', cache: 'no-store', referrerPolicy: 'no-referrer' };
      var ctrl = null;
      var timer = null;
      if (typeof AbortController !== 'undefined') {
        ctrl = new AbortController();
        opts.signal = ctrl.signal;
        timer = setTimeout(function () { ctrl.abort(); }, 7000);
      }
      return fetch(API + '/' + mode + '/' + NS + '_' + key, opts)
        .then(function (res) {
          if (!res.ok) throw new Error('HTTP ' + res.status);
          return res.json();
        })
        .then(function (data) {
          var n = toNum(data && data.value);
          if (n === null) throw new Error('bad value');
          return n;
        })
        .then(function (n) {
          if (timer) clearTimeout(timer);
          return n;
        }, function (err) {
          if (timer) clearTimeout(timer);
          throw err;
        });
    }

    var todayKey = 'day_' + day;
    var totalKey = 'total';

    function cached() {
      var raw = read(window.sessionStorage, guest);
      if (!raw) return null;
      var parts = raw.split(',');
      var t = toNum(parts[0]);
      var all = toNum(parts[1]);
      return t === null || all === null ? null : [t, all];
    }

    function count() {
      return Promise.all([ask(todayKey, 'hit'), ask(totalKey, 'hit')]);
    }

    function readOnly() {
      return Promise.all([ask(todayKey, 'get'), ask(totalKey, 'get')]);
    }

    var done = cached();
    if (done) { paint(done[0], done[1]); return; }        // same tab, another look: cached

    var alreadyCounted = read(window.sessionStorage, seenSession) === '1' ||
      read(window.localStorage, seenBrowser) === '1';

    // first look of the day in this browser counts; later looks only read, and if
    // that read fails (slow or cold key) we count once more rather than show nothing
    var req = alreadyCounted ? readOnly().catch(count) : count();

    req.then(function (res) {
      var t = res[0];
      var all = res[1];
      write(window.sessionStorage, seenSession, '1');
      write(window.localStorage, seenBrowser, '1');
      write(window.sessionStorage, guest, t + ',' + all);
      paint(t, all);
    }).catch(function () {
      box.hidden = true;                                    // never leave NaN / undefined up
    });
  })();

  /* ---------- share ---------- */
  // phones with the web share api open the native sheet (kakao talk, messages...);
  // everywhere else, or when the sheet fails, the page address is copied instead.
  (function () {
    var buttons = Array.prototype.slice.call(doc.querySelectorAll('[data-share]'));
    var toast = doc.getElementById('shareToast');
    if (!buttons.length) return;

    var SHARE_URL = 'https://dambit-studio.github.io/';
    var SHARE_TITLE = '담빛스튜디오 | 대전 유성 사진스튜디오 · 담빛 스냅';
    var SHARE_TEXT = '빛나는 순간을 담다, 오늘이 가장 빛나는 날. 대전 유성 사진스튜디오 담빛스튜디오.';
    var toastTimer = null;

    function say(msg, anchor) {
      if (!toast) return;
      toast.textContent = msg;

      // place the toast right above or below the button that was pressed, kept on
      // screen; over the dark footer it flips to the ivory pill so it stays legible
      var r = anchor.getBoundingClientRect();
      var tw = toast.offsetWidth;
      var th = toast.offsetHeight;
      var vw = doc.documentElement.clientWidth;
      var vh = window.innerHeight;
      var below = r.bottom + 10;
      var above = r.top - th - 10;
      var top = (below + th > vh - 10 && above >= 8) ? above : below;
      var left = r.left + r.width / 2 - tw / 2;
      left = Math.max(12, Math.min(left, vw - tw - 12));
      toast.style.left = left + 'px';
      toast.style.top = top + 'px';
      var foot = doc.querySelector('.site-foot');
      toast.classList.toggle('is-light', !!(foot && top + th > foot.getBoundingClientRect().top));

      toast.classList.add('is-show');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(function () { toast.classList.remove('is-show'); }, 2000);
    }

    function legacyCopy() {
      var ta = doc.createElement('textarea');
      ta.value = SHARE_URL;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.top = '-1000px';
      ta.style.opacity = '0';
      doc.body.appendChild(ta);
      ta.select();
      ta.setSelectionRange(0, SHARE_URL.length);
      var ok = false;
      try { ok = doc.execCommand('copy'); } catch (e) { ok = false; }
      doc.body.removeChild(ta);
      return ok;
    }

    function copyLink(anchor) {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        return navigator.clipboard.writeText(SHARE_URL).then(function () {
          say('링크가 복사되었습니다', anchor);
        }, function () {
          if (legacyCopy()) say('링크가 복사되었습니다', anchor);
          else say('주소를 복사하지 못했습니다', anchor);
        });
      }
      if (legacyCopy()) say('링크가 복사되었습니다', anchor);
      else say('주소를 복사하지 못했습니다', anchor);
    }

    function share(e) {
      var anchor = e.currentTarget;
      if (navigator.share) {
        var p;
        try {
          p = navigator.share({ title: SHARE_TITLE, text: SHARE_TEXT, url: SHARE_URL });
        } catch (err) {
          copyLink(anchor);
          return;
        }
        if (p && typeof p.then === 'function') {
          p.then(function () {}, function (err) {
            if (err && err.name === 'AbortError') return;   // the visitor closed the share sheet
            copyLink(anchor);
          });
        }
        return;
      }
      copyLink(anchor);
    }

    buttons.forEach(function (btn) {
      btn.addEventListener('click', share);
    });
  })();

  /* ---------- section paging (desktop wheel / keyboard) ---------- */
  // On a desktop pointer (mouse / trackpad) one wheel gesture moves the page by one
  // section: a section that fits in one screen lands its heading just under the fixed
  // header, while a taller section (02 STUDIO, 04 PRICE ...) scrolls natively until
  // its bottom edge is reached and only then moves on. Touch devices and
  // reduced-motion visitors keep the browser's natural scrolling.
  (function () {
    var docEl = doc.documentElement;
    var finePointer = window.matchMedia && window.matchMedia('(hover:hover) and (pointer:fine)').matches;
    if (!finePointer || reduce) return;

    var GAP = 26;              // heading offset below the fixed header
    var FIT_SLACK = 48;        // a section overflowing a screen by less than this still counts as one screen
    var WHEEL_QUIET = 160;     // ms of silence that ends a wheel gesture
    var WHEEL_MIN = 8;         // px a gesture must travel before a fitting section pages
    var EDGE_MIN = 6;          // same for a tall section's top/bottom edge

    var stopEls = [
      { el: doc.getElementById('top'), hero: true },
      { el: doc.getElementById('about') },
      { el: doc.getElementById('studio') },
      { el: doc.getElementById('snap') },
      { el: doc.getElementById('price') },
      { el: doc.getElementById('process') },
      { el: doc.getElementById('visit') },
      { el: doc.querySelector('.site-foot'), foot: true }
    ].filter(function (s) { return !!s.el; });
    if (stopEls.length < 2) return;

    function maxScroll() {
      return Math.max(0, docEl.scrollHeight - window.innerHeight);
    }

    // layout top in the document, ignoring the reveal animation's translateY
    function layoutTop(el) {
      var y = 0;
      while (el) { y += el.offsetTop; el = el.offsetParent; }
      return y;
    }

    // measured on demand: the portfolio filter, tab switch or a resize can change heights
    function measure() {
      var vh = window.innerHeight;
      var headH = head ? head.getBoundingClientRect().height : 74;
      var maxY = maxScroll();
      var y = window.scrollY || window.pageYOffset || 0;
      var list = [];
      stopEls.forEach(function (item) {
        var r = item.el.getBoundingClientRect();
        var top = r.top + y;
        var bottom = r.bottom + y;
        var start;
        if (item.hero) start = 0;
        else if (item.foot) start = maxY;
        else {
          // align the section's eyebrow line just below the fixed header
          var eb = item.el.querySelector('.eyebrow');
          var ebTop = eb ? layoutTop(eb) : top;
          start = ebTop - headH - GAP;
        }
        start = Math.max(0, Math.min(maxY, Math.round(start)));
        var end = Math.max(0, Math.min(maxY, Math.round(bottom - vh)));
        var fits = end <= start + FIT_SLACK;
        list.push({
          el: item.el,
          start: start,
          end: fits ? start : Math.max(start, end),
          fits: fits
        });
      });
      return list;
    }

    function currentIndex(stops, y) {
      var idx = 0;
      for (var i = 0; i < stops.length; i++) {
        if (stops[i].start <= y + 3) idx = i;
      }
      return idx;
    }

    // where an upward step into the previous section lands:
    // a genuinely tall section resumes at its bottom page, while a section of up to
    // about one and a half screens opens at its heading instead (so the title stays in view)
    function upTarget(prev, vh) {
      if (prev.fits) return prev.start;
      return (prev.end - prev.start) > Math.max(160, vh * 0.6) ? prev.end : prev.start;
    }

    /* ----- smooth scroll ----- */
    var animId = 0;
    var animating = false;
    var lockUntil = 0;

    function easeInOutCubic(t) {
      return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    }

    function cancelAnim() {
      if (animId) cancelAnimationFrame(animId);
      animId = 0;
      animating = false;
      docEl.classList.remove('is-paging');
    }

    function animateTo(target) {
      var maxY = maxScroll();
      target = Math.round(Math.max(0, Math.min(maxY, target)));
      var from = window.scrollY || window.pageYOffset || 0;
      var dist = target - from;
      if (Math.abs(dist) < 2) return;
      cancelAnim();
      animating = true;
      docEl.classList.add('is-paging');
      var dur = Math.min(900, Math.max(420, Math.abs(dist) * 0.42 + 260));
      var t0 = performance.now();
      function step(now) {
        var p = Math.min(1, (now - t0) / dur);
        window.scrollTo(0, from + dist * easeInOutCubic(p));
        if (p < 1) {
          animId = requestAnimationFrame(step);
        } else {
          animId = 0;
          animating = false;
          docEl.classList.remove('is-paging');
          window.scrollTo(0, target);
          lockUntil = performance.now() + 120;
        }
      }
      animId = requestAnimationFrame(step);
    }

    /* ----- wheel gesture state ----- */
    var lastWheelAt = 0;
    var gestureDelta = 0;
    var gestureDone = false;   // this wheel burst already paged; swallow its inertia tail

    function blocked(target) {
      if (doc.querySelector('dialog[open]')) return true;        // lightbox
      if (body.classList.contains('menu-open')) return true;     // mobile menu
      if (target && target.closest) {
        // map zoom / drag keeps its own wheel
        if (target.closest('#studioMap, .map-canvas, .leaflet-container')) return true;
        // any element that scrolls on its own keeps its scroll
        var el = target;
        var guard = 0;
        while (el && el !== body && el !== docEl && guard++ < 12) {
          var st = getComputedStyle(el);
          if (/(auto|scroll|overlay)/.test(st.overflowY) && el.scrollHeight > el.clientHeight + 4) return true;
          el = el.parentElement;
        }
      }
      return false;
    }

    function wheelDelta(e, vh) {
      var dy = e.deltaY;
      if (e.deltaMode === 1) dy *= 16;
      else if (e.deltaMode === 2) dy *= vh;
      return dy;
    }

    function onWheel(e) {
      if (e.ctrlKey || e.defaultPrevented) return;
      var now = performance.now();
      var vh = window.innerHeight;
      var dy = wheelDelta(e, vh);
      if (!dy || Math.abs(dy) < Math.abs(e.deltaX || 0)) { lastWheelAt = now; return; }
      if (blocked(e.target)) return;

      if (now - lastWheelAt > WHEEL_QUIET) { gestureDelta = 0; gestureDone = false; }
      lastWheelAt = now;

      if (animating || now < lockUntil) { e.preventDefault(); return; }
      if (gestureDone) { e.preventDefault(); return; }

      var dir = dy > 0 ? 1 : -1;
      if ((gestureDelta > 0 && dir < 0) || (gestureDelta < 0 && dir > 0)) gestureDelta = 0;
      gestureDelta += dy;

      var stops = measure();
      var y = window.scrollY || window.pageYOffset || 0;
      var i = currentIndex(stops, y);
      var cur = stops[i];
      var next = stops[i + 1] || null;
      var prev = stops[i - 1] || null;

      function pageTo(target) {
        e.preventDefault();
        gestureDone = true;
        animateTo(target);
      }

      if (cur.fits) {
        // a section inside one screen: wait for a small push, then move a whole section
        e.preventDefault();
        if (Math.abs(gestureDelta) < WHEEL_MIN) return;
        if (dir > 0) {
          pageTo(next ? next.start : maxScroll());
        } else {
          if (y > cur.start + 8) pageTo(cur.start);
          else if (prev) pageTo(upTarget(prev, vh));
          else pageTo(cur.start);
        }
        return;
      }

      // taller than one screen: scroll naturally inside; a wheel push that would spill
      // past the section first settles on its bottom/top edge, and the next push moves on
      if (dir > 0) {
        if (y >= cur.end - 1) {
          e.preventDefault();
          if (Math.abs(gestureDelta) < EDGE_MIN) return;
          pageTo(next ? next.start : maxScroll());
        } else if (y + dy > cur.end) {
          e.preventDefault();
          if (Math.abs(gestureDelta) < EDGE_MIN) return;
          pageTo(cur.end);
        }
      } else {
        if (y <= cur.start + 1) {
          e.preventDefault();
          if (Math.abs(gestureDelta) < EDGE_MIN) return;
          if (prev) pageTo(upTarget(prev, vh));
          else pageTo(cur.start);
        } else if (y + dy < cur.start) {
          e.preventDefault();
          if (Math.abs(gestureDelta) < EDGE_MIN) return;
          pageTo(cur.start);
        }
      }
    }
    window.addEventListener('wheel', onWheel, { passive: false });

    /* ----- keyboard ----- */
    function isTyping(el) {
      if (!el) return false;
      var tag = el.tagName;
      return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || el.isContentEditable;
    }
    function isControl(el) {
      return !!(el && el.closest && el.closest('a, button, summary, input, textarea, select, [role="button"], [role="tab"], [tabindex]'));
    }

    function onKey(e) {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (blocked(e.target) || isTyping(e.target)) return;
      var k = e.key;
      if (k === 'Home' || k === 'End') {
        e.preventDefault();
        animateTo(k === 'Home' ? 0 : maxScroll());
        return;
      }
      var forward = k === 'PageDown' || k === 'ArrowDown' || (k === ' ' && !e.shiftKey);
      var backward = k === 'PageUp' || k === 'ArrowUp' || (k === ' ' && e.shiftKey);
      if (!forward && !backward) return;
      if (k === ' ' && isControl(e.target)) return;   // Space presses the focused control
      if (animating) { e.preventDefault(); return; }

      var dir = forward ? 1 : -1;
      var vh = window.innerHeight;
      var stops = measure();
      var y = window.scrollY || window.pageYOffset || 0;
      var i = currentIndex(stops, y);
      var cur = stops[i];
      var next = stops[i + 1] || null;
      var prev = stops[i - 1] || null;
      var isArrow = k === 'ArrowDown' || k === 'ArrowUp';

      if (cur.fits) {
        e.preventDefault();
        if (dir > 0) animateTo(next ? next.start : maxScroll());
        else if (y > cur.start + 8) animateTo(cur.start);
        else animateTo(prev ? upTarget(prev, vh) : cur.start);
        return;
      }
      if (isArrow) {
        // inside a tall section the arrow keys scroll naturally, but never spill past its edge
        if (dir > 0 && y + 44 >= cur.end) {
          e.preventDefault();
          animateTo(y >= cur.end - 1 ? (next ? next.start : maxScroll()) : cur.end);
        } else if (dir < 0 && y - 44 <= cur.start) {
          e.preventDefault();
          animateTo(y <= cur.start + 1 ? (prev ? upTarget(prev, vh) : cur.start) : cur.start);
        }
        return;
      }
      // PageUp / PageDown / Space inside a tall section: one smooth screenful, clamped to the section
      e.preventDefault();
      if (dir > 0) {
        if (y >= cur.end - 2) animateTo(next ? next.start : maxScroll());
        else animateTo(Math.min(cur.end, y + vh * 0.86));
      } else {
        if (y <= cur.start + 2) animateTo(prev ? upTarget(prev, vh) : cur.start);
        else animateTo(Math.max(cur.start, y - vh * 0.86));
      }
    }
    window.addEventListener('keydown', onKey);

    /* ----- in-page links (nav, footer, scroll cue) land on the same stops ----- */
    doc.addEventListener('click', function (e) {
      var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
      if (!a) return;
      var href = a.getAttribute('href');
      if (!href || href.charAt(0) !== '#' || href.length < 2) return;
      var id = href.slice(1);
      var stops = measure();
      var hit = -1;
      for (var i = 0; i < stops.length; i++) {
        if (stops[i].el.id === id) { hit = i; break; }
      }
      if (hit < 0) return;
      e.preventDefault();
      gestureDelta = 0;
      gestureDone = false;
      lastWheelAt = 0;
      animateTo(stops[hit].start);
    });

    window.addEventListener('resize', function () {
      if (animating) cancelAnim();
    });

    /* ----- back to top button: ride the same smooth scroll, resetting any wheel gesture ----- */
    var toTopBtn = doc.getElementById('toTop');
    if (toTopBtn) {
      toTopBtn.addEventListener('click', function () {
        gestureDelta = 0;
        gestureDone = false;
        lastWheelAt = 0;
        animateTo(0);
      });
    }
  })();

  /* ---------- back to top (touch / reduced motion) ---------- */
  // the desktop pager above owns the click when it is active; on touch devices
  // and for reduced-motion visitors the button scrolls to the very top on its own
  (function () {
    var btn = doc.getElementById('toTop');
    if (!btn) return;
    var fine = window.matchMedia && window.matchMedia('(hover:hover) and (pointer:fine)').matches;
    if (fine && !reduce) return;
    btn.addEventListener('click', function () {
      if (reduce) window.scrollTo(0, 0);
      else window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  })();

  /* ---------- year ---------- */
  var year = doc.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();
})();
