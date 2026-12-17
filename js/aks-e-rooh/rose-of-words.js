/**
 * NOCTURNE — Aks-e-Rooh · Experience 01: Rose of Words
 *
 * Cinematic, music-synchronized 3D Rose formed from multilingual expressions of love.
 * - Full-song master timeline driven by audio.currentTime / audio.duration.
 * - Macro close-up camera choreography:
 *     Phase 1: Atmospheric opening & first bud petal
 *     Phase 2: Close-ups on "I love you", "Te amo", "Te quiero", "Seni seviyorum", & multilingual petals
 *     Phase 3: Outer petal layers & 3D water droplets
 *     Phase 4: Stem formation close-up
 *     Phase 5: Green leaf unfolding close-up
 *     Phase 6: Wide final reveal -> deep interactive 3D exploration (zoom down to 0.55)
 * - Soft floating midnight rose-gold bokeh/dust particles for depth.
 */

(function (root) {
  'use strict';

  var THREE_CDN_URL = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
  var SOUNDTRACK_SRC = 'Sounds/Massive Attack.mp3';
  var FONT_STACK = '"Noto Sans", "Noto Nastaliq Urdu", "Noto Sans Arabic", "Noto Sans Devanagari", "Noto Sans Bengali", "Noto Sans Tamil", "Noto Sans Telugu", "Noto Sans Gurmukhi", "Noto Sans JP", "Noto Sans KR", "Noto Sans SC", system-ui, sans-serif';

  var WORDS = [
    'I love you', 'Te amo', 'Je t’aime', 'Ich liebe dich', 'Ti amo', 'Eu te amo',
    'Ik hou van je', 'Jag älskar dig', 'Jeg elsker deg', 'Rakastan sinua', 'Kocham cię',
    'Miluji tě', 'Szeretlek', 'Te iubesc', 'Σ’ αγαπώ', 'Я тебя люблю', 'Я тебе кохаю',
    'Обичам те', 'Volim te', 'Mīlu tevi', 'Aš tave myliu', 'Ma armastan sind',
    'Seni seviyorum', 'Mahal kita', 'Aku cinta kamu', 'Tôi yêu bạn', 'ฉันรักคุณ',
    '我爱你', '我愛你', '愛してる', '사랑해', 'मैं तुमसे प्यार करता हूँ',
    'আমি তোমাকে ভালোবাসি', 'நான் உன்னை காதலிக்கிறேன்', 'నేను నిన్ను ప్రేమిస్తున్నాను',
    'ਮੈਂ ਤੈਨੂੰ ਪਿਆਰ ਕਰਦਾ ਹਾਂ', 'میں تم سے پیار کرتا ہوں', 'أحبك', 'دوستت دارم',
    'אני אוהב אותך', 'Ninakupenda', 'Ek is lief vir jou', 'Ua alofa', 'Aloha wau iā ʻoe',
    'T’estimo', 'Mi amas vin', 'Ég elska þig', 'Is breá liom thú', 'Rwy’n dy garu di',
    'Maite zaitut', 'Të dua', 'Ես սիրում եմ քեզ', 'მიყვარხარ', 'Te quiero',
    'Es mīlu tevi', 'Saya cinta awak', 'Ngiyakuthanda', 'Nakupenda sana'
  ];

  var _threeLoaderPromise = null;

  function loadThreeLibrary() {
    if (root.THREE && root.THREE.WebGLRenderer) {
      return Promise.resolve(root.THREE);
    }
    if (_threeLoaderPromise) return _threeLoaderPromise;

    _threeLoaderPromise = new Promise(function (resolve, reject) {
      var script = document.createElement('script');
      script.src = THREE_CDN_URL;
      script.async = true;
      script.crossOrigin = 'anonymous';
      script.onload = function () {
        if (root.THREE && root.THREE.WebGLRenderer) {
          resolve(root.THREE);
        } else {
          _threeLoaderPromise = null;
          reject(new Error('3D engine failed to initialize.'));
        }
      };
      script.onerror = function () {
        _threeLoaderPromise = null;
        reject(new Error('Unable to load the 3D engine while offline. Please connect to the internet once to open this experience.'));
      };
      document.head.appendChild(script);
    });

    return _threeLoaderPromise;
  }

  function createRng(seed) {
    var s = seed | 0;
    return function () {
      s |= 0;
      s = (s + 0x6D2B79F5) | 0;
      var t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function lerp(a, b, t) { return a + (b - a) * t; }
  function clamp(x, a, b) {
    if (a === undefined) a = 0;
    if (b === undefined) b = 1;
    return Math.min(b, Math.max(a, x));
  }
  function smoothstep(edge0, edge1, x) {
    var t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
    return t * t * (3 - 2 * t);
  }
  function easeOutCubic(x) { return 1 - Math.pow(1 - clamp(x, 0, 1), 3); }
  function easeInOutCubic(x) {
    var t = clamp(x, 0, 1);
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  function waitForFonts() {
    if (!document.fonts || !document.fonts.ready) {
      return Promise.resolve();
    }
    return Promise.race([
      document.fonts.ready.catch(function () { }),
      new Promise(function (resolve) { setTimeout(resolve, 900); })
    ]);
  }

  function buildFanAtlas(THREE, seed, size, maxAnisotropy, heroWord) {
    var S = size;
    var c = document.createElement('canvas');
    c.width = S;
    c.height = S;
    var x = c.getContext('2d');
    var r = createRng(seed);
    var scale = S / 2048;
    x.textBaseline = 'middle';

    var ax = S / 2;
    var ay = S * 1.35;
    for (var l = 0; l < 3; l++) {
      var i = 0;
      for (var a = -0.95 + l * 0.01; a < 0.95; a += 0.03, i++) {
        var vein = l === 0 && i % 8 === 0;
        var d = (ay - S) / Math.cos(a) + l * S * 0.2 + r() * S * 0.03;
        var pxSize = Math.round((vein ? 21 : 17) * scale);
        x.font = 'bold ' + pxSize + 'px ' + FONT_STACK;
        for (; ;) {
          var w = WORDS[(r() * WORDS.length) | 0];
          var m = x.measureText(w).width;
          var px = ax + Math.sin(a) * d;
          var py = ay - Math.cos(a) * d;
          if (py < -40 * scale || px < -60 * scale || px > S + 60 * scale) break;
          x.save();
          x.translate(px, py);
          x.rotate(a - Math.PI / 2);
          var v = (152 + r() * 103) | 0;
          x.fillStyle = 'rgb(' + v + ',' + (vein ? 255 : 0) + ',0)';
          x.fillText(w, 0, 0);
          x.restore();
          d += m + 12 * scale;
        }
      }
    }

    // Hero petal focal expression: crisp, readable, integrated along upper-center curvature
    if (heroWord) {
      var hx = S * 0.5;
      var hy = S * 0.36; // Maps to v ≈ 0.64 (flipY = true)
      x.save();
      x.textAlign = 'center';
      x.textBaseline = 'middle';
      var heroFontPx = Math.round((heroWord.length > 16 ? 40 : 50) * scale);
      x.font = 'bold ' + heroFontPx + 'px ' + FONT_STACK;
      var tw = x.measureText(heroWord).width;
      // Gently clear an organic halo behind the focal expression so it reads cleanly
      x.globalCompositeOperation = 'destination-out';
      var grad = x.createRadialGradient(hx, hy, tw * 0.15, hx, hy, Math.max(tw * 0.62, 120 * scale));
      grad.addColorStop(0, 'rgba(0,0,0,0.88)');
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      x.fillStyle = grad;
      x.beginPath();
      x.ellipse(hx, hy, tw * 0.62, 54 * scale, 0, 0, Math.PI * 2);
      x.fill();
      x.restore();

      x.save();
      x.textAlign = 'center';
      x.textBaseline = 'middle';
      x.font = 'bold ' + heroFontPx + 'px ' + FONT_STACK;
      x.fillStyle = 'rgb(255,220,0)';
      x.fillText(heroWord, hx, hy);
      x.restore();
    }

    var t = new THREE.CanvasTexture(c);
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = Math.min(8, maxAnisotropy || 4);
    t.needsUpdate = true;
    return t;
  }

  function buildRowAtlas(THREE, seed, size, maxAnisotropy) {
    var S = size;
    var c = document.createElement('canvas');
    c.width = S;
    c.height = S;
    var x = c.getContext('2d');
    var r = createRng(seed);
    var scale = S / 1024;
    x.textBaseline = 'middle';
    x.font = 'bold ' + Math.round(15 * scale) + 'px ' + FONT_STACK;

    var stepY = Math.max(12, Math.round(18 * scale));
    for (var y = Math.round(8 * scale); y < S; y += stepY) {
      var p = -r() * 80 * scale;
      while (p < S) {
        var w = WORDS[(r() * WORDS.length) | 0];
        x.fillStyle = 'rgb(' + ((152 + r() * 103) | 0) + ',0,0)';
        x.fillText(w, p, y);
        p += x.measureText(w).width + 10 * scale;
      }
    }

    var t = new THREE.CanvasTexture(c);
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = Math.min(8, maxAnisotropy || 4);
    t.needsUpdate = true;
    return t;
  }

  function buildBokehTexture(THREE) {
    var c = document.createElement('canvas');
    c.width = 64;
    c.height = 64;
    var x = c.getContext('2d');
    var g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'rgba(255, 224, 232, 0.9)');
    g.addColorStop(0.35, 'rgba(224, 150, 172, 0.35)');
    g.addColorStop(1, 'rgba(224, 150, 172, 0)');
    x.fillStyle = g;
    x.fillRect(0, 0, 64, 64);
    var t = new THREE.CanvasTexture(c);
    t.needsUpdate = true;
    return t;
  }

  var VERTEX_SHADER = [
    'varying vec2 vUv;',
    'varying vec3 vN, vP;',
    'void main() {',
    '  vUv = uv;',
    '  vN = normalize(mat3(modelMatrix) * normal);',
    '  vec4 w = modelMatrix * vec4(position, 1.0);',
    '  vP = w.xyz;',
    '  gl_Position = projectionMatrix * viewMatrix * w;',
    '}'
  ].join('\n');

  var PETAL_FRAGMENT_SHADER = [
    'uniform sampler2D map;',
    'uniform float uRev, uAO, uAx, uPulse;',
    'uniform vec3 uDeep, uMid, uBlush, uPale, uL;',
    'uniform vec2 uRep;',
    'varying vec2 vUv;',
    'varying vec3 vN, vP;',
    'void main() {',
    '  float rv = uAx < 0.5 ? vUv.y : vUv.x;',
    '  if (rv > uRev) discard;',
    '  vec4 t = texture2D(map, vUv * uRep);',
    '  float a = smoothstep(0.20, 0.48, t.r) * smoothstep(uRev, uRev - 0.055, rv);',
    '  if (a < 0.02) discard;',
    '  vec3 N = normalize(vN), V = normalize(cameraPosition - vP);',
    '  if (dot(N, V) < 0.0) N = -N;',
    '  float e = abs(vUv.x - 0.5) * 2.0;',
    '  float g = uAx < 0.5 ? vUv.y : 0.5;',
    '  float tp = smoothstep(0.72, 1.0, vUv.y);',
    '  vec3 c = mix(uDeep, uMid, smoothstep(0.0, 0.45, g));',
    '  c = mix(c, uBlush, smoothstep(0.45, 0.95, g) * 0.84);',
    '  if (uAx < 0.5) c = mix(c, uPale, max(smoothstep(0.70, 1.0, e) * 0.52, tp * 0.36));',
    '  c *= 0.56 + 0.72 * t.r;',
    '  c += t.g * 0.085;',
    '  float d = max(dot(N, uL), 0.0);',
    '  float bk = pow(max(dot(-N, uL), 0.0), 1.5);',
    '  float sp = pow(max(dot(N, normalize(uL + V)), 0.0), 48.0) * 0.18;',
    '  float fr = pow(1.0 - max(dot(N, V), 0.0), 3.0);',
    '  float ao = mix(uAO, 1.0, smoothstep(0.0, 0.6, g));',
    '  vec3 glow = vec3(0.30, 0.09, 0.14) * (1.0 + uPulse * 0.25);',
    '  vec3 col = c * (0.25 + 0.96 * d) * ao + bk * glow + (sp + fr * 0.12) * uPale * 0.72 + uPale * 0.11 * smoothstep(0.8, 1.0, e) * (0.3 + d) * step(uAx, 0.5);',
    '  gl_FragColor = vec4(col, a);',
    '}'
  ].join('\n');

  var DROP_FRAGMENT_SHADER = [
    'uniform vec3 uL;',
    'varying vec3 vN, vP;',
    'void main() {',
    '  vec3 N = normalize(vN), V = normalize(cameraPosition - vP);',
    '  float fr = pow(1.0 - max(dot(N, V), 0.0), 3.0);',
    '  float sp = pow(max(dot(N, normalize(uL + V)), 0.0), 140.0);',
    '  float s2 = 0.42 * pow(max(dot(N, normalize(vec3(0.6, 0.3, 0.7) + V)), 0.0), 220.0);',
    '  float ca = pow(max(dot(N, -uL), 0.0), 2.5);',
    '  vec3 c = vec3(0.92, 0.48, 0.60) * ca * 0.55 + vec3(0.04, 0.025, 0.035) + fr * vec3(0.75, 0.54, 0.64) * 0.52 + vec3(1.0) * (sp + s2);',
    '  gl_FragColor = vec4(c, clamp(0.14 + fr * 0.5 + ca * 0.35 + sp + s2, 0.0, 1.0));',
    '}'
  ].join('\n');

  function petalSurface(THREE, p, u, v) {
    var e = Math.abs(u);
    var w, z;
    var y = v * p.L;
    if (p.leaf) {
      w = p.W * Math.pow(Math.sin(Math.PI * Math.pow(v, 0.8)), 0.7) * (1 + 0.05 * Math.sin(v * 60 + p.ph));
      z = 0.35 * e * w - p.bend * p.L * v * v + 0.02 * Math.sin(v * 14 + p.ph) * e;
    } else {
      w = p.W * (0.22 + 0.78 * Math.pow(v, 0.55)) *
        Math.pow(Math.sin(Math.PI * Math.min(v * 0.985 + 0.01, 1)), 0.45) *
        (1 + 0.05 * Math.sin(v * 11 + p.ph * 3 + u * 2));
      z = p.cup * u * u * p.W * 0.8 * (0.3 + v) -
        p.bend * p.L * v * v -
        p.curl * Math.pow(v, 5) * (0.4 + u * u) * p.L * 0.5 +
        0.03 * p.L * Math.sin(u * 5.5 + p.ph) * v * v * e +
        0.012 * Math.sin(v * 9 + p.ph * 2) * e;
      y -= p.L * 0.1 * Math.pow(v, 3) * u * u;
    }
    return new THREE.Vector3(u * w, y, z);
  }

  function buildPetalGeometry(THREE, p, nu, nv) {
    var P = [];
    var U = [];
    var I = [];
    for (var j = 0; j <= nv; j++) {
      for (var i = 0; i <= nu; i++) {
        var u = (i / nu) * 2 - 1;
        var v = j / nv;
        var q = petalSurface(THREE, p, u, v);
        P.push(q.x, q.y, q.z);
        U.push(i / nu, v);
      }
    }
    for (var j2 = 0; j2 < nv; j2++) {
      for (var i2 = 0; i2 < nu; i2++) {
        var a = j2 * (nu + 1) + i2;
        var b = a + 1;
        var c = b + nu + 1;
        var d = a + nu + 1;
        I.push(a, b, c, a, c, d);
      }
    }
    var g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
    g.setIndex(I);
    g.computeVertexNormals();
    return g;
  }

  function mountRoseOfWords(host, ctx) {
    var disposed = false;
    var rafId = 0;
    var renderer = null;
    var scene = null;
    var camera = null;
    var audioCtrl = null;

    var geometries = [];
    var materials = [];
    var textures = [];
    var cleanups = [];

    var started = false;
    var audioErrored = false;
    var audioEnded = false;
    var fallbackElapsed = 0;
    var totalDuration = 31;
    var quoteShown = false;
    var lastFrameTime = performance.now();
    var isHidden = false;
    var userInteracted = false;

    // Spherical orbit state around camTarget
    var camTarget = null;
    var desiredTarget = null;
    var orbitTheta = 0.0;       // azimuth around Y
    var orbitPhi = 1.16;        // polar angle from +Y
    var orbitRadius = 5.4;
    var targetTheta = 0.0;
    var targetPhi = 1.16;
    var targetRadius = 5.4;
    var aspectScale = 1.0;

    function addListener(el, type, fn, opts) {
      el.addEventListener(type, fn, opts);
      cleanups.push(function () {
        el.removeEventListener(type, fn, opts);
      });
    }

    ctx.setOverlay({
      visible: true,
      kicker: 'Aks-e-Rooh · عکسِ روح',
      heading: 'Rose of Words',
      copy: 'A living rose sculpted word by word, blooming in sync with the music.',
      buttonText: 'Preparing…',
      buttonDisabled: true,
      note: ''
    });
    ctx.setQuoteVisible(false);

    if (root.NocturneAksAudio) {
      audioCtrl = root.NocturneAksAudio.create({
        src: SOUNDTRACK_SRC,
        onStateChange: function (playing) {
          ctx.setPlayState(playing);
        },
        onError: function (msg) {
          audioErrored = true;
          ctx.setOverlayNote(msg + ' Continuing visual choreography.');
        },
        onEnded: function () {
          audioEnded = true;
          ctx.setPlayState(false);
        }
      });
    }

    Promise.all([
      loadThreeLibrary(),
      waitForFonts(),
      audioCtrl ? audioCtrl.loadDuration(5000) : Promise.resolve(0)
    ]).then(function (results) {
      if (disposed) return;

      var THREE = results[0];
      var audioDuration = results[2] || 0;
      if (audioDuration > 0) {
        totalDuration = audioDuration;
      }

      var isMobile = root.innerWidth < 768 || /Android|iPhone|iPad/i.test(navigator.userAgent || '');
      var fanSize = isMobile ? 1536 : 2048;
      var rowSize = isMobile ? 768 : 1024;
      var nu = isMobile ? 28 : 36;
      var nv = isMobile ? 32 : 42;

      try {
        renderer = new THREE.WebGLRenderer({
          antialias: true,
          alpha: true,
          powerPreference: 'high-performance'
        });
      } catch (err) {
        ctx.setOverlay({
          visible: true,
          kicker: 'WebGL Unavailable',
          heading: 'Rose of Words',
          copy: 'Your browser or device could not initialize 3D WebGL rendering for this experience.',
          buttonText: 'Close',
          buttonDisabled: false,
          onButtonClick: ctx.closeExperience
        });
        return;
      }

      renderer.setPixelRatio(Math.min(root.devicePixelRatio || 1, 2));
      renderer.setClearColor(0x000000, 0);
      host.appendChild(renderer.domElement);

      var maxAniso = renderer.capabilities.getMaxAnisotropy ? renderer.capabilities.getMaxAnisotropy() : 4;
      var lightDir = new THREE.Vector3(-0.55, 0.78, 0.62).normalize();

      scene = new THREE.Scene();
      camera = new THREE.PerspectiveCamera(32, 1, 0.04, 50);
      camTarget = new THREE.Vector3(0, 0.25, 0);
      desiredTarget = new THREE.Vector3(0, 0.25, 0);

      var flower = new THREE.Group();
      scene.add(flower);

      // Subtle midnight bokeh / dust particles for atmospheric depth
      var dustCount = isMobile ? 42 : 64;
      var dustPositions = new Float32Array(dustCount * 3);
      var dustRng = createRng(77);
      for (var di = 0; di < dustCount; di++) {
        dustPositions[di * 3] = (dustRng() - 0.5) * 9.0;
        dustPositions[di * 3 + 1] = (dustRng() - 0.5) * 7.5 - 0.5;
        dustPositions[di * 3 + 2] = (dustRng() - 0.5) * 7.0 - 1.0;
      }
      var dustGeo = new THREE.BufferGeometry();
      dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3));
      geometries.push(dustGeo);
      var bokehTex = buildBokehTexture(THREE);
      textures.push(bokehTex);
      var dustMat = new THREE.PointsMaterial({
        map: bokehTex,
        size: isMobile ? 0.14 : 0.12,
        transparent: true,
        opacity: 0.28,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      });
      materials.push(dustMat);
      var dustPoints = new THREE.Points(dustGeo, dustMat);
      scene.add(dustPoints);

      // Standard + Hero Word Atlases
      var fanTextures = [
        buildFanAtlas(THREE, 11, fanSize, maxAniso),
        buildFanAtlas(THREE, 23, fanSize, maxAniso),
        buildFanAtlas(THREE, 37, fanSize, maxAniso)
      ];
      var heroPetalConfig = {
        4: { word: 'I love you', seed: 101 },
        10: { word: 'Te amo', seed: 102 },
        16: { word: 'Te quiero', seed: 103 },
        22: { word: 'Seni seviyorum', seed: 104 },
        28: { word: 'أحبك · میں تم سے پیار کرتا ہوں', seed: 105 }
      };
      var heroTextures = {};
      Object.keys(heroPetalConfig).forEach(function (idxStr) {
        var hc = heroPetalConfig[idxStr];
        var ht = buildFanAtlas(THREE, hc.seed, fanSize, maxAniso, hc.word);
        heroTextures[idxStr] = ht;
        textures.push(ht);
      });

      var rowTexture = buildRowAtlas(THREE, 91, rowSize, maxAniso);
      textures.push(fanTextures[0], fanTextures[1], fanTextures[2], rowTexture);

      function makeMaterial(map, opts) {
        var mat = new THREE.ShaderMaterial({
          vertexShader: VERTEX_SHADER,
          fragmentShader: PETAL_FRAGMENT_SHADER,
          side: THREE.DoubleSide,
          transparent: true,
          alphaToCoverage: renderer.capabilities.isWebGL2 || false,
          uniforms: {
            map: { value: map },
            uRev: { value: 0 },
            uAO: { value: opts.ao },
            uAx: { value: opts.ax || 0 },
            uPulse: { value: 0 },
            uDeep: { value: new THREE.Color(opts.deep) },
            uMid: { value: new THREE.Color(opts.mid) },
            uBlush: { value: new THREE.Color(opts.blush) },
            uPale: { value: new THREE.Color(opts.pale) },
            uL: { value: lightDir },
            uRep: { value: opts.rep || new THREE.Vector2(1, 1) }
          }
        });
        materials.push(mat);
        return mat;
      }

      var dropMaterial = new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: { uL: { value: lightDir } },
        vertexShader: VERTEX_SHADER,
        fragmentShader: DROP_FRAGMENT_SHADER
      });
      materials.push(dropMaterial);

      var R = createRng(42);
      var hsl = function (h, s, l) { return new THREE.Color().setHSL(h, s, l); };
      var parts = [];
      var drops = [];
      var petals = [];
      var leaves = [];

      function placePart(p, base, az, tilt, m) {
        var azGroup = new THREE.Group();
        var pvGroup = new THREE.Group();
        var g = buildPetalGeometry(THREE, p, nu, nv);
        geometries.push(g);
        var mesh = new THREE.Mesh(g, m);
        azGroup.rotation.y = az;
        pvGroup.position.copy(base);
        mesh.rotation.y = -Math.PI / 2;
        pvGroup.add(mesh);
        azGroup.add(pvGroup);
        flower.add(azGroup);

        var obj = { p: p, pv: pvGroup, mesh: mesh, m: m, tilt: tilt, start: 0, dur: 0.16, az: azGroup };
        parts.push(obj);
        pvGroup.rotation.z = -tilt;
        return obj;
      }

      // 42 organically layered rose petals
      // Timeline spread: inner petals start at 0.01, outer petals finish by 0.56
      var N = 42;
      for (var i = 0; i < N; i++) {
        var t = i / (N - 1);
        var k = Math.pow(t, 0.9);
        var isHero = Boolean(heroTextures[String(i)]);
        var p = {
          t: t,
          W: lerp(0.28, 0.79, k) * (1 + (R() - 0.5) * 0.12),
          L: lerp(0.48, 1.08, k) * (1 + (R() - 0.5) * 0.10),
          cup: lerp(1.12, 0.54, t),
          bend: lerp(-0.55, 0.56, Math.pow(t, 1.2)) + (R() - 0.5) * 0.14,
          curl: lerp(0.05, 0.56, t),
          ph: R() * 6.28
        };
        var m = makeMaterial(isHero ? heroTextures[String(i)] : fanTextures[i % 3], {
          ao: lerp(0.28, 0.80, t),
          deep: hsl(0.95 + (R() - 0.5) * 0.025, 0.56 + R() * 0.14, 0.34 + R() * 0.06),
          mid: hsl(0.95 + (R() - 0.5) * 0.025, 0.52 + R() * 0.14, 0.61 + R() * 0.05),
          blush: hsl(0.96, 0.56 + R() * 0.18, 0.78 + R() * 0.06),
          pale: hsl(0.96, 0.72, 0.93),
          rep: new THREE.Vector2(isHero ? 1 : (R() < 0.5 ? -1 : 1), 1)
        });
        var o = placePart(
          p,
          new THREE.Vector3(0.02 + 0.42 * Math.pow(t, 0.9), -0.05 * t, 0),
          i * 2.39996,
          lerp(0.14, 1.66, Math.pow(t, 1.15)) + (R() - 0.5) * 0.12,
          m
        );
        o.start = 0.01 + t * 0.42;
        o.dur = 0.14;
        petals.push(o);
      }

      // Stem, calyx sepals, and leaves
      var green = { ao: 0.7, deep: 0x0e3a1d, mid: 0x2c6a33, blush: 0x6aa04c, pale: 0xa6c97c };
      var stemCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, -0.12, 0),
        new THREE.Vector3(0.03, -0.9, 0.02),
        new THREE.Vector3(-0.08, -1.8, 0.05),
        new THREE.Vector3(0.02, -2.7, -0.03),
        new THREE.Vector3(0.06, -3.6, 0)
      ]);
      var stemGeo = new THREE.TubeGeometry(stemCurve, isMobile ? 72 : 110, 0.04, 12);
      geometries.push(stemGeo);
      var stemMat = makeMaterial(rowTexture, {
        ao: 0.8,
        ax: 1,
        deep: green.deep,
        mid: green.mid,
        blush: green.blush,
        pale: green.pale,
        rep: new THREE.Vector2(10, 1)
      });
      var stemMesh = new THREE.Mesh(stemGeo, stemMat);
      flower.add(stemMesh);

      for (var sIdx = 0; sIdx < 5; sIdx++) {
        var sep = placePart(
          { leaf: 1, W: 0.11, L: 0.60, bend: 0.30, ph: R() * 6, t: 0.9 },
          new THREE.Vector3(0.03, -0.06, 0),
          sIdx * 1.2566 + 0.3,
          2.35,
          makeMaterial(fanTextures[0], green)
        );
        sep.start = 0.50;
        sep.dur = 0.14;
        sep.sepal = true;
      }

      [[0.20, 1.0, 1.15], [0.36, 4.0, 1.0], [0.50, 2.3, 1.1]].forEach(function (cfgLeaf, idx) {
        var b = stemCurve.getPoint(cfgLeaf[0]);
        var lf = placePart(
          { leaf: 1, W: 0.20 + idx * 0.02, L: 0.95, bend: 0.55, ph: R() * 6, t: 0.9 },
          new THREE.Vector3(b.x, b.y, b.z),
          cfgLeaf[1],
          cfgLeaf[2],
          makeMaterial(fanTextures[1], green)
        );
        lf.start = 0.63 + idx * 0.05;
        lf.dur = 0.14;
        lf.leafBase = b;
        lf.az.position.set(b.x, 0, b.z);
        lf.pv.position.set(0, b.y, 0);
        leaves.push(lf);
      });

      // 3D water droplets resting on petals + hanging from outer edges
      flower.updateMatrixWorld(true);
      parts.forEach(function (o) {
        if (!o.sepal && !o.leafBase) o.pv.rotation.z = -o.tilt;
      });
      flower.updateMatrixWorld(true);

      var visPetals = petals.filter(function (o) { return o.p.t > 0.3; });
      var dropGeo = new THREE.SphereGeometry(1, isMobile ? 14 : 20, isMobile ? 10 : 14);
      geometries.push(dropGeo);

      function addDrop(o, u, v, rVal, sz) {
        var q = petalSurface(THREE, o.p, u, v);
        var a = petalSurface(THREE, o.p, u + 0.01, v).sub(q);
        var b = petalSurface(THREE, o.p, u, v + 0.01).sub(q);
        var n = a.cross(b).normalize();
        var s = new THREE.Mesh(dropGeo, dropMaterial);
        s.scale.set(rVal * sz[0], rVal * sz[1], rVal * sz[2]);
        s.position.copy(q).addScaledVector(n, rVal * 0.45);
        s.visible = false;
        o.mesh.add(s);
        drops.push({ s: s, o: o, v: v });
      }

      var pickPetal = function () { return visPetals[(R() * visPetals.length) | 0]; };
      for (var d1 = 0; d1 < 30; d1++) {
        addDrop(pickPetal(), R() * 1.2 - 0.6, 0.25 + R() * 0.65, 0.012 + R() * 0.012, [1, 1, 0.6]);
      }
      for (var d2 = 0; d2 < 8; d2++) {
        addDrop(pickPetal(), (R() < 0.5 ? -1 : 1) * (0.45 + R() * 0.3), 0.35 + R() * 0.35, 0.028 + R() * 0.014, [1, 1.1, 0.55]);
      }
      for (var d3 = 0; d3 < 6; d3++) {
        addDrop(pickPetal(), (R() < 0.5 ? -1 : 1) * (0.8 + R() * 0.15), 0.5 + R() * 0.4, 0.02 + R() * 0.012, [1, 1, 0.5]);
      }
      visPetals.filter(function (o) { return o.p.t > 0.8; }).slice(0, 3).forEach(function (o) {
        var q = petalSurface(THREE, o.p, 0, 0.985);
        var w = o.mesh.localToWorld(q.clone());
        w.y -= 0.055;
        var s = new THREE.Mesh(dropGeo, dropMaterial);
        s.scale.set(0.026, 0.036, 0.026);
        s.position.copy(o.mesh.worldToLocal(w));
        s.visible = false;
        o.mesh.add(s);
        drops.push({ s: s, o: o, v: 0.985 });
      });

      // Helper: compute world focus target & ideal camera orbit angles for any petal/leaf surface point
      function getSurfaceShot(partObj, u, v, dist) {
        partObj.pv.updateMatrixWorld(true);
        var q = petalSurface(THREE, partObj.p, u, v);
        var qU = petalSurface(THREE, partObj.p, u + 0.02, v);
        var qV = petalSurface(THREE, partObj.p, u, v + 0.02);
        var wPos = partObj.mesh.localToWorld(q.clone());
        var wU = partObj.mesh.localToWorld(qU.clone()).sub(wPos);
        var wV = partObj.mesh.localToWorld(qV.clone()).sub(wPos);
        var wNorm = wU.cross(wV).normalize();
        // Keep camera on the outer/upper readable side of the petal
        if (wNorm.dot(wPos) < 0 && !partObj.leafBase) {
          wNorm.negate();
        }
        if (partObj.leafBase && wNorm.y < 0) {
          wNorm.negate();
        }
        var camVec = wNorm.clone().multiplyScalar(0.85).add(new THREE.Vector3(0, 0.35, 0)).normalize();
        var theta = Math.atan2(camVec.x, camVec.z);
        var phi = Math.acos(clamp(camVec.y, -0.8, 0.92));
        return {
          target: wPos,
          theta: theta,
          phi: clamp(phi, 0.38, 1.95),
          radius: dist
        };
      }

      function updateSize() {
        if (!renderer || !camera) return;
        var w = host.clientWidth || root.innerWidth;
        var h = host.clientHeight || root.innerHeight;
        renderer.setSize(w, h);
        camera.aspect = w / h;
        aspectScale = Math.max(0.55, Math.min(1, (w / h) * 1.12));
        camera.updateProjectionMatrix();
      }

      updateSize();
      addListener(root, 'resize', updateSize, { passive: true });
      addListener(root, 'orientationchange', updateSize, { passive: true });

      // Desktop drag + wheel + mobile 1-finger orbit + 2-finger deep pinch-to-zoom
      var activeDrag = null;
      var pinchStartDist = 0;
      var pinchStartRadius = 5.4;

      function getTouchDist(touches) {
        var dx = touches[0].clientX - touches[1].clientX;
        var dy = touches[0].clientY - touches[1].clientY;
        return Math.sqrt(dx * dx + dy * dy);
      }

      var canvasEl = renderer.domElement;

      addListener(canvasEl, 'pointerdown', function (e) {
        if (e.pointerType === 'touch') return;
        userInteracted = true;
        activeDrag = { x: e.clientX, y: e.clientY };
        try { canvasEl.setPointerCapture(e.pointerId); } catch (err) { }
      });

      addListener(canvasEl, 'pointermove', function (e) {
        if (e.pointerType === 'touch' || !activeDrag) return;
        targetTheta -= (e.clientX - activeDrag.x) * 0.0075;
        targetPhi = clamp(targetPhi - (e.clientY - activeDrag.y) * 0.006, 0.22, 2.35);
        activeDrag = { x: e.clientX, y: e.clientY };
      });

      addListener(canvasEl, 'pointerup', function () { activeDrag = null; });
      addListener(canvasEl, 'pointercancel', function () { activeDrag = null; });

      addListener(canvasEl, 'touchstart', function (e) {
        e.preventDefault();
        userInteracted = true;
        if (e.touches.length === 1) {
          pinchStartDist = 0;
          activeDrag = { x: e.touches[0].clientX, y: e.touches[0].clientY };
        } else if (e.touches.length >= 2) {
          activeDrag = null;
          pinchStartDist = getTouchDist(e.touches);
          pinchStartRadius = targetRadius;
        }
      }, { passive: false });

      addListener(canvasEl, 'touchmove', function (e) {
        e.preventDefault();
        if (e.touches.length === 1 && activeDrag) {
          targetTheta -= (e.touches[0].clientX - activeDrag.x) * 0.008;
          targetPhi = clamp(targetPhi - (e.touches[0].clientY - activeDrag.y) * 0.0065, 0.22, 2.35);
          activeDrag = { x: e.touches[0].clientX, y: e.touches[0].clientY };
        } else if (e.touches.length >= 2 && pinchStartDist > 0) {
          var dist = getTouchDist(e.touches);
          var ratio = pinchStartDist / Math.max(10, dist);
          targetRadius = clamp(pinchStartRadius * ratio, 0.55, 8.5);
        }
      }, { passive: false });

      addListener(canvasEl, 'touchend', function (e) {
        if (e.touches.length === 1) {
          pinchStartDist = 0;
          activeDrag = { x: e.touches[0].clientX, y: e.touches[0].clientY };
        } else if (e.touches.length === 0) {
          activeDrag = null;
          pinchStartDist = 0;
        }
      }, { passive: false });

      addListener(canvasEl, 'wheel', function (e) {
        e.preventDefault();
        userInteracted = true;
        var factor = e.deltaY < 0 ? 0.88 : 1.12;
        targetRadius = clamp(targetRadius * factor, 0.55, 8.5);
      }, { passive: false });

      addListener(document, 'visibilitychange', function () {
        isHidden = document.hidden;
        if (isHidden && audioCtrl && audioCtrl.isPlaying()) {
          audioCtrl.pause();
        }
        lastFrameTime = performance.now();
      });

      function computeChoreography(progress, now) {
        // Phase 1 (0.00 - 0.07): First inner petal close-up
        // Phase 2a (0.07 - 0.16): "I love you"
        // Phase 2b (0.16 - 0.25): "Te amo"
        // Phase 2c (0.25 - 0.34): "Te quiero"
        // Phase 2d (0.34 - 0.43): "Seni seviyorum"
        // Phase 3  (0.43 - 0.52): Multilingual & dew drop macro
        // Phase 4  (0.52 - 0.64): Stem close-up tracking top -> lower stem
        // Phase 5  (0.64 - 0.77): Green leaves close-up
        // Phase 6  (0.77 - 0.96): Final full-flower pullback & slow reveal
        var wideRadius = 5.35 / aspectScale;
        var wideTarget = new THREE.Vector3(0, -0.45, 0);

        if (progress < 0.07) {
          var s0 = getSurfaceShot(petals[2], 0, 0.55, 1.35);
          return { target: s0.target, theta: s0.theta + progress * 2.5, phi: s0.phi, radius: 1.35 };
        }
        if (progress < 0.16) {
          var s1 = getSurfaceShot(petals[4], 0, 0.64, 1.05);
          return { target: s1.target, theta: s1.theta + (progress - 0.07) * 1.4, phi: s1.phi, radius: 1.05 };
        }
        if (progress < 0.25) {
          var s2 = getSurfaceShot(petals[10], 0, 0.64, 1.08);
          return { target: s2.target, theta: s2.theta + (progress - 0.16) * 1.4, phi: s2.phi, radius: 1.08 };
        }
        if (progress < 0.34) {
          var s3 = getSurfaceShot(petals[16], 0, 0.64, 1.12);
          return { target: s3.target, theta: s3.theta + (progress - 0.25) * 1.4, phi: s3.phi, radius: 1.12 };
        }
        if (progress < 0.43) {
          var s4 = getSurfaceShot(petals[22], 0, 0.64, 1.16);
          return { target: s4.target, theta: s4.theta + (progress - 0.34) * 1.4, phi: s4.phi, radius: 1.16 };
        }
        if (progress < 0.52) {
          var p3 = (progress - 0.43) / 0.09;
          var s5 = getSurfaceShot(petals[28], 0, 0.64, lerp(1.22, 1.95, easeInOutCubic(p3)));
          return { target: s5.target, theta: s5.theta + p3 * 0.5, phi: lerp(s5.phi, 1.05, p3), radius: lerp(1.22, 1.95, easeInOutCubic(p3)) };
        }
        if (progress < 0.64) {
          var p4 = (progress - 0.52) / 0.12;
          var stemPos = stemCurve.getPoint(lerp(0.12, 0.72, easeInOutCubic(p4)));
          return { target: stemPos, theta: 0.8 + p4 * 1.1, phi: 1.38, radius: 1.65 };
        }
        if (progress < 0.77) {
          var p5 = (progress - 0.64) / 0.13;
          var leafObj = leaves[p5 < 0.52 ? 0 : 1];
          var sLeaf = getSurfaceShot(leafObj, 0, 0.55, 1.55);
          return { target: sLeaf.target, theta: sLeaf.theta + p5 * 0.6, phi: sLeaf.phi, radius: 1.55 };
        }
        var p6 = easeInOutCubic(clamp((progress - 0.77) / 0.19, 0, 1));
        var leafRef = leaves[1] ? getSurfaceShot(leaves[1], 0, 0.55, 1.55) : { target: wideTarget, theta: 0.4, phi: 1.15 };
        return {
          target: leafRef.target.clone().lerp(wideTarget, p6),
          theta: lerp(leafRef.theta + 0.6, 0.35 + Math.sin(now * 0.0002) * 0.18, p6),
          phi: lerp(1.22, 1.14, p6),
          radius: lerp(1.65, wideRadius, p6)
        };
      }

      function renderLoop(now) {
        if (disposed) return;
        rafId = root.requestAnimationFrame(renderLoop);

        var dt = Math.min(0.08, Math.max(0, (now - lastFrameTime) / 1000));
        lastFrameTime = now;
        if (isHidden) return;

        // Master timeline synced directly to audio playback position
        var timelineTime = 0;
        if (started) {
          if (audioEnded) {
            timelineTime = totalDuration;
          } else if (audioCtrl && !audioErrored) {
            timelineTime = audioCtrl.getCurrentTime();
          } else {
            fallbackElapsed += dt;
            timelineTime = fallbackElapsed;
          }
        }

        var progress = totalDuration > 0 ? clamp(timelineTime / totalDuration, 0, 1) : 1;
        var audioLevel = audioCtrl ? audioCtrl.getLevel() : 0;

        // Update petal, sepal, and leaf unfolding
        parts.forEach(function (o) {
          var e = clamp((progress - o.start) / o.dur, 0, 1);
          var k = easeOutCubic(e);
          o.m.uniforms.uRev.value = clamp(e * 1.18, 0, 1);
          o.m.uniforms.uPulse.value = audioLevel;
          if (!o.leafBase && !o.sepal) {
            o.pv.rotation.z = -o.tilt * (0.28 + 0.72 * k);
            o.pv.scale.setScalar(0.72 + 0.28 * k);
            o.pv.rotation.x = Math.sin(now * 0.0007 + o.p.ph) * (0.012 + audioLevel * 0.008) * k;
          } else {
            o.pv.rotation.z = -o.tilt * (0.35 + 0.65 * k);
            o.pv.scale.setScalar(0.6 + 0.4 * k);
          }
        });

        // Stem reveal during Phase 4 (0.50 -> 0.66)
        var stemProg = clamp((progress - 0.50) / 0.16, 0, 1);
        stemMat.uniforms.uRev.value = stemProg;
        stemMat.uniforms.uPulse.value = audioLevel;

        drops.forEach(function (d) {
          d.s.visible = d.o.m.uniforms.uRev.value > d.v + 0.06 && progress > d.o.start + 0.08;
        });

        // Subtle bokeh drift
        dustPoints.rotation.y = now * 0.00004;
        dustPoints.position.y = Math.sin(now * 0.0003) * 0.12;

        // Quote reveal near end of song
        if (progress >= 0.94 && !quoteShown) {
          quoteShown = true;
          ctx.setQuoteVisible(true, 'Love has no language, yet every language knows how to express it.');
        }

        // Camera choreography until song completes (unless user takes manual control after wide reveal)
        if (started && progress < 0.99 && !(userInteracted && progress > 0.85)) {
          var shot = computeChoreography(progress, now);
          desiredTarget.copy(shot.target);
          targetTheta = shot.theta;
          targetPhi = shot.phi;
          targetRadius = shot.radius;
        } else if (!started) {
          desiredTarget.set(0, 0.25, 0);
          targetRadius = 1.6;
        } else if (progress >= 0.99 && !userInteracted) {
          desiredTarget.set(0, -0.45, 0);
          targetTheta += dt * 0.12;
        }

        var camLerp = started ? 0.055 : 0.08;
        camTarget.lerp(desiredTarget, camLerp);
        orbitTheta += (targetTheta - orbitTheta) * (userInteracted ? 0.14 : camLerp);
        orbitPhi += (targetPhi - orbitPhi) * (userInteracted ? 0.14 : camLerp);
        orbitRadius += (targetRadius - orbitRadius) * (userInteracted ? 0.16 : camLerp);

        var sinPhi = Math.sin(orbitPhi);
        camera.position.set(
          camTarget.x + orbitRadius * sinPhi * Math.sin(orbitTheta),
          camTarget.y + orbitRadius * Math.cos(orbitPhi),
          camTarget.z + orbitRadius * sinPhi * Math.cos(orbitTheta)
        );
        camera.lookAt(camTarget);

        renderer.render(scene, camera);
      }

      rafId = root.requestAnimationFrame(renderLoop);

      ctx.setOverlay({
        visible: true,
        kicker: 'Aks-e-Rooh · عکسِ روح',
        heading: 'Rose of Words',
        copy: 'Watch each word and petal come to life with the music.',
        buttonText: 'Tap to Begin',
        buttonDisabled: false,
        onButtonClick: function () {
          if (started || disposed) return;
          started = true;
          userInteracted = false;
          lastFrameTime = performance.now();
          ctx.setOverlay({ visible: false });
          if (audioCtrl) {
            audioCtrl.play().catch(function () {
              audioErrored = true;
            });
          }
        }
      });
    }).catch(function (err) {
      if (disposed) return;
      ctx.setOverlay({
        visible: true,
        kicker: 'Connection Needed',
        heading: 'Rose of Words',
        copy: (err && err.message) || 'Unable to initialize this experience right now.',
        buttonText: 'Return to Gallery',
        buttonDisabled: false,
        onButtonClick: ctx.closeExperience
      });
    });

    return {
      toggleAudio: function () {
        if (!started || !audioCtrl) return;
        audioCtrl.toggle().catch(function () { });
      },
      resetView: function () {
        userInteracted = true;
        desiredTarget.set(0, -0.45, 0);
        targetTheta = 0.0;
        targetPhi = 1.14;
        targetRadius = 5.35 / aspectScale;
      },
      unmount: function () {
        if (disposed) return;
        disposed = true;
        if (rafId) root.cancelAnimationFrame(rafId);
        cleanups.forEach(function (fn) {
          try { fn(); } catch (e) { }
        });
        cleanups = [];
        if (audioCtrl) {
          audioCtrl.dispose();
          audioCtrl = null;
        }
        geometries.forEach(function (g) {
          try { g.dispose(); } catch (e) { }
        });
        materials.forEach(function (m) {
          try { m.dispose(); } catch (e) { }
        });
        textures.forEach(function (t) {
          try { t.dispose(); } catch (e) { }
        });
        if (renderer) {
          try {
            renderer.dispose();
            if (renderer.domElement && renderer.domElement.parentNode) {
              renderer.domElement.parentNode.removeChild(renderer.domElement);
            }
          } catch (e) { }
          renderer = null;
        }
        scene = null;
        camera = null;
      }
    };
  }

  if (root.NocturneAksRegistry) {
    root.NocturneAksRegistry.register({
      id: 'rose-of-words',
      kicker: '3D Typography · Interactive',
      title: 'Rose of Words',
      description: 'A procedural pink rose woven from expressions of love in sixty languages, blooming to music.',
      cta: 'Enter experience',
      mount: mountRoseOfWords
    });
  }
})(typeof window !== 'undefined' ? window : this);
