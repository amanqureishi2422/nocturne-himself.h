/**
 * NOCTURNE — Aks-e-Rooh (عکسِ روح) Section Controller
 *
 * Renders the Aks-e-Rooh experience gallery from NocturneAksRegistry
 * and manages the fullscreen interactive stage, controls, lifecycle, and cleanup.
 */

(function (root) {
  'use strict';

  var _activeInstance = null;
  var _previousFocus = null;

  function $(id) { return document.getElementById(id); }

  function renderGallery() {
    var gallery = $('aks-gallery');
    if (!gallery || !root.NocturneAksRegistry) return;

    var items = root.NocturneAksRegistry.getAll();
    gallery.innerHTML = '';

    items.forEach(function (item) {
      var card = document.createElement('button');
      card.type = 'button';
      card.className = 'aks-card';
      card.setAttribute('data-aks-id', item.id);
      card.innerHTML =
        '<div class="aks-card-top">' +
        '<div class="aks-card-icon" aria-hidden="true">' +
        '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">' +
        '<path d="M12 21c-4.5-3.5-7-6.8-7-10.5A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 7 3.5C19 14.2 16.5 17.5 12 21z"/>' +
        '<path d="M12 11v10"/>' +
        '</svg>' +
        '</div>' +
        '<span class="aks-card-kicker"></span>' +
        '</div>' +
        '<div class="aks-card-body">' +
        '<h3></h3>' +
        '<p></p>' +
        '</div>' +
        '<span class="aks-card-cta"><span class="aks-card-cta-text"></span> <span aria-hidden="true">↗</span></span>';

      card.querySelector('.aks-card-kicker').textContent = item.kicker || 'Interactive';
      card.querySelector('.aks-card-body h3').textContent = item.title || '';
      card.querySelector('.aks-card-body p').textContent = item.description || '';
      card.querySelector('.aks-card-cta-text').textContent = item.cta || 'Open experience';

      card.addEventListener('click', function () {
        openExperience(item.id, card);
      });

      gallery.appendChild(card);
    });
  }

  function setPlayButtonState(playing) {
    var btn = $('aks-audio-toggle');
    if (!btn) return;
    btn.classList.toggle('is-playing', Boolean(playing));
    btn.setAttribute('aria-label', playing ? 'Pause music' : 'Play music');
    var playIcon = btn.querySelector('.aks-icon-play');
    var pauseIcon = btn.querySelector('.aks-icon-pause');
    var label = btn.querySelector('.aks-btn-label');
    if (playIcon) playIcon.style.display = playing ? 'none' : 'inline-block';
    if (pauseIcon) pauseIcon.style.display = playing ? 'inline-block' : 'none';
    if (label) label.textContent = playing ? 'Pause' : 'Play';
  }

  function setOverlay(opts) {
    var overlay = $('aks-stage-overlay');
    if (!overlay) return;
    if (!opts || opts.visible === false) {
      overlay.hidden = true;
      return;
    }
    overlay.hidden = false;
    var kickerEl = $('aks-overlay-kicker');
    var headingEl = $('aks-overlay-heading');
    var copyEl = $('aks-overlay-copy');
    var btnEl = $('aks-overlay-btn');
    var noteEl = $('aks-overlay-note');

    if (kickerEl && opts.kicker !== undefined) kickerEl.textContent = opts.kicker;
    if (headingEl && opts.heading !== undefined) headingEl.textContent = opts.heading;
    if (copyEl && opts.copy !== undefined) copyEl.textContent = opts.copy;
    if (noteEl && opts.note !== undefined) {
      noteEl.textContent = opts.note;
      noteEl.hidden = !opts.note;
    }
    if (btnEl) {
      if (opts.buttonText !== undefined) btnEl.textContent = opts.buttonText;
      btnEl.disabled = Boolean(opts.buttonDisabled);
      btnEl.onclick = typeof opts.onButtonClick === 'function' ? opts.onButtonClick : null;
    }
  }

  function setOverlayNote(text) {
    var noteEl = $('aks-overlay-note');
    if (!noteEl) return;
    noteEl.textContent = text || '';
    noteEl.hidden = !text;
  }

  function setQuoteVisible(visible, text) {
    var q = $('aks-stage-quote');
    if (!q) return;
    if (text !== undefined) q.textContent = text;
    q.hidden = !visible;
  }

  function openExperience(id, triggerEl) {
    var def = root.NocturneAksRegistry && root.NocturneAksRegistry.getById(id);
    var stage = $('aks-stage');
    var host = $('aks-canvas-host');
    var titleEl = $('aks-stage-title');
    var kickerEl = $('aks-stage-kicker');
    if (!def || !stage || !host) return;

    closeExperience();

    _previousFocus = triggerEl || document.activeElement;
    if (titleEl) titleEl.textContent = def.title || 'Aks-e-Rooh';
    if (kickerEl) kickerEl.textContent = 'Aks-e-Rooh · عکسِ روح';

    setPlayButtonState(false);
    setQuoteVisible(false, '');
    document.body.style.overflow = 'hidden';
    stage.hidden = false;
    stage.setAttribute('aria-hidden', 'false');

    _activeInstance = def.mount(host, {
      setOverlay: setOverlay,
      setOverlayNote: setOverlayNote,
      setPlayState: setPlayButtonState,
      setQuoteVisible: setQuoteVisible,
      closeExperience: closeExperience
    });
  }

  function closeExperience() {
    var stage = $('aks-stage');
    var host = $('aks-canvas-host');
    if (_activeInstance && typeof _activeInstance.unmount === 'function') {
      _activeInstance.unmount();
    }
    _activeInstance = null;
    if (host) host.innerHTML = '';
    if (stage) {
      stage.hidden = true;
      stage.setAttribute('aria-hidden', 'true');
    }
    document.body.style.overflow = '';
    setPlayButtonState(false);
    setQuoteVisible(false, '');
    if (_previousFocus && typeof _previousFocus.focus === 'function') {
      try { _previousFocus.focus(); } catch (e) { }
    }
    _previousFocus = null;
  }

  function init() {
    renderGallery();

    var backBtn = $('aks-stage-back');
    var audioBtn = $('aks-audio-toggle');
    var resetBtn = $('aks-view-reset');

    if (backBtn) {
      backBtn.addEventListener('click', closeExperience);
    }
    if (audioBtn) {
      audioBtn.addEventListener('click', function () {
        if (_activeInstance && typeof _activeInstance.toggleAudio === 'function') {
          _activeInstance.toggleAudio();
        }
      });
    }
    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        if (_activeInstance && typeof _activeInstance.resetView === 'function') {
          _activeInstance.resetView();
        }
      });
    }

    document.addEventListener('keydown', function (e) {
      var stage = $('aks-stage');
      if (e.key === 'Escape' && stage && !stage.hidden) {
        closeExperience();
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  root.NocturneAksERooh = {
    open: openExperience,
    close: closeExperience
  };
})(typeof window !== 'undefined' ? window : this);
