/**
 * NOCTURNE — Supplications Module
 *
 * 3-screen editorial journal flow (Categories -> Category Dua List -> Dua Detail)
 * using all supplications configured in NocturneConfig.supplications.
 * Preserves the one-time-per-session transliteration notice before Start.
 */

(function (root) {
  'use strict';

  var CATEGORIES = [
    {
      id: 'relief',
      title: 'Relief & Ease',
      description: 'When things feel heavy',
      itemIds: [
        'dua-distress-hardship',
        'dua-distressed',
        'dua-ease-task',
        'dua-debt-difficulty',
        'dua-healing'
      ]
    },
    {
      id: 'protection',
      title: 'Nazar and Protection',
      description: "Seeking Allah's refuge",
      itemIds: [
        'dua-wellbeing',
        'dua-angry',
        'dua-burden',
        'dua-evil-within',
        'dua-shaytan-influence'
      ]
    },
    {
      id: 'forgiveness',
      title: 'Forgiveness & Mercy',
      description: 'Turning back to Allah',
      itemIds: [
        'dua-forgiveness',
        'dua-day-of-judgment',
        'dua-forgiveness-mercy',
        'dua-forgiveness-everyone'
      ]
    },
    {
      id: 'faith',
      title: 'Faith & Trust',
      description: 'Reliance upon Him alone',
      itemIds: [
        'dua-faith',
        'dua-affairs',
        'dua-rely-allah',
        'dua-accept-deeds'
      ]
    },
    {
      id: 'character',
      title: 'Character & Heart',
      description: 'For a pure heart & soul',
      itemIds: [
        'dua-good-character',
        'dua-clean-heart'
      ]
    },
    {
      id: 'daily',
      title: 'Daily & Hereafter',
      description: 'For everyday & eternal good',
      itemIds: [
        'dua-world-hereafter',
        'dua-leaving-home',
        'dua-children-generations'
      ]
    },
    {
      id: 'patience',
      title: 'Patience & Steadfastness',
      description: 'For strength, sabr & trust',
      itemIds: [
        'dua-araf-126',
        'dua-baqarah-250',
        'dua-ibrahim-12',
        'dua-kahf-10'
      ]
    }
  ];

  var _folder = 'Supplications/';
  var _items = [];
  var _groupedCategories = [];
  var _currentCategory = null;
  var _hasStarted = false;
  var _pagerPages = [];
  var _pagerIndex = 0;

  function $(id) { return document.getElementById(id); }

  function getSupplicationsConfig() {
    var cfg = (root.NocturneConfig && root.NocturneConfig.supplications) || {};
    return {
      folder: cfg.folder || 'Supplications/',
      items: Array.isArray(cfg.items) ? cfg.items : []
    };
  }

  function buildImagePath(folder, file) {
    var base = folder.endsWith('/') ? folder : folder + '/';
    return base + encodeURIComponent(file);
  }

  function buildCategories(items) {
    var byId = Object.create(null);
    items.forEach(function (item) {
      if (item && item.id) byId[item.id] = item;
    });

    var assigned = Object.create(null);
    var groups = CATEGORIES.map(function (cat) {
      var catItems = [];
      cat.itemIds.forEach(function (id) {
        if (byId[id]) {
          catItems.push(byId[id]);
          assigned[id] = true;
        }
      });
      return {
        id: cat.id,
        title: cat.title,
        description: cat.description,
        items: catItems
      };
    });

    // Ensure any future items added in config.js are always included
    items.forEach(function (item, idx) {
      var key = (item && item.id) || ('idx-' + idx);
      if (assigned[key]) return;
      var target = null;
      if (item && item.category) {
        var needle = String(item.category).toLowerCase();
        target = groups.find(function (g) {
          return g.id === needle || g.title.toLowerCase() === needle;
        });
      }
      (target || groups[groups.length - 1]).items.push(item);
    });

    return groups.filter(function (g) { return g.items.length > 0; });
  }

  function scrollAppIntoViewIfNeeded() {
    var app = $('sup-app');
    if (!app) return;
    setTimeout(function () {
      var rect = app.getBoundingClientRect();
      if (rect.top < 72 || rect.top > window.innerHeight * 0.7) {
        app.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 35);
  }

  function showScreen(screenName) {
    var map = {
      categories: $('sup-screen-categories'),
      list: $('sup-screen-list'),
      detail: $('sup-screen-detail')
    };

    Object.keys(map).forEach(function (key) {
      var el = map[key];
      if (!el) return;
      var active = key === screenName;
      el.hidden = !active;
      el.classList.toggle('is-active', active);
    });
  }

  function syncIntroAndAppVisibility() {
    var introView = $('supplications-intro');
    var app = $('sup-app');
    if (introView) introView.hidden = _hasStarted;
    if (app) app.hidden = !_hasStarted;
  }

  function renderCategories() {
    var grid = $('sup-category-grid');
    if (!grid) return;
    grid.innerHTML = '';

    _groupedCategories.forEach(function (cat, idx) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'sup-category';

      var topRow = document.createElement('span');
      topRow.className = 'sup-category-top';

      var num = document.createElement('span');
      num.className = 'sup-num';
      num.textContent = String(idx + 1).padStart(2, '0') + ' / COLLECTION';

      var catArrow = document.createElement('span');
      catArrow.className = 'sup-category-arrow';
      catArrow.setAttribute('aria-hidden', 'true');
      catArrow.textContent = '\u2197';

      topRow.appendChild(num);
      topRow.appendChild(catArrow);

      var body = document.createElement('span');
      var title = document.createElement('strong');
      title.textContent = cat.title;

      var sub = document.createElement('small');
      var countLabel = cat.items.length === 1 ? '1 dua' : cat.items.length + ' duas';
      sub.textContent = cat.description ? cat.description + ' · ' + countLabel : countLabel;

      body.appendChild(title);
      body.appendChild(sub);

      btn.appendChild(topRow);
      btn.appendChild(body);

      btn.addEventListener('click', function () {
        openCategory(cat);
      });

      grid.appendChild(btn);
    });
  }

  function openCategory(cat) {
    if (!cat) return;
    _currentCategory = cat;

    var nameEl = $('sup-category-name');
    var headingEl = $('sup-list-heading');
    var descEl = $('sup-list-desc');
    var listEl = $('supplications-list');

    if (nameEl) nameEl.textContent = cat.title;
    if (headingEl) headingEl.textContent = cat.title;
    if (descEl) descEl.textContent = cat.description || 'A small selection for the moments that matter.';

    if (listEl) {
      listEl.innerHTML = '';
      cat.items.forEach(function (item, idx) {
        var row = document.createElement('button');
        row.type = 'button';
        row.className = 'sup-dua-row';

        var idxEl = document.createElement('span');
        idxEl.className = 'sup-dua-index';
        idxEl.setAttribute('aria-hidden', 'true');
        idxEl.textContent = String(idx + 1).padStart(2, '0');

        var textWrap = document.createElement('span');
        textWrap.className = 'sup-dua-row-text';

        var strong = document.createElement('strong');
        strong.textContent = item.title || '';
        textWrap.appendChild(strong);

        var subText = item.reference || item.subtitle || item.source || '';
        if (subText) {
          var small = document.createElement('small');
          small.textContent = subText;
          textWrap.appendChild(small);
        }

        var arrow = document.createElement('span');
        arrow.className = 'sup-arrow';
        arrow.setAttribute('aria-hidden', 'true');
        arrow.textContent = '\u203A';

        row.appendChild(idxEl);
        row.appendChild(textWrap);
        row.appendChild(arrow);

        row.addEventListener('click', function () {
          showDetail(item, cat);
        });

        listEl.appendChild(row);
      });
    }

    showScreen('list');
    scrollAppIntoViewIfNeeded();
  }

  function showDetail(item, category) {
    if (!item) return;

    var catEl = $('supplication-detail-category');
    var titleEl = $('supplication-detail-title');
    var subEl = $('supplication-detail-subtitle');
    var refEl = $('supplication-detail-ref');
    var artworkWrap = $('supplication-artwork-wrap');
    var imgEl = $('supplication-detail-img');
    var textWrap = $('supplication-text-wrap');
    var translitEl = $('supplication-detail-transliteration');
    var transEl = $('supplication-detail-translation');
    var noteBlock = $('supplication-note-block');
    var noteEl = $('supplication-detail-note');
    var sourceEl = $('supplication-detail-source');

    var catTitle = (category && category.title) || (_currentCategory && _currentCategory.title) || 'Supplication';
    if (catEl) catEl.textContent = catTitle;
    if (titleEl) titleEl.textContent = item.title || '';

    var subtitleText = item.subtitle || item.reference || '';
    if (subEl) {
      subEl.hidden = !subtitleText;
      subEl.textContent = subtitleText;
    }

    if (refEl) {
      refEl.textContent = item.reference ? item.reference : 'SUPPLICATION · READING AREA';
    }

    var bismillahWrap = $('sup-bismillah-wrap');
    if (bismillahWrap) {
      bismillahWrap.hidden = item.showBismillah === false;
    }

    var singleRule = $('sup-single-rule');
    var pagerEl = $('sup-pager');
    var pagerTrack = $('sup-pager-track');

    if (Array.isArray(item.pages) && item.pages.length > 0 && pagerEl && pagerTrack) {
      if (artworkWrap) artworkWrap.hidden = true;
      if (textWrap) textWrap.hidden = true;
      if (singleRule) singleRule.hidden = true;
      if (transEl) {
        transEl.hidden = true;
        transEl.innerHTML = '';
      }
      if (imgEl) {
        imgEl.classList.remove('is-portrait');
        imgEl.removeAttribute('src');
        imgEl.alt = '';
      }
      if (translitEl) translitEl.textContent = '';

      _pagerPages = item.pages;
      _pagerIndex = 0;
      pagerTrack.innerHTML = '';

      item.pages.forEach(function (page, idx) {
        var slide = document.createElement('div');
        slide.className = 'sup-pager-slide';

        if (page.file) {
          var artWrap = document.createElement('div');
          artWrap.className = 'supplication-artwork-wrap';
          var pImg = document.createElement('img');
          pImg.className = 'supplication-artwork' + (page.portraitArtwork ? ' is-portrait' : '');
          pImg.src = buildImagePath(_folder, page.file);
          pImg.alt = (item.title || 'Supplication') + (page.label ? ' — ' + page.label : '');
          pImg.decoding = 'async';
          if (page.mobileFile) {
            var pic = document.createElement('picture');
            var srcMobile = document.createElement('source');
            srcMobile.media = '(max-width: 767px), (display-mode: standalone) and (max-width: 900px)';
            srcMobile.srcset = buildImagePath(_folder, page.mobileFile);
            pic.appendChild(srcMobile);
            pic.appendChild(pImg);
            artWrap.appendChild(pic);
          } else {
            artWrap.appendChild(pImg);
          }
          slide.appendChild(artWrap);
        } else if (page.transliteration) {
          var textWrapSlide = document.createElement('div');
          textWrapSlide.className = 'supplication-text-wrap is-long-translit';
          var translitP = document.createElement('p');
          translitP.className = 'supplication-detail-transliteration sup-translit-luxury';
          translitP.textContent = page.transliteration;
          textWrapSlide.appendChild(translitP);
          slide.appendChild(textWrapSlide);
        }

        var rule = document.createElement('div');
        rule.className = 'sup-rule';
        rule.setAttribute('aria-hidden', 'true');
        slide.appendChild(rule);

        var pTrans = document.createElement('p');
        pTrans.className = 'sup-translation is-multi';
        var verseWrap = document.createElement('span');
        verseWrap.className = 'sup-translation-verse';
        var vNum = page.verseNumber || String(idx + 1);
        var badge = document.createElement('span');
        badge.className = 'sup-verse-badge';
        badge.textContent = vNum + '.';
        verseWrap.appendChild(badge);
        var vBody = document.createElement('span');
        vBody.className = 'sup-verse-text';
        vBody.textContent = page.translation || '';
        verseWrap.appendChild(vBody);
        pTrans.appendChild(verseWrap);
        slide.appendChild(pTrans);

        pagerTrack.appendChild(slide);
      });

      pagerEl.hidden = false;
      updatePagerView(false);
    } else {
      _pagerPages = [];
      _pagerIndex = 0;
      if (pagerEl) pagerEl.hidden = true;
      if (pagerTrack) pagerTrack.innerHTML = '';
      if (singleRule) singleRule.hidden = false;
      if (transEl) transEl.hidden = false;

      if (item.file) {
        if (artworkWrap) artworkWrap.hidden = false;
        if (textWrap) textWrap.hidden = true;
        if (imgEl) {
          var useMobileArt = Boolean(
            item.mobileFile &&
            root.matchMedia &&
            root.matchMedia('(max-width: 767px), (display-mode: standalone) and (max-width: 900px)').matches
          );
          imgEl.classList.toggle('is-portrait', Boolean(item.portraitArtwork));
          imgEl.classList.toggle('is-compact', Boolean(item.compactArtwork));
          imgEl.src = buildImagePath(_folder, useMobileArt ? item.mobileFile : item.file);
          imgEl.alt = (item.title || 'Supplication') + (item.reference ? ' (' + item.reference + ')' : '');
        }
        if (translitEl) translitEl.textContent = '';
      } else {
        if (artworkWrap) artworkWrap.hidden = true;
        if (imgEl) {
          imgEl.classList.remove('is-portrait');
          imgEl.classList.remove('is-compact');
          imgEl.removeAttribute('src');
          imgEl.alt = '';
        }
        if (textWrap) textWrap.hidden = false;
        if (translitEl) translitEl.textContent = item.transliteration || '';
      }

      if (transEl) {
        transEl.innerHTML = '';
        if (Array.isArray(item.translations) && item.translations.length > 0) {
          transEl.classList.add('is-multi');
          item.translations.forEach(function (entry) {
            var p = document.createElement('span');
            p.className = 'sup-translation-verse';
            if (entry && entry.label) {
              var badge = document.createElement('span');
              badge.className = 'sup-verse-badge';
              badge.textContent = entry.label + '.';
              p.appendChild(badge);
            }
            var body = document.createElement('span');
            body.className = 'sup-verse-text';
            body.textContent = (entry && entry.text) ? entry.text : String(entry || '');
            p.appendChild(body);
            transEl.appendChild(p);
          });
        } else {
          transEl.classList.remove('is-multi');
          transEl.textContent = item.translation || item.meaning || '';
        }
      }
    }

    var hasNote = Boolean(item.note);
    if (noteEl) noteEl.textContent = hasNote ? item.note : '';
    if (noteBlock) noteBlock.hidden = !hasNote;

    if (sourceEl) {
      sourceEl.textContent = item.source
        ? 'Source: ' + item.source
        : (item.reference || 'Nocturne Supplications');
    }

    _hasStarted = true;
    syncIntroAndAppVisibility();
    showScreen('detail');
    scrollAppIntoViewIfNeeded();
  }

  function showCategoriesScreen() {
    _currentCategory = null;
    syncIntroAndAppVisibility();
    showScreen('categories');
  }

  function startSupplications() {
    _hasStarted = true;
    syncIntroAndAppVisibility();
    showCategoriesScreen();
  }

  function closeDetailToList() {
    if (_currentCategory) {
      showScreen('list');
      scrollAppIntoViewIfNeeded();
    } else {
      showCategoriesScreen();
    }
  }

  function openPanel(shouldScroll) {
    var panel = $('supplications-panel');
    var card = $('supplications-entry-card');
    var label = $('supplications-card-link-text');
    if (!panel) return;

    panel.hidden = false;
    if (card) card.setAttribute('aria-expanded', 'true');
    if (label) label.textContent = 'Close supplications';

    syncIntroAndAppVisibility();
    if (_hasStarted && !_currentCategory) {
      showScreen('categories');
    }

    if (shouldScroll) {
      setTimeout(function () {
        panel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }, 60);
    }
  }

  function updatePagerView(animate) {
    var track = $('sup-pager-track');
    var prevBtn = $('sup-pager-prev');
    var nextBtn = $('sup-pager-next');
    var statusEl = $('sup-pager-status');
    var total = _pagerPages.length;
    if (!track || total === 0) return;

    if (!animate) {
      track.style.transition = 'none';
    } else {
      track.style.transition = '';
    }
    track.style.transform = 'translate3d(-' + (_pagerIndex * 100) + '%, 0, 0)';
    if (!animate) {
      // Force reflow so subsequent clicks animate smoothly
      void track.offsetWidth;
      track.style.transition = '';
    }

    if (prevBtn) prevBtn.disabled = _pagerIndex <= 0;
    if (nextBtn) nextBtn.disabled = _pagerIndex >= total - 1;
    if (statusEl) {
      var page = _pagerPages[_pagerIndex] || {};
      var labelPrefix = page.label ? page.label + ' · ' : '';
      statusEl.textContent = labelPrefix + (_pagerIndex + 1) + ' / ' + total;
    }
  }

  function goToPagerPage(nextIndex) {
    var total = _pagerPages.length;
    if (total === 0) return;
    var clamped = Math.max(0, Math.min(total - 1, nextIndex));
    if (clamped === _pagerIndex) return;
    _pagerIndex = clamped;
    updatePagerView(true);
  }

  function togglePanel() {
    var panel = $('supplications-panel');
    var card = $('supplications-entry-card');
    var label = $('supplications-card-link-text');
    if (!panel) return;

    var willOpen = panel.hidden;
    panel.hidden = !willOpen;

    if (card) card.setAttribute('aria-expanded', String(willOpen));
    if (label) label.textContent = willOpen ? 'Close supplications' : 'Open supplications';

    if (willOpen) {
      syncIntroAndAppVisibility();
      if (_hasStarted) showCategoriesScreen();
      setTimeout(function () {
        panel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }, 60);
    }
  }

  function init() {
    var cfg = getSupplicationsConfig();
    _folder = cfg.folder;
    _items = cfg.items;
    _groupedCategories = buildCategories(_items);

    renderCategories();
    showScreen('categories');
    syncIntroAndAppVisibility();

    var card = $('supplications-entry-card');
    if (card) {
      card.addEventListener('click', togglePanel);
      card.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          togglePanel();
        }
      });
    }

    var startBtn = $('supplications-start-btn');
    if (startBtn) {
      startBtn.addEventListener('click', startSupplications);
    }

    var backToCategoriesBtn = $('sup-back-categories');
    if (backToCategoriesBtn) {
      backToCategoriesBtn.addEventListener('click', function () {
        showCategoriesScreen();
        scrollAppIntoViewIfNeeded();
      });
    }

    var backBtn = $('supplication-back');
    if (backBtn) {
      backBtn.addEventListener('click', closeDetailToList);
    }

    var pagerPrev = $('sup-pager-prev');
    if (pagerPrev) {
      pagerPrev.addEventListener('click', function () {
        goToPagerPage(_pagerIndex - 1);
      });
    }

    var pagerNext = $('sup-pager-next');
    if (pagerNext) {
      pagerNext.addEventListener('click', function () {
        goToPagerPage(_pagerIndex + 1);
      });
    }

    var pagerViewport = $('sup-pager-viewport');
    if (pagerViewport) {
      var touchStartX = 0;
      var touchStartY = 0;
      pagerViewport.addEventListener('touchstart', function (e) {
        if (!e.touches || e.touches.length !== 1) return;
        touchStartX = e.touches[0].clientX;
        touchStartY = e.touches[0].clientY;
      }, { passive: true });
      pagerViewport.addEventListener('touchend', function (e) {
        if (!e.changedTouches || e.changedTouches.length !== 1) return;
        var dx = e.changedTouches[0].clientX - touchStartX;
        var dy = e.changedTouches[0].clientY - touchStartY;
        if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.2) {
          if (dx < 0) goToPagerPage(_pagerIndex + 1);
          else goToPagerPage(_pagerIndex - 1);
        }
      }, { passive: true });
    }

    // Clicking Supplications in desktop or mobile nav opens the panel
    var navLinks = document.querySelectorAll('.nav a[href="#supplications"], .mobile-nav a[href="#supplications"]');
    navLinks.forEach(function (link) {
      link.addEventListener('click', function () {
        openPanel(false);
      });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  root.NocturneSupplications = {
    open: openPanel,
    showList: closeDetailToList,
    showCategories: showCategoriesScreen
  };

})(typeof self !== 'undefined' ? self : this);
