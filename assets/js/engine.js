/* CVku engine: tata letak CV dan surat lamaran, pratinjau SVG, dan penulis PDF.
 * Satu tata letak dipakai untuk pratinjau dan PDF, jadi hasil unduhan sama persis dengan pratinjau.
 * Semua ukuran dalam poin PDF (1/72 inci). Kertas A4: 595,28 x 841,89 pt. Sumbu y dihitung dari atas. */
(function (root) {
  'use strict';
  var M = root.CV_METRICS;
  var F = M.fonts;
  var IDX = {};
  for (var ci = 0; ci < M.chars.length; ci++) IDX[M.chars[ci]] = ci;
  var PW = 595.28, PH = 841.89;

  // ---------- teks ----------
  var REPL = {
    '\t': ' ', '\u2192': '->', '\u2190': '<-', '\u21D2': '=>', '\u2265': '>=', '\u2264': '<=', '\u2713': 'v', '\u2714': 'v',
    '\u2715': 'x', '\u2717': 'x', '\u2010': '-', '\u2011': '-', '\u2012': '-', '\u2015': '-', '\u2032': "'", '\u2033': '"',
    '\u2024': '.', '\u2027': '-', '\u25CF': '\u2022', '\u25AA': '\u2022', '\u25E6': '\u2022', '\u2219': '\u2022'
  };
  function clean(s) {
    s = String(s == null ? '' : s);
    if (s.normalize) s = s.normalize('NFC');
    var out = '';
    for (var ch of s) {
      if (ch === '\u00AD' || ch === '\u200B' || ch === '\u200C' || ch === '\u200D' || ch === '\uFEFF') continue;
      if (ch === '\u00A0' || ch === '\u202F') ch = ' ';
      if (IDX[ch] !== undefined) { out += ch; continue; }
      if (REPL[ch] !== undefined) { out += REPL[ch]; continue; }
      if (ch.normalize) {
        var d = ch.normalize('NFKD').replace(/[\u0300-\u036f]/g, ''), ok = d.length > 0;
        for (var c of d) if (IDX[c] === undefined) { ok = false; break; }
        if (ok) out += d;
      }
    }
    return out;
  }
  function oneLine(s) { return clean(s).replace(/\s+/g, ' ').trim(); }
  function lines(s) {
    return String(s == null ? '' : s).split(/\r?\n/).map(function (l) { return oneLine(l.replace(/^\s*(?:[-*\u2022\u25CF\u25AA]|\d+[.)])\s+/, '')); })
      .filter(Boolean);
  }
  function tw(s, f, size) {
    var a = F[f].adv, w = 0;
    for (var i = 0; i < s.length; i++) { var k = IDX[s[i]]; w += k === undefined ? 0 : a[k]; }
    return w * size / F[f].upm;
  }

  // Bungkus beberapa "run" (teks + font) menjadi baris. Hasil: [{toks:[{t,f,w,sp}], w}]
  function wrap(runs, size, maxW) {
    var toks = [];
    runs.forEach(function (r) {
      var s = clean(r.t).replace(/\s+/g, ' ');
      if (!s) return;
      var parts = s.split(' ');
      parts.forEach(function (p, i) {
        var sp = i > 0 || /^ /.test(s) && i === 0;
        if (p === '') return;
        toks.push({ t: p, f: r.f, sp: sp && toks.length > 0 });
      });
    });
    var out = [], cur = [], cw = 0;
    function push() { if (cur.length) out.push({ toks: cur, w: cw }); cur = []; cw = 0; }
    toks.forEach(function (tk) {
      var w = tw(tk.t, tk.f, size), spw = tk.sp && cur.length ? tw(' ', tk.f, size) : 0;
      if (cur.length && cw + spw + w > maxW + 0.01) { push(); spw = 0; }
      while (w > maxW + 0.01) { // kata terlalu panjang (misalnya URL): potong per karakter
        var cut = 1;
        while (cut < tk.t.length && tw(tk.t.slice(0, cut + 1), tk.f, size) <= maxW) cut++;
        var piece = { t: tk.t.slice(0, cut), f: tk.f, sp: false, w: tw(tk.t.slice(0, cut), tk.f, size) };
        if (cur.length) push();
        cur = [piece]; cw = piece.w; push();
        tk = { t: tk.t.slice(cut), f: tk.f, sp: false }; w = tw(tk.t, tk.f, size); spw = 0;
      }
      tk.w = w;
      cur.push(tk); cw += spw + w;
    });
    push();
    return out;
  }

  // ---------- dokumen ----------
  function Doc(m) {
    this.m = m; this.pages = []; this.L = m[3]; this.R = PW - m[1]; this.CW = this.R - this.L;
    this.add();
  }
  Doc.prototype.add = function () { this.page = { items: [] }; this.pages.push(this.page); this.y = this.m[0]; };
  Doc.prototype.atTop = function () { return this.y <= this.m[0] + 0.5; };
  Doc.prototype.need = function (h) { if (!this.atTop() && this.y + h > PH - this.m[2]) { this.add(); return true; } return false; };
  Doc.prototype.text = function (x, base, t, f, s, c, u) {
    if (!t) return 0;
    var w = tw(t, f, s);
    this.page.items.push({ k: 't', x: x, y: base, t: t, f: f, s: s, c: c, w: w, u: u || null });
    return w;
  };
  Doc.prototype.line = function (x1, y1, x2, y2, lw, c) { this.page.items.push({ k: 'l', x1: x1, y1: y1, x2: x2, y2: y2, lw: lw, c: c }); };
  Doc.prototype.rect = function (x, y, w, h, c) { this.page.items.push({ k: 'r', x: x, y: y, w: w, h: h, c: c }); };
  Doc.prototype.img = function (x, y, w, h, im, line) { this.page.items.push({ k: 'i', x: x, y: y, w: w, h: h, im: im, bc: line || null }); };
  // Gambar satu baris hasil wrap. align: 'l' | 'r' | 'j' (rata kiri-kanan, untuk baris yang bukan terakhir)
  Doc.prototype.drawLine = function (x, base, ln, s, c, align, maxW, u) {
    var self = this;
    if (align === 'r') x = x + maxW - ln.w;
    if (align === 'j' && ln.toks.length > 1) {
      var gaps = 0, words = 0;
      ln.toks.forEach(function (tk, i) { if (i > 0 && tk.sp) gaps++; words += tk.w; });
      var extra = gaps ? (maxW - ln.w) / gaps : 0, cx = x;
      ln.toks.forEach(function (tk, i) {
        if (i > 0 && tk.sp) cx += tw(' ', tk.f, s) + extra;
        self.text(cx, base, tk.t, tk.f, s, c, u);
        cx += tk.w;
      });
      return;
    }
    var seg = null, cx2 = x;
    ln.toks.forEach(function (tk, i) {
      var sp = i > 0 && tk.sp ? ' ' : '';
      if (seg && seg.f === tk.f) { seg.t += sp + tk.t; return; }
      if (seg) { cx2 += self.text(cx2, base, seg.t, seg.f, s, c, u); }
      seg = { t: (seg ? sp : '') + tk.t, f: tk.f };
    });
    if (seg) self.text(cx2, base, seg.t, seg.f, s, c, u);
  };
  // Paragraf: kembalikan tinggi yang dipakai. Membuat halaman baru bila perlu (per baris).
  Doc.prototype.para = function (runs, o) {
    var s = o.s, lh = s * o.lead, x = o.x == null ? this.L : o.x, w = o.w == null ? this.CW : o.w;
    var ls = wrap(runs, s, w), self = this;
    ls.forEach(function (ln, i) {
      self.need(lh);
      var align = o.align === 'j' ? (i < ls.length - 1 ? 'j' : 'l') : (o.align || 'l');
      self.drawLine(x, self.y + baseOff(lh, s), ln, s, o.c, align, w, o.u);
      self.y += lh;
    });
    return ls.length;
  };
  function baseOff(lh, s) { return lh / 2 + s * 0.33; }

  // ---------- bahasa ----------
  var L = {
    id: {
      ringkasan: 'Ringkasan Profil', pengalaman: 'Pengalaman Kerja', pendidikan: 'Pendidikan', keahlian: 'Keahlian',
      sertifikasi: 'Sertifikasi dan Pelatihan', organisasi: 'Organisasi dan Kegiatan', sekarang: 'Sekarang', lahir: 'Lahir',
      hal: function (a, b) { return 'Halaman ' + a + ' dari ' + b; },
      bln: ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'],
      blnP: ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember']
    },
    en: {
      ringkasan: 'Profile', pengalaman: 'Work Experience', pendidikan: 'Education', keahlian: 'Skills',
      sertifikasi: 'Certifications and Training', organisasi: 'Organizations and Activities', sekarang: 'Present', lahir: 'Born',
      hal: function (a, b) { return 'Page ' + a + ' of ' + b; },
      bln: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
      blnP: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
    }
  };
  function ym(v, l) {
    var m = /^(\d{4})(?:-(\d{1,2}))?$/.exec(String(v || '').trim());
    if (!m) return oneLine(v);
    return m[2] ? l.bln[+m[2] - 1] + ' ' + m[1] : m[1];
  }
  function periode(a, b, kini, l) {
    var x = ym(a, l), y = kini ? l.sekarang : ym(b, l);
    if (x && y) return x === y ? x : x + ' \u2013 ' + y;
    return x || y || '';
  }
  function tanggal(iso, lang) {
    var l = L[lang] || L.id, m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || ''));
    if (!m) return oneLine(iso);
    return lang === 'en' ? l.blnP[+m[2] - 1] + ' ' + +m[3] + ', ' + m[1] : +m[3] + ' ' + l.blnP[+m[2] - 1] + ' ' + m[1];
  }
  function urlOf(s) {
    s = oneLine(s);
    if (!s) return null;
    if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s)) return 'mailto:' + s;
    if (/^https?:\/\//i.test(s)) return s;
    if (/^[\w-]+(\.[\w-]+)+(\/\S*)?$/.test(s)) return 'https://' + s;
    return null;
  }
  function showUrl(s) { return oneLine(s).replace(/^https?:\/\//i, '').replace(/^www\./i, '').replace(/\/$/, ''); }

  // ---------- template ----------
  var TPL = {
    ats: { font: { r: 'carlito-400', b: 'carlito-700', i: 'carlito-400i' }, m: [46, 54, 46, 54], name: 21, head: 11.5, contact: 9.6,
      h: 11, body: 10.2, lead: 1.33, ink: '#111111', muted: '#383838', acc: '#111111', rule: '#111111', ruleW: 0.7, upper: true,
      sep: '  |  ', sub: 'i', gapH: 11, entry: 6.5, bi: 11 },
    modern: { font: { r: 'pjs-400', b: 'pjs-700', i: 'pjs-400i' }, m: [54, 52, 46, 52], name: 24, head: 11.5, contact: 9,
      h: 11, body: 9.3, lead: 1.45, ink: '#1E2430', muted: '#596172', acc: '#1F3A5F', rule: '#CDD3DC', ruleW: 0.6, upper: false,
      sep: '   \u00B7   ', sub: 'r', gapH: 13, entry: 7, bi: 11, band: 7 },
    klasik: { font: { r: 'caladea-400', b: 'caladea-700', i: 'caladea-400i' }, m: [50, 56, 48, 56], name: 23, head: 12, contact: 10,
      h: 11.5, body: 10.4, lead: 1.34, ink: '#1A1A1A', muted: '#454545', acc: '#7A1F2B', rule: '#BDBDBD', ruleW: 0.5, upper: true,
      sep: '  |  ', sub: 'i', gapH: 12, entry: 6.5, bi: 11, photo: [82, 109.33] }
  };
  var WARNA = ['#1F3A5F', '#0F6466', '#7A1F2B', '#4338A8', '#2B2B2B'];
  function tplOf(id, warna) {
    var t = TPL[id] || TPL.ats, o = {};
    for (var k in t) o[k] = t[k];
    if (id !== 'ats' && /^#[0-9a-f]{6}$/i.test(warna || '')) o.acc = warna;
    return o;
  }

  function heading(d, T, title) {
    var lh = T.h * 1.3;
    var gap = d.atTop() ? 0 : T.gapH;
    d.need(gap + lh + 5 + T.body * T.lead * 2);
    if (!d.atTop()) d.y += gap;
    var t = clean(T.upper ? title.toUpperCase() : title);
    d.text(d.L, d.y + baseOff(lh, T.h), t, T.font.b, T.h, T.acc);
    d.y += lh;
    d.line(d.L, d.y + 0.5, d.R, d.y + 0.5, T.ruleW, T.rule);
    d.y += 5;
  }
  function bullets(d, T, items) {
    var s = T.body, lh = s * T.lead;
    items.forEach(function (b) {
      var ls = wrap([{ t: b, f: T.font.r }], s, d.CW - T.bi);
      ls.forEach(function (ln, i) {
        d.need(lh);
        var base = d.y + baseOff(lh, s);
        if (i === 0) d.text(d.L + 1.5, base, '\u2022', T.font.r, s, T.ink);
        d.drawLine(d.L + T.bi, base, ln, s, T.ink, 'l', d.CW - T.bi);
        d.y += lh;
      });
    });
  }
  // Entri bergaya: judul tebal + periode di kanan, baris kedua (instansi) + info kanan, lalu poin-poin
  function entry(d, T, o) {
    var s = T.body, lh = s * T.lead, rs = s - 0.4;
    var right = clean(o.right || ''), rw = right ? tw(right, T.font.r, rs) : 0;
    var subF = T.sub === 'i' ? T.font.i : T.font.r;
    var tl = wrap([{ t: o.title, f: T.font.b }], s + 0.3, d.CW - (rw ? rw + 12 : 0));
    var sr = clean(o.subRight || ''), srw = sr ? tw(sr, T.font.r, rs) : 0;
    var sl = o.sub ? wrap([{ t: o.sub, f: subF }], s, d.CW - (srw ? srw + 12 : 0)) : [];
    var bl = o.bullets || [];
    d.need((tl.length + sl.length + (bl.length ? 1 : 0)) * lh);
    tl.forEach(function (ln, i) {
      var base = d.y + baseOff(lh, s);
      d.drawLine(d.L, base, ln, s + 0.3, T.ink, 'l', d.CW);
      if (i === 0 && right) d.text(d.R - rw, base, right, T.font.r, rs, T.muted);
      d.y += lh;
    });
    sl.forEach(function (ln, i) {
      var base = d.y + baseOff(lh, s);
      d.drawLine(d.L, base, ln, s, T.muted, 'l', d.CW);
      if (i === 0 && sr) d.text(d.R - srw, base, sr, T.font.r, rs, T.muted);
      d.y += lh;
    });
    if (!sl.length && sr) { d.text(d.R - srw, d.y - lh + baseOff(lh, s), sr, T.font.r, rs, T.muted); }
    if (bl.length) { d.y += 1; bullets(d, T, bl); }
    d.y += T.entry;
  }
  function labelRuns(line, T) {
    var m = /^([^:]{1,40}):\s*(.+)$/.exec(line);
    return m ? [{ t: m[1] + ':', f: T.font.b }, { t: ' ' + m[2], f: T.font.r }] : [{ t: line, f: T.font.r }];
  }

  function contactItems(p, lang) {
    var l = L[lang] || L.id, it = [];
    if (oneLine(p.kota)) it.push({ t: oneLine(p.kota) });
    if (oneLine(p.telp)) it.push({ t: oneLine(p.telp) });
    if (oneLine(p.email)) it.push({ t: oneLine(p.email), u: urlOf(p.email) });
    [p.tautan1, p.tautan2].forEach(function (x) { if (oneLine(x)) it.push({ t: showUrl(x), u: urlOf(x) }); });
    var lahir = [oneLine(p.tempatLahir), tanggal(p.tglLahir, lang)].filter(Boolean).join(', ');
    if (lahir) it.push({ t: l.lahir + ': ' + lahir });
    return it;
  }
  function inlineItems(d, items, x, w, s, f, c, sep, lead) {
    var lh = s * lead, sepw = tw(clean(sep), f, s), rows = [[]], rw = 0;
    items.forEach(function (it) {
      var iw = tw(clean(it.t), f, s);
      if (rows[rows.length - 1].length && rw + sepw + iw > w) { rows.push([]); rw = 0; }
      rw += (rows[rows.length - 1].length ? sepw : 0) + iw;
      rows[rows.length - 1].push(it);
    });
    rows.forEach(function (row) {
      if (!row.length) return;
      var cx = x, base = d.y + baseOff(lh, s);
      row.forEach(function (it, i) {
        if (i) cx += d.text(cx, base, clean(sep), f, s, c);
        var t = clean(it.t);
        if (tw(t, f, s) > w) {
          var ls = wrap([{ t: t, f: f }], s, w);
          ls.forEach(function (ln, j) { d.drawLine(x, d.y + baseOff(lh, s), ln, s, c, 'l', w, it.u); if (j < ls.length - 1) d.y += lh; });
          cx = x + w;
        } else cx += d.text(cx, base, t, f, s, c, it.u);
      });
      d.y += lh;
    });
  }

  function header(d, cv, T, lang) {
    var p = cv.profil || {}, nama = oneLine(p.nama) || (lang === 'en' ? 'Your Name' : 'Nama Lengkap');
    var items = contactItems(p, lang);
    if (T.band) d.rect(0, 0, PW, T.band, T.acc);
    var foto = T.photo && cv.foto && cv.foto.src ? cv.foto : null;
    var x = d.L, w = d.CW, top = d.y;
    if (foto) {
      w = d.CW - T.photo[0] - 18;
      d.img(d.R - T.photo[0], top, T.photo[0], T.photo[1], foto, '#9A9A9A');
    }
    var nl = wrap([{ t: nama, f: T.font.b }], T.name, w);
    nl.forEach(function (ln) { d.drawLine(x, d.y + T.name * 0.86, ln, T.name, T.band ? T.acc : T.ink, 'l', w); d.y += T.name * 1.12; });
    if (oneLine(p.posisi)) {
      d.y += 1;
      d.para([{ t: p.posisi, f: T.photo ? T.font.i : T.font.r }], { s: T.head, lead: 1.3, c: T.photo ? T.acc : T.band ? T.ink : T.muted, x: x, w: w });
    }
    d.y += 3;
    if (items.length) {
      if (T.photo) {
        items.forEach(function (it) { inlineItems(d, [it], x, w, T.contact, T.font.r, T.muted, T.sep, 1.38); });
      } else inlineItems(d, items, x, w, T.contact, T.font.r, T.muted, T.sep, 1.4);
    }
    if (foto) d.y = Math.max(d.y, top + T.photo[1]);
    d.y += T.photo ? 9 : 4;
    if (T.photo) {
      d.line(d.L, d.y, d.R, d.y, 1.2, T.acc);
      d.line(d.L, d.y + 2.6, d.R, d.y + 2.6, 0.45, T.acc);
      d.y += 8;
    }
  }

  var URUTAN = ['ringkasan', 'pengalaman', 'pendidikan', 'keahlian', 'sertifikasi', 'organisasi', 'tambahan'];
  function adaIsi(cv, key) {
    var v = cv[key];
    if (key === 'ringkasan' || key === 'keahlian') return !!oneLine(v);
    if (key === 'tambahan') return (v || []).some(function (x) { return oneLine(x.judul) && lines(x.isi).length; });
    return (v || []).some(function (x) { return Object.keys(x).some(function (k) { return typeof x[k] === 'string' && oneLine(x[k]); }); });
  }

  function layoutCV(cv, opt) {
    opt = opt || {};
    var lang = cv.bahasa === 'en' ? 'en' : 'id', l = L[lang];
    var T = tplOf(cv.tpl, cv.warna);
    var d = new Doc(T.m);
    header(d, cv, T, lang);
    var urutan = (cv.urutan || URUTAN).filter(function (k) { return URUTAN.indexOf(k) >= 0; });
    URUTAN.forEach(function (k) { if (urutan.indexOf(k) < 0) urutan.push(k); });
    var hide = cv.sembunyi || {};
    urutan.forEach(function (key) {
      if (hide[key] || !adaIsi(cv, key)) return;
      if (key === 'ringkasan') {
        heading(d, T, l.ringkasan);
        String(cv.ringkasan).split(/\n\s*\n/).forEach(function (pg, i) {
          if (!oneLine(pg)) return;
          if (i) d.y += 3;
          d.para([{ t: pg, f: T.font.r }], { s: T.body, lead: T.lead, c: T.ink });
        });
        d.y += 2;
      } else if (key === 'pengalaman' || key === 'organisasi') {
        heading(d, T, l[key]);
        cv[key].forEach(function (e) {
          var title = key === 'pengalaman' ? e.jabatan : e.peran, org = key === 'pengalaman' ? e.instansi : e.nama;
          if (!oneLine(title) && !oneLine(org)) return;
          entry(d, T, { title: oneLine(title) || oneLine(org), right: periode(e.mulai, e.selesai, e.kini, l),
            sub: oneLine(title) ? [oneLine(org), oneLine(e.kota)].filter(Boolean).join(', ') : oneLine(e.kota), bullets: lines(e.poin) });
        });
      } else if (key === 'pendidikan') {
        heading(d, T, l.pendidikan);
        cv.pendidikan.forEach(function (e) {
          if (!oneLine(e.gelar) && !oneLine(e.institusi)) return;
          entry(d, T, { title: oneLine(e.gelar) || oneLine(e.institusi), right: periode(e.mulai, e.selesai, e.kini, l),
            sub: oneLine(e.gelar) ? [oneLine(e.institusi), oneLine(e.kota)].filter(Boolean).join(', ') : oneLine(e.kota),
            subRight: oneLine(e.nilai), bullets: lines(e.poin) });
        });
      } else if (key === 'keahlian') {
        heading(d, T, l.keahlian);
        lines(cv.keahlian).forEach(function (ln) { d.para(labelRuns(ln, T), { s: T.body, lead: T.lead, c: T.ink }); d.y += 1.2; });
        d.y += 2;
      } else if (key === 'sertifikasi') {
        heading(d, T, l.sertifikasi);
        cv.sertifikasi.forEach(function (e) {
          if (!oneLine(e.nama)) return;
          var s = T.body, lh = s * T.lead, right = oneLine(e.tahun), rw = right ? tw(clean(right), T.font.r, s - 0.4) : 0;
          var runs = [{ t: e.nama, f: T.font.b }];
          if (oneLine(e.penerbit)) runs.push({ t: ' \u2013 ' + oneLine(e.penerbit), f: T.font.r });
          var ls = wrap(runs, s, d.CW - (rw ? rw + 12 : 0));
          d.need(ls.length * lh);
          ls.forEach(function (ln, i) {
            var base = d.y + baseOff(lh, s);
            d.drawLine(d.L, base, ln, s, T.ink, 'l', d.CW);
            if (i === 0 && right) d.text(d.R - rw, base, clean(right), T.font.r, s - 0.4, T.muted);
            d.y += lh;
          });
          d.y += 2;
        });
        d.y += 2;
      } else if (key === 'tambahan') {
        (cv.tambahan || []).forEach(function (x) {
          var isi = lines(x.isi);
          if (!oneLine(x.judul) || !isi.length) return;
          heading(d, T, oneLine(x.judul));
          bullets(d, T, isi);
          d.y += 4;
        });
      }
    });
    var n = d.pages.length;
    if (n > 1) d.pages.forEach(function (pg, i) {
      var t = l.hal(i + 1, n), w = tw(t, T.font.r, 8);
      pg.items.push({ k: 't', x: d.R - w, y: PH - T.m[2] / 2 + 2, t: t, f: T.font.r, s: 8, c: T.muted, w: w, u: null });
    });
    return { pages: d.pages, w: PW, h: PH, title: (lang === 'en' ? 'CV - ' : 'CV - ') + (oneLine((cv.profil || {}).nama) || 'CVku'),
      author: oneLine((cv.profil || {}).nama), lang: lang === 'en' ? 'en-US' : 'id-ID' };
  }

  // ---------- surat lamaran ----------
  var LS = {
    id: { lampiran: 'Lampiran', perihal: 'Perihal', yth: 'Yth.', salam: 'Dengan hormat,', hormat: 'Hormat saya,', berkas: ' berkas',
      dataIntro: 'Berikut data diri saya:', lampIntro: 'Sebagai bahan pertimbangan, bersama surat ini saya lampirkan:',
      label: { nama: 'Nama', ttl: 'Tempat, tanggal lahir', pendidikan: 'Pendidikan terakhir', alamat: 'Alamat', telp: 'Telepon', email: 'Email' } },
    en: { lampiran: 'Enclosures', perihal: 'Subject', yth: '', salam: 'Dear Hiring Manager,', hormat: 'Sincerely,', berkas: '',
      dataIntro: 'My personal details:', lampIntro: 'Please find enclosed:',
      label: { nama: 'Name', ttl: 'Place and date of birth', pendidikan: 'Education', alamat: 'Address', telp: 'Phone', email: 'Email' } }
  };
  function layoutSurat(s, opt) {
    opt = opt || {};
    var lang = s.bahasa === 'en' ? 'en' : 'id', l = LS[lang];
    var T = tplOf(s.tpl || 'ats', s.warna);
    var fonts = T.font, size = (T.body + 0.8), lh = size * 1.42, gapP = size * 0.75;
    var d = new Doc([60, 64, 56, 66]), ink = '#141414';
    function blank(k) { d.y += lh * (k == null ? 1 : k); }
    function para(t, align) { if (!oneLine(t)) return false; d.para([{ t: t, f: fonts.r }], { s: size, lead: 1.42, c: ink, align: align }); return true; }
    var tempat = [oneLine(s.kota), tanggal(s.tanggal, lang)].filter(Boolean).join(', ');
    if (tempat) { d.para([{ t: tempat, f: fonts.r }], { s: size, lead: 1.42, c: ink, align: 'r' }); blank(0.6); }
    var lamp = lines(s.lampiran);
    var labW = Math.max(tw(l.lampiran, fonts.r, size), tw(l.perihal, fonts.r, size)) + 8;
    function kv(k, v) {
      if (!oneLine(v)) return;
      var ls = wrap([{ t: v, f: fonts.r }], size, d.CW - labW - 10), base = d.y + baseOff(lh, size);
      d.text(d.L, base, k, fonts.r, size, ink); d.text(d.L + labW, base, ':', fonts.r, size, ink);
      ls.forEach(function (ln) { d.drawLine(d.L + labW + 8, d.y + baseOff(lh, size), ln, size, ink, 'l', d.CW - labW - 10); d.y += lh; });
    }
    if (lang === 'id') {
      if (lamp.length) kv(l.lampiran, lamp.length + l.berkas);
      kv(l.perihal, oneLine(s.perihal) || 'Lamaran Pekerjaan');
      blank(0.6);
      var tuju = [oneLine(s.penerima) ? l.yth + ' ' + oneLine(s.penerima) : '', oneLine(s.perusahaan)].filter(Boolean);
      if (tuju.length && !oneLine(s.penerima)) tuju[0] = l.yth + ' ' + tuju[0];
      tuju.concat(lines(s.alamatTujuan)).forEach(function (t) { para(t); });
    } else {
      [oneLine(s.penerima), oneLine(s.perusahaan)].concat(lines(s.alamatTujuan)).forEach(function (t) { para(t); });
      blank(0.6);
      kv(l.perihal, oneLine(s.perihal) || 'Job Application');
    }
    blank(0.6);
    para(lang === 'en' && oneLine(s.penerima) ? 'Dear ' + oneLine(s.penerima) + ',' : l.salam);
    d.y += gapP;
    var align = s.rata === false ? 'l' : 'j';
    function block(t) {
      var done = false;
      String(t || '').split(/\n\s*\n/).forEach(function (pg) { if (para(pg.replace(/\n/g, ' '), align)) { d.y += gapP; done = true; } });
      return done;
    }
    block(s.pembuka);
    if (s.dataDiri) {
      var dd = s.data || {};
      var rows = [[l.label.nama, dd.nama], [l.label.ttl, [oneLine(dd.tempatLahir), tanggal(dd.tglLahir, lang)].filter(Boolean).join(', ')],
        [l.label.pendidikan, dd.pendidikan], [l.label.alamat, dd.alamat], [l.label.telp, dd.telp], [l.label.email, dd.email]]
        .filter(function (r) { return oneLine(r[1]); });
      if (rows.length) {
        para(l.dataIntro);
        var lw = 0;
        rows.forEach(function (r) { lw = Math.max(lw, tw(r[0], fonts.r, size)); });
        lw += 14;
        rows.forEach(function (r) {
          var ls = wrap([{ t: r[1], f: fonts.r }], size, d.CW - 18 - lw - 10);
          d.need(lh * ls.length);
          var base = d.y + baseOff(lh, size);
          d.text(d.L + 18, base, clean(r[0]), fonts.r, size, ink); d.text(d.L + 18 + lw, base, ':', fonts.r, size, ink);
          ls.forEach(function (ln) { d.drawLine(d.L + 18 + lw + 8, d.y + baseOff(lh, size), ln, size, ink, 'l', d.CW); d.y += lh; });
        });
        d.y += gapP;
      }
    }
    block(s.isi);
    if (lamp.length) {
      para(l.lampIntro);
      lamp.forEach(function (t, i) {
        var num = (i + 1) + '.', ls = wrap([{ t: t, f: fonts.r }], size, d.CW - 36);
        ls.forEach(function (ln, j) {
          d.need(lh);
          var base = d.y + baseOff(lh, size);
          if (!j) d.text(d.L + 18, base, num, fonts.r, size, ink);
          d.drawLine(d.L + 36, base, ln, size, ink, 'l', d.CW - 36);
          d.y += lh;
        });
      });
      d.y += gapP;
    }
    block(s.penutup);
    d.need(lh * 5);
    para(l.hormat);
    var ttd = s.ttd && s.ttd.src ? s.ttd : null;
    if (ttd) {
      var h = 46, w = Math.min(150, h * ttd.w / ttd.h);
      d.img(d.L, d.y + 2, w, h, ttd);
      d.y += h + 6;
    } else d.y += lh * 2.6;
    d.para([{ t: oneLine((s.data || {}).nama) || (lang === 'en' ? 'Your Name' : 'Nama Lengkap'), f: fonts.b }], { s: size, lead: 1.42, c: ink });
    return { pages: d.pages, w: PW, h: PH, title: (lang === 'en' ? 'Cover Letter - ' : 'Surat Lamaran - ') + (oneLine((s.data || {}).nama) || 'CVku'),
      author: oneLine((s.data || {}).nama), lang: lang === 'en' ? 'en-US' : 'id-ID' };
  }

  // ---------- pratinjau SVG ----------
  function n2(v) { return Math.round(v * 100) / 100; }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function toSVG(res, i, label) {
    var pg = res.pages[i], out = [];
    out.push('<svg xmlns="http://www.w3.org/2000/svg" class="cv-page" viewBox="0 0 ' + res.w + ' ' + res.h + '" role="img" aria-label="' + esc(label || ('Halaman ' + (i + 1))) + '">');
    out.push('<rect width="' + res.w + '" height="' + res.h + '" fill="#fff"/>');
    pg.items.forEach(function (it) {
      if (it.k === 't') {
        var fm = F[it.f];
        var el = '<text x="' + n2(it.x) + '" y="' + n2(it.y) + '" font-family="' + fm.family + '" font-weight="' + fm.weight + '" font-style="' + fm.style +
          '" font-size="' + n2(it.s) + '" fill="' + it.c + '" xml:space="preserve">' + esc(it.t) + '</text>';
        if (it.u) el = '<a href="' + esc(it.u) + '" target="_blank" rel="noopener">' + el + '</a>';
        out.push(el);
      } else if (it.k === 'l') {
        out.push('<line x1="' + n2(it.x1) + '" y1="' + n2(it.y1) + '" x2="' + n2(it.x2) + '" y2="' + n2(it.y2) + '" stroke="' + it.c + '" stroke-width="' + it.lw + '"/>');
      } else if (it.k === 'r') {
        out.push('<rect x="' + n2(it.x) + '" y="' + n2(it.y) + '" width="' + n2(it.w) + '" height="' + n2(it.h) + '" fill="' + it.c + '"/>');
      } else if (it.k === 'i') {
        out.push('<image href="' + esc(it.im.src) + '" x="' + n2(it.x) + '" y="' + n2(it.y) + '" width="' + n2(it.w) + '" height="' + n2(it.h) + '" preserveAspectRatio="xMidYMid slice"/>');
        if (it.bc) out.push('<rect x="' + n2(it.x) + '" y="' + n2(it.y) + '" width="' + n2(it.w) + '" height="' + n2(it.h) + '" fill="none" stroke="' + it.bc + '" stroke-width="0.6"/>');
      }
    });
    out.push('</svg>');
    return out.join('');
  }

  // ---------- teks polos ----------
  function textCV(cv) {
    var lang = cv.bahasa === 'en' ? 'en' : 'id', l = L[lang], p = cv.profil || {}, o = [];
    o.push(oneLine(p.nama).toUpperCase());
    if (oneLine(p.posisi)) o.push(oneLine(p.posisi));
    o.push(contactItems(p, lang).map(function (x) { return clean(x.t); }).join(' | '));
    var hide = cv.sembunyi || {};
    (cv.urutan || URUTAN).forEach(function (key) {
      if (hide[key] || !adaIsi(cv, key)) return;
      if (key === 'tambahan') {
        (cv.tambahan || []).forEach(function (x) { var isi = lines(x.isi); if (!oneLine(x.judul) || !isi.length) return; o.push('', oneLine(x.judul).toUpperCase()); isi.forEach(function (b) { o.push('- ' + b); }); });
        return;
      }
      o.push('', l[key].toUpperCase());
      if (key === 'ringkasan') o.push(String(cv.ringkasan).split(/\n\s*\n/).map(oneLine).filter(Boolean).join('\n\n'));
      else if (key === 'keahlian') lines(cv.keahlian).forEach(function (x) { o.push(x); });
      else if (key === 'sertifikasi') cv.sertifikasi.forEach(function (e) { if (oneLine(e.nama)) o.push([oneLine(e.nama), oneLine(e.penerbit), oneLine(e.tahun)].filter(Boolean).join(' - ')); });
      else cv[key].forEach(function (e) {
        var a = key === 'pengalaman' ? [e.jabatan, e.instansi] : key === 'organisasi' ? [e.peran, e.nama] : [e.gelar, e.institusi];
        var head = [oneLine(a[0]), [oneLine(a[1]), oneLine(e.kota)].filter(Boolean).join(', ')].filter(Boolean).join(' - ');
        if (!head) return;
        var per = periode(e.mulai, e.selesai, e.kini, l);
        o.push(head + (per ? ' (' + per + ')' : '') + (oneLine(e.nilai) ? ' - ' + oneLine(e.nilai) : ''));
        lines(e.poin).forEach(function (b) { o.push('- ' + b); });
      });
    });
    return o.join('\n').replace(/\n{3,}/g, '\n\n').trim() + '\n';
  }

  function textSurat(s) {
    var lang = s.bahasa === 'en' ? 'en' : 'id', l = LS[lang], o = [], d = s.data || {};
    var tempat = [oneLine(s.kota), tanggal(s.tanggal, lang)].filter(Boolean).join(', ');
    if (tempat) o.push(tempat, '');
    var lamp = lines(s.lampiran);
    if (lang === 'id') {
      if (lamp.length) o.push(l.lampiran + ' : ' + lamp.length + l.berkas);
      o.push(l.perihal + ' : ' + (oneLine(s.perihal) || 'Lamaran Pekerjaan'), '');
      var tuju = [oneLine(s.penerima) ? l.yth + ' ' + oneLine(s.penerima) : '', oneLine(s.perusahaan)].filter(Boolean);
      if (tuju.length && !oneLine(s.penerima)) tuju[0] = l.yth + ' ' + tuju[0];
      o.push.apply(o, tuju.concat(lines(s.alamatTujuan)));
    } else {
      o.push.apply(o, [oneLine(s.penerima), oneLine(s.perusahaan)].filter(Boolean).concat(lines(s.alamatTujuan)));
      o.push('', l.perihal + ': ' + (oneLine(s.perihal) || 'Job Application'));
    }
    o.push('', lang === 'en' && oneLine(s.penerima) ? 'Dear ' + oneLine(s.penerima) + ',' : l.salam, '');
    function par(t) { String(t || '').split(/\n\s*\n/).forEach(function (pg) { var x = oneLine(pg); if (x) o.push(x, ''); }); }
    par(s.pembuka);
    if (s.dataDiri) {
      var rows = [[l.label.nama, d.nama], [l.label.ttl, [oneLine(d.tempatLahir), tanggal(d.tglLahir, lang)].filter(Boolean).join(', ')],
        [l.label.pendidikan, d.pendidikan], [l.label.alamat, d.alamat], [l.label.telp, d.telp], [l.label.email, d.email]].filter(function (r) { return oneLine(r[1]); });
      if (rows.length) { o.push(l.dataIntro); rows.forEach(function (r) { o.push('  ' + r[0] + ' : ' + oneLine(r[1])); }); o.push(''); }
    }
    par(s.isi);
    if (lamp.length) { o.push(l.lampIntro); lamp.forEach(function (t, i) { o.push('  ' + (i + 1) + '. ' + t); }); o.push(''); }
    par(s.penutup);
    o.push(l.hormat, '', '', oneLine(d.nama) || (lang === 'en' ? 'Your Name' : 'Nama Lengkap'));
    return o.join('\n').replace(/\n{3,}/g, '\n\n') + '\n';
  }

  // ---------- penulis PDF ----------
  var enc = typeof TextEncoder !== 'undefined' ? new TextEncoder() : null;
  function bytes(s) { return enc.encode(s); }
  function num(v) { var s = (Math.round(v * 1000) / 1000).toFixed(3); return s.replace(/\.?0+$/, '') || '0'; }
  function rgb(hex) { var h = hex.replace('#', ''); return [0, 2, 4].map(function (i) { return num(parseInt(h.substr(i, 2), 16) / 255); }).join(' '); }
  function utf16hex(s) { var o = 'FEFF'; for (var i = 0; i < s.length; i++) o += ('000' + s.charCodeAt(i).toString(16).toUpperCase()).slice(-4); return '<' + o + '>'; }
  function pdfStr(s) { return '(' + String(s).replace(/[\\()]/g, '\\$&').replace(/[^\x20-\x7e]/g, '') + ')'; }
  async function deflate(u8) {
    if (typeof CompressionStream === 'undefined') return null;
    try {
      var st = new Blob([u8]).stream().pipeThrough(new CompressionStream('deflate'));
      return new Uint8Array(await new Response(st).arrayBuffer());
    } catch (e) { return null; }
  }
  function b64bytes(dataUrl) {
    var b = atob(dataUrl.split(',')[1]), u = new Uint8Array(b.length);
    for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i);
    return u;
  }
  function jpegSize(u) {
    var i = 2;
    while (i < u.length) {
      if (u[i] !== 0xFF) { i++; continue; }
      var mk = u[i + 1], len = (u[i + 2] << 8) | u[i + 3];
      if (mk >= 0xC0 && mk <= 0xCF && mk !== 0xC4 && mk !== 0xC8 && mk !== 0xCC) return { h: (u[i + 5] << 8) | u[i + 6], w: (u[i + 7] << 8) | u[i + 8], c: u[i + 9] };
      i += 2 + len;
    }
    return null;
  }

  // res: hasil layoutCV/layoutSurat. loadFont(id) -> Promise<Uint8Array TTF>
  async function toPDF(res, loadFont) {
    var objs = [], used = {}, imgs = [], fontIds = [];
    function add(o) { objs.push(o); return objs.length; } // nomor objek = indeks + 1
    var catalog = add(null), pagesObj = add(null), info = add(null);
    res.pages.forEach(function (pg) { pg.items.forEach(function (it) { if (it.k === 't' && !used[it.f]) { used[it.f] = 'F' + (fontIds.length + 1); fontIds.push(it.f); } }); });
    var fontRef = {};
    for (var fi = 0; fi < fontIds.length; fi++) {
      var id = fontIds[fi], fm = F[id], ttf = await loadFont(id);
      var k = 1000 / fm.upm, tag = 'CVKU' + String.fromCharCode(65 + (fi % 26)) + String.fromCharCode(65 + ((fi / 26) | 0)), base = tag + '+' + fm.ps;
      var z = await deflate(ttf);
      var ff = add({ dict: '/Length1 ' + ttf.length + (z ? ' /Filter /FlateDecode' : ''), data: z || ttf });
      var flags = 32 + (fm.italic ? 64 : 0) + (/caladea/.test(id) ? 2 : 0);
      var fd = add('<< /Type /FontDescriptor /FontName /' + base + ' /Flags ' + flags + ' /FontBBox [' + fm.bbox.map(function (v) { return Math.round(v * k); }).join(' ') +
        '] /ItalicAngle ' + num(fm.italic) + ' /Ascent ' + Math.round(fm.asc * k) + ' /Descent ' + Math.round(fm.desc * k) + ' /CapHeight ' + Math.round(fm.cap * k) +
        ' /StemV ' + (fm.weight >= 700 ? 140 : 80) + ' /FontFile2 ' + ff + ' 0 R >>');
      var pairs = M.chars.split('').map(function (ch, i) { return [fm.gid[i], fm.adv[i], ch]; }).sort(function (a, b) { return a[0] - b[0]; });
      var W = [], seen = {};
      pairs.forEach(function (p) { if (seen[p[0]]) return; seen[p[0]] = 1; W.push(p[0] + ' [' + Math.round(p[1] * k) + ']'); });
      var cid = add('<< /Type /Font /Subtype /CIDFontType2 /BaseFont /' + base + ' /CIDSystemInfo << /Registry (Adobe) /Ordering (Identity) /Supplement 0 >> /FontDescriptor ' + fd +
        ' 0 R /DW 1000 /W [' + W.join(' ') + '] /CIDToGIDMap /Identity >>');
      var cm = ['/CIDInit /ProcSet findresource begin', '12 dict begin', 'begincmap', '/CIDSystemInfo << /Registry (Adobe) /Ordering (UCS) /Supplement 0 >> def',
        '/CMapName /Adobe-Identity-UCS def', '/CMapType 2 def', '1 begincodespacerange', '<0000> <FFFF>', 'endcodespacerange'];
      var bf = [], done = {};
      pairs.forEach(function (p) { if (done[p[0]]) return; done[p[0]] = 1; bf.push('<' + ('000' + p[0].toString(16)).slice(-4) + '> <' + ('000' + p[2].charCodeAt(0).toString(16)).slice(-4) + '>'); });
      for (var b = 0; b < bf.length; b += 100) { var ch = bf.slice(b, b + 100); cm.push(ch.length + ' beginbfchar'); cm.push.apply(cm, ch); cm.push('endbfchar'); }
      cm.push('endcmap', 'CMapName currentdict /CMap defineresource pop', 'end', 'end');
      var cmb = bytes(cm.join('\n')), cmz = await deflate(cmb);
      var tu = add({ dict: cmz ? '/Filter /FlateDecode' : '', data: cmz || cmb });
      fontRef[id] = add('<< /Type /Font /Subtype /Type0 /BaseFont /' + base + ' /Encoding /Identity-H /DescendantFonts [' + cid + ' 0 R] /ToUnicode ' + tu + ' 0 R >>');
    }
    var imgRef = new Map();
    function imageObj(im) {
      if (imgRef.has(im.src)) return imgRef.get(im.src);
      var data = b64bytes(im.src), sz = jpegSize(data) || { w: im.w, h: im.h, c: 3 };
      var r = add({ dict: '/Type /XObject /Subtype /Image /Width ' + sz.w + ' /Height ' + sz.h + ' /ColorSpace /' + (sz.c === 1 ? 'DeviceGray' : 'DeviceRGB') +
        ' /BitsPerComponent 8 /Filter /DCTDecode', data: data });
      var name = 'Im' + (imgs.length + 1);
      imgs.push(name);
      imgRef.set(im.src, { ref: r, name: name });
      return imgRef.get(im.src);
    }
    var kids = [];
    for (var pi = 0; pi < res.pages.length; pi++) {
      var pg = res.pages[pi], ops = [], annots = [], xo = {};
      for (var ii = 0; ii < pg.items.length; ii++) {
        var it = pg.items[ii];
        if (it.k === 't') {
          var fm2 = F[it.f], hex = '';
          for (var c = 0; c < it.t.length; c++) { var ix = IDX[it.t[c]]; if (ix !== undefined) hex += ('000' + fm2.gid[ix].toString(16)).slice(-4); }
          ops.push('BT /' + used[it.f] + ' ' + num(it.s) + ' Tf ' + rgb(it.c) + ' rg 1 0 0 1 ' + num(it.x) + ' ' + num(res.h - it.y) + ' Tm <' + hex + '> Tj ET');
          if (it.u) {
            var a = add('<< /Type /Annot /Subtype /Link /Rect [' + [it.x, res.h - it.y - it.s * 0.25, it.x + it.w, res.h - it.y + it.s * 0.8].map(num).join(' ') +
              '] /Border [0 0 0] /A << /S /URI /URI ' + pdfStr(encodeURI(decodeURISafe(it.u))) + ' >> >>');
            annots.push(a + ' 0 R');
          }
        } else if (it.k === 'l') {
          ops.push(num(it.lw) + ' w ' + rgb(it.c) + ' RG ' + num(it.x1) + ' ' + num(res.h - it.y1) + ' m ' + num(it.x2) + ' ' + num(res.h - it.y2) + ' l S');
        } else if (it.k === 'r') {
          ops.push(rgb(it.c) + ' rg ' + num(it.x) + ' ' + num(res.h - it.y - it.h) + ' ' + num(it.w) + ' ' + num(it.h) + ' re f');
        } else if (it.k === 'i') {
          var io = imageObj(it.im);
          xo[io.name] = io.ref;
          var sz2 = jpegSize(b64bytes(it.im.src)) || { w: it.im.w, h: it.im.h };
          // potong ke kotak (seperti object-fit: cover)
          var sc = Math.max(it.w / sz2.w, it.h / sz2.h), dw = sz2.w * sc, dh = sz2.h * sc;
          var dx = it.x - (dw - it.w) / 2, dy = it.y - (dh - it.h) / 2;
          ops.push('q ' + num(it.x) + ' ' + num(res.h - it.y - it.h) + ' ' + num(it.w) + ' ' + num(it.h) + ' re W n ' + num(dw) + ' 0 0 ' + num(dh) + ' ' + num(dx) + ' ' + num(res.h - dy - dh) + ' cm /' + io.name + ' Do Q');
          if (it.bc) ops.push('0.6 w ' + rgb(it.bc) + ' RG ' + num(it.x) + ' ' + num(res.h - it.y - it.h) + ' ' + num(it.w) + ' ' + num(it.h) + ' re S');
        }
      }
      var cs = bytes(ops.join('\n')), csz = await deflate(cs);
      var content = add({ dict: csz ? '/Filter /FlateDecode' : '', data: csz || cs });
      var fontsDict = fontIds.map(function (id) { return '/' + used[id] + ' ' + fontRef[id] + ' 0 R'; }).join(' ');
      var xoDict = Object.keys(xo).map(function (nm) { return '/' + nm + ' ' + xo[nm] + ' 0 R'; }).join(' ');
      var page = add('<< /Type /Page /Parent ' + pagesObj + ' 0 R /MediaBox [0 0 ' + num(res.w) + ' ' + num(res.h) + '] /Resources << /Font << ' + fontsDict + ' >>' +
        (xoDict ? ' /XObject << ' + xoDict + ' >>' : '') + ' /ProcSet [/PDF /Text /ImageB /ImageC] >> /Contents ' + content + ' 0 R' +
        (annots.length ? ' /Annots [' + annots.join(' ') + ']' : '') + ' >>');
      kids.push(page + ' 0 R');
    }
    objs[catalog - 1] = '<< /Type /Catalog /Pages ' + pagesObj + ' 0 R /Lang ' + pdfStr(res.lang || 'id-ID') + ' /ViewerPreferences << /DisplayDocTitle true >> >>';
    objs[pagesObj - 1] = '<< /Type /Pages /Kids [' + kids.join(' ') + '] /Count ' + kids.length + ' >>';
    var now = new Date(), tz = -now.getTimezoneOffset(), pad = function (v) { return ('0' + v).slice(-2); };
    var dstr = 'D:' + now.getFullYear() + pad(now.getMonth() + 1) + pad(now.getDate()) + pad(now.getHours()) + pad(now.getMinutes()) + pad(now.getSeconds()) +
      (tz >= 0 ? '+' : '-') + pad(Math.floor(Math.abs(tz) / 60)) + "'" + pad(Math.abs(tz) % 60) + "'";
    objs[info - 1] = '<< /Title ' + utf16hex(res.title || 'CV') + (res.author ? ' /Author ' + utf16hex(res.author) : '') + ' /Creator (CVku) /Producer (CVku) /CreationDate (' + dstr + ') /ModDate (' + dstr + ') >>';
    // serialisasi
    var parts = [], off = 0, xref = [];
    function put(u) { parts.push(u); off += u.length; }
    put(new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2D, 0x31, 0x2E, 0x37, 0x0A, 0x25, 0xE2, 0xE3, 0xCF, 0xD3, 0x0A]));
    objs.forEach(function (o, i) {
      xref.push(off);
      if (typeof o === 'string') { put(bytes((i + 1) + ' 0 obj\n' + o + '\nendobj\n')); return; }
      put(bytes((i + 1) + ' 0 obj\n<< /Length ' + o.data.length + (o.dict ? ' ' + o.dict : '') + ' >>\nstream\n'));
      put(o.data);
      put(bytes('\nendstream\nendobj\n'));
    });
    var xo2 = off, id = '';
    for (var r = 0; r < 16; r++) id += ('0' + Math.floor(Math.random() * 256).toString(16)).slice(-2);
    var x = 'xref\n0 ' + (objs.length + 1) + '\n0000000000 65535 f \n' + xref.map(function (o) { return ('000000000' + o).slice(-10) + ' 00000 n \n'; }).join('') +
      'trailer\n<< /Size ' + (objs.length + 1) + ' /Root ' + catalog + ' 0 R /Info ' + info + ' 0 R /ID [<' + id + '> <' + id + '>] >>\nstartxref\n' + xo2 + '\n%%EOF\n';
    put(bytes(x));
    var outB = new Uint8Array(off), p = 0;
    parts.forEach(function (u) { outB.set(u, p); p += u.length; });
    return outB;
  }
  function decodeURISafe(u) { try { return decodeURI(u); } catch (e) { return u; } }

  root.CVE = { layoutCV: layoutCV, layoutSurat: layoutSurat, toSVG: toSVG, toPDF: toPDF, textCV: textCV, textSurat: textSurat, LS: LS, clean: clean, oneLine: oneLine, lines: lines,
    tw: tw, periode: function (a, b, k, lang) { return periode(a, b, k, L[lang] || L.id); }, tanggal: tanggal, WARNA: WARNA, TPL: TPL, URUTAN: URUTAN, L: L, PW: PW, PH: PH,
    fonts: F };
})(typeof window !== 'undefined' ? window : globalThis);
