/* CVku: fungsi bersama (penyimpanan, tema, toast, unduhan PDF, foto). */
(function (root) {
  'use strict';
  var CVK = root.CVK = root.CVK || {};
  var meta = document.querySelector('meta[name="cvk-base"]');
  CVK.BASE = meta ? meta.content : './';
  CVK.SAWERIA = 'https://saweria.co/raditsalju';
  CVK.ALATKU = 'https://rahmat24434.github.io/alatku/';
  CVK.SIAPCPNS = 'https://rahmat24434.github.io/siapcpns/';

  CVK.store = {
    get: function (k, d) { try { var v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } },
    del: function (k) { try { localStorage.removeItem(k); } catch (e) { /* abaikan */ } }
  };
  CVK.esc = function (s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };
  CVK.debounce = function (fn, ms) { var t; return function () { var a = arguments, me = this; clearTimeout(t); t = setTimeout(function () { fn.apply(me, a); }, ms); }; };
  CVK.$ = function (s, r) { return (r || document).querySelector(s); };
  CVK.$$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  // ---------- toast ----------
  var toastEl, toastT;
  CVK.toast = function (msg, action) {
    if (!toastEl) { toastEl = document.createElement('div'); toastEl.className = 'toast'; toastEl.setAttribute('role', 'status'); toastEl.setAttribute('aria-live', 'polite'); document.body.appendChild(toastEl); }
    toastEl.innerHTML = '<span></span>';
    toastEl.firstChild.textContent = msg;
    if (action) {
      var b = document.createElement('button'); b.type = 'button'; b.textContent = action.label;
      b.addEventListener('click', function () { action.fn(); toastEl.classList.remove('show'); });
      toastEl.appendChild(b);
    }
    toastEl.classList.add('show');
    clearTimeout(toastT);
    toastT = setTimeout(function () { toastEl.classList.remove('show'); }, action ? 6500 : 3200);
  };

  CVK.copy = function (text) {
    function ok() { CVK.toast('Tersalin. Tempel di tempat tujuan.'); }
    if (navigator.clipboard && root.isSecureContext) return navigator.clipboard.writeText(text).then(ok, fallback);
    fallback();
    function fallback() {
      var ta = document.createElement('textarea'); ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); ok(); } catch (e) { CVK.toast('Tidak bisa menyalin otomatis. Pilih teksnya lalu salin manual.'); }
      document.body.removeChild(ta);
    }
  };
  CVK.download = function (blob, name) {
    var a = document.createElement('a'), url = URL.createObjectURL(blob);
    a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
  };
  CVK.namaFile = function (prefix, nama, ext) {
    var n = String(nama || '').normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/[^A-Za-z0-9 ]+/g, ' ').trim().replace(/\s+/g, '_');
    return prefix + (n ? '_' + n : '') + '.' + ext;
  };
  CVK.kb = function (n) { return n < 1024 * 1024 ? Math.max(1, Math.round(n / 1024)) + ' KB' : (n / 1048576).toFixed(1).replace('.', ',') + ' MB'; };

  // ---------- font & PDF ----------
  var fontCache = {};
  CVK.loadFont = function (id) {
    if (!fontCache[id]) fontCache[id] = fetch(CVK.BASE + 'assets/fonts/cv/' + id + '.ttf').then(function (r) {
      if (!r.ok) throw new Error('Font ' + id + ' gagal dimuat');
      return r.arrayBuffer();
    }).then(function (b) { return new Uint8Array(b); });
    return fontCache[id];
  };
  CVK.makePDF = function (res) {
    return root.CVE.toPDF(res, CVK.loadFont).then(function (u8) { return new Blob([u8], { type: 'application/pdf' }); });
  };
  CVK.renderSheets = function (box, res, label) {
    var html = '';
    for (var i = 0; i < res.pages.length; i++) html += '<div class="sheet">' + root.CVE.toSVG(res, i, (label || 'Pratinjau') + ', halaman ' + (i + 1) + ' dari ' + res.pages.length) + '</div>';
    box.innerHTML = html;
  };

  // ---------- gambar (foto 3x4 dan tanda tangan) ke JPEG ----------
  CVK.gambarDariFile = function (file, mode) {
    return new Promise(function (resolve, reject) {
      if (!file || !/^image\//.test(file.type)) { reject(new Error('Pilih file gambar (JPG atau PNG).')); return; }
      var url = URL.createObjectURL(file), img = new Image();
      img.onload = function () {
        var c = document.createElement('canvas'), x = c.getContext('2d'), w, h, sx = 0, sy = 0, sw = img.naturalWidth, sh = img.naturalHeight;
        if (mode === 'foto') {
          w = 450; h = 600;
          if (sw / sh > 0.75) { sw = sh * 0.75; sx = (img.naturalWidth - sw) / 2; } else { sh = sw / 0.75; sy = Math.max(0, (img.naturalHeight - sh) * 0.3); }
        } else {
          var sc = Math.min(1, 700 / sw, 280 / sh); w = Math.round(sw * sc); h = Math.round(sh * sc);
        }
        c.width = w; c.height = h;
        x.fillStyle = '#fff'; x.fillRect(0, 0, w, h);
        x.drawImage(img, sx, sy, sw, sh, 0, 0, w, h);
        URL.revokeObjectURL(url);
        resolve({ src: c.toDataURL('image/jpeg', mode === 'foto' ? 0.86 : 0.92), w: w, h: h });
      };
      img.onerror = function () { URL.revokeObjectURL(url); reject(new Error('Gambar tidak bisa dibaca. Coba file JPG atau PNG lain.')); };
      img.src = url;
    });
  };

  // ---------- tema & service worker ----------
  function applyTheme(t) { if (t) document.documentElement.setAttribute('data-theme', t); else document.documentElement.removeAttribute('data-theme'); }
  document.addEventListener('DOMContentLoaded', function () {
    var b = document.getElementById('btn-tema');
    if (b) b.addEventListener('click', function () {
      var cur = document.documentElement.getAttribute('data-theme') || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
      var nx = cur === 'dark' ? 'light' : 'dark';
      applyTheme(nx); CVK.store.set('cvku.theme', nx);
    });
    if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register(CVK.BASE + 'sw.js').catch(function () { /* abaikan */ });
  });
})(window);

// Statistik kunjungan anonim (GoatCounter, tanpa cookie, tanpa isian). Kodenya: /alatku/assets/stat.js
;(function () { try { if (location.hostname === 'rahmat24434.github.io' && !window.__rStatMuat) { window.__rStatMuat = 1; var s = document.createElement('script'); s.src = '/alatku/assets/stat.js?v=1'; s.async = true; (document.head || document.documentElement).appendChild(s); } } catch (e) { /* abaikan */ } })();
