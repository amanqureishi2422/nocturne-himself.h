/**
 * NOCTURNE — Aks-e-Rooh Audio Controller
 *
 * Manages background soundtrack playback for Aks-e-Rooh experiences:
 * - Reads actual audio duration via `loadedmetadata` (never hardcoded).
 * - Coordinates with Nocturne's Auidox and SleepPlayer so tracks never overlap.
 * - Supports explicit user-initiated start, pause/resume without resetting animation,
 *   optional subtle Web Audio API amplitude envelope, and clean disposal.
 */

(function (root) {
  'use strict';

  function createAudioController(options) {
    var src = (options && options.src) || '';
    var onStateChange = (options && options.onStateChange) || function () { };
    var onError = (options && options.onError) || function () { };
    var onEnded = (options && options.onEnded) || function () { };

    var audio = new Audio();
    audio.preload = 'metadata';
    audio.loop = false;
    audio.crossOrigin = 'anonymous';
    audio.src = src;

    var audioCtx = null;
    var analyser = null;
    var freqData = null;
    var sourceNode = null;
    var disposed = false;
    var metadataPromise = null;

    function pauseOtherPlayers() {
      try {
        if (root.Auidox && typeof root.Auidox.pause === 'function') {
          root.Auidox.pause();
        }
      } catch (e) { }
      try {
        if (root.SleepPlayer && typeof root.SleepPlayer.pause === 'function') {
          root.SleepPlayer.pause();
        }
      } catch (e) { }
    }

    function initAnalyser() {
      if (analyser || disposed) return;
      var Ctx = root.AudioContext || root.webkitAudioContext;
      if (!Ctx) return;
      try {
        audioCtx = new Ctx();
        sourceNode = audioCtx.createMediaElementSource(audio);
        analyser = audioCtx.createAnalyser();
        analyser.fftSize = 64;
        analyser.smoothingTimeConstant = 0.86;
        sourceNode.connect(analyser);
        analyser.connect(audioCtx.destination);
        freqData = new Uint8Array(analyser.frequencyBinCount);
      } catch (e) {
        analyser = null;
        freqData = null;
      }
    }

    function handlePlay() {
      if (!disposed) onStateChange(true);
    }

    function handlePause() {
      if (!disposed) onStateChange(false);
    }

    function handleEnded() {
      if (!disposed) {
        onStateChange(false);
        onEnded();
      }
    }

    function handleError() {
      if (!disposed) {
        onStateChange(false);
        onError('Unable to load the soundtrack right now.');
      }
    }

    audio.addEventListener('play', handlePlay);
    audio.addEventListener('pause', handlePause);
    audio.addEventListener('ended', handleEnded);
    audio.addEventListener('error', handleError);

    function loadDuration(timeoutMs) {
      if (metadataPromise) return metadataPromise;
      metadataPromise = new Promise(function (resolve) {
        if (Number.isFinite(audio.duration) && audio.duration > 0) {
          resolve(audio.duration);
          return;
        }
        var settled = false;
        var timer = setTimeout(function () {
          if (settled) return;
          settled = true;
          cleanup();
          resolve(Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : 0);
        }, timeoutMs || 6000);

        function onMeta() {
          if (settled) return;
          settled = true;
          clearTimeout(timer);
          cleanup();
          resolve(Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : 0);
        }

        function onErr() {
          if (settled) return;
          settled = true;
          clearTimeout(timer);
          cleanup();
          resolve(0);
        }

        function cleanup() {
          audio.removeEventListener('loadedmetadata', onMeta);
          audio.removeEventListener('error', onErr);
        }

        audio.addEventListener('loadedmetadata', onMeta);
        audio.addEventListener('error', onErr);
        try {
          audio.load();
        } catch (e) { }
      });
      return metadataPromise;
    }

    function play() {
      if (disposed) return Promise.reject(new Error('Disposed'));
      pauseOtherPlayers();
      initAnalyser();
      if (audioCtx && audioCtx.state === 'suspended') {
        audioCtx.resume().catch(function () { });
      }
      var p = audio.play();
      if (p && typeof p.catch === 'function') {
        return p.catch(function (err) {
          if (!disposed) {
            onStateChange(false);
          }
          throw err;
        });
      }
      return Promise.resolve();
    }

    function pause() {
      if (disposed) return;
      if (!audio.paused) {
        audio.pause();
      }
    }

    function toggle() {
      if (disposed) return Promise.resolve();
      if (audio.paused) {
        return play();
      }
      pause();
      return Promise.resolve();
    }

    function isPlaying() {
      return !disposed && !audio.paused && !audio.ended;
    }

    function getLevel() {
      if (!analyser || !freqData || audio.paused) return 0;
      try {
        analyser.getByteFrequencyData(freqData);
        var sum = 0;
        var bins = Math.min(10, freqData.length);
        for (var i = 0; i < bins; i++) {
          sum += freqData[i];
        }
        return bins > 0 ? (sum / (bins * 255)) : 0;
      } catch (e) {
        return 0;
      }
    }

    function dispose() {
      if (disposed) return;
      disposed = true;
      audio.removeEventListener('play', handlePlay);
      audio.removeEventListener('pause', handlePause);
      audio.removeEventListener('ended', handleEnded);
      audio.removeEventListener('error', handleError);
      try {
        audio.pause();
        audio.removeAttribute('src');
        audio.load();
      } catch (e) { }
      if (sourceNode) {
        try { sourceNode.disconnect(); } catch (e) { }
      }
      if (analyser) {
        try { analyser.disconnect(); } catch (e) { }
      }
      if (audioCtx && typeof audioCtx.close === 'function') {
        audioCtx.close().catch(function () { });
      }
      audioCtx = null;
      analyser = null;
      sourceNode = null;
      freqData = null;
    }

    return {
      loadDuration: loadDuration,
      play: play,
      pause: pause,
      toggle: toggle,
      isPlaying: isPlaying,
      getLevel: getLevel,
      getDuration: function () {
        return Number.isFinite(audio.duration) ? audio.duration : 0;
      },
      getCurrentTime: function () {
        return Number.isFinite(audio.currentTime) ? audio.currentTime : 0;
      },
      dispose: dispose
    };
  }

  root.NocturneAksAudio = {
    create: createAudioController
  };
})(typeof window !== 'undefined' ? window : this);
