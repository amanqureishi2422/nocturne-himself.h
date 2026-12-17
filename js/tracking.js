/**
 * NOCTURNE — Event Tracking Module
 *
 * All activity notifications are dispatched strictly via server-side `/api/activity`
 * using authenticated session cookies and server-side deduplication.
 * No third-party email credentials or client-side sending logic exist in the browser.
 */

(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory(require('./config.js'));
  } else {
    root.NocturneTracking = factory(root.NocturneConfig);
  }
})(typeof self !== 'undefined' ? self : this, function (config) {
  'use strict';

  const cfg = config || (typeof window !== 'undefined' && window.NocturneConfig) || {
    project: { deviceStorageKey: 'nocturne_device_id' }
  };

  function getAnonymousDeviceId() {
    const key = (cfg.project && cfg.project.deviceStorageKey) || 'nocturne_device_id';
    try {
      let id = localStorage.getItem(key);
      if (!id) {
        if (typeof crypto !== 'undefined' && crypto.randomUUID) {
          id = crypto.randomUUID();
        } else {
          id = 'device-' + Date.now().toString(36) + '-' + Math.random().toString(36).substring(2, 12);
        }
        localStorage.setItem(key, id);
      }
      return id;
    } catch (e) {
      return 'anon-session-' + Date.now().toString(36);
    }
  }

  function getDeviceTimezone() {
    try {
      if (typeof Intl !== 'undefined' && Intl.DateTimeFormat) {
        return Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Kolkata';
      }
    } catch (e) {}
    return 'Asia/Kolkata';
  }

  async function sendBackendActivity(eventKey, detailsText) {
    if (typeof fetch !== 'function') return null;
    if (typeof window !== 'undefined' && window.NocturneOfflineAuth && window.NocturneOfflineAuth.isOfflineMode()) {
      return null;
    }
    try {
      const res = await fetch('/api/activity', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          event: eventKey,
          timezone: getDeviceTimezone(),
          details: detailsText || ''
        })
      });
      if (!res.ok) return null;
      return await res.json().catch(() => null);
    } catch (err) {
      return null;
    }
  }

  return {
    getDeviceId: getAnonymousDeviceId,
    getTimezone: getDeviceTimezone,
    isConfigured: function () { return false; },
    track: function () { return Promise.resolve(null); },

    trackLandingEntry: function () {
      return Promise.resolve(null);
    },
    trackStepInside: function () {
      return Promise.resolve(null);
    },
    trackMoodSelected: function (moodName) {
      return sendBackendActivity('mood_selected', moodName || '');
    },
    trackSongInteraction: function () {
      return Promise.resolve(null);
    },
    trackVoiceNoteInteraction: function () {
      return Promise.resolve(null);
    },
    trackSleepInteraction: function () {
      return sendBackendActivity('unable_to_sleep', 'Unable to Sleep');
    },
    trackHarfEDilOpen: function () {
      return sendBackendActivity('harf_e_dil', 'Harf-e-Dil');
    }
  };
});
