/* CVku: pembuat surat lamaran kerja + versi email. Isi tersimpan di perangkat ini. */
(function () {
  'use strict';
  var C = window.CVK, E = window.CVE, esc = C.esc;
  var root = document.getElementById('app-surat');
  if (!root) return;
  var KEY = 'cvku.surat', PARTS = ['perihal', 'pembuka', 'isi', 'penutup'];
  var I = function (p) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + '</svg>'; };
  var IC = {
    dl: I('<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>'), copy: I('<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>'),
    more: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="1.7"/><circle cx="12" cy="12" r="1.7"/><circle cx="19" cy="12" r="1.7"/></svg>',
    trash: I('<path d="M4 7h16M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13"/>'), mail: I('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3.5 6.5l8.5 7 8.5-7"/>'),
    user: I('<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>'), pen: I('<path d="M4 20l1.2-4.4L15.8 5a2 2 0 0 1 2.8 0l.4.4a2 2 0 0 1 0 2.8L8.4 18.8z"/>')
  };
  var HURUF = [['ats', 'Polos'], ['modern', 'Modern'], ['klasik', 'Klasik']];
  var JENIS = [['umum', 'Umum'], ['fresh', 'Fresh graduate'], ['pengalaman', 'Berpengalaman']];
  var PAKET = {
    id: ['Daftar riwayat hidup (CV)', 'Fotokopi KTP', 'Fotokopi ijazah dan transkrip nilai', 'Fotokopi sertifikat pendukung', 'Pas foto terbaru',
      'Surat Keterangan Catatan Kepolisian (SKCK)', 'Surat keterangan sehat', 'Kartu Pencari Kerja (AK/1)', 'Surat keterangan pengalaman kerja'],
    en: ['Curriculum vitae', 'Copy of ID card', 'Copy of diploma and academic transcript', 'Copies of supporting certificates', 'Recent photograph',
      'Police clearance certificate (SKCK)', 'Health certificate', 'Reference letter']
  };
  function today() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function normal(d) {
    var b = C.SURAT_KOSONG(), o = {};
    d = d && typeof d === 'object' ? d : {};
    Object.keys(b).forEach(function (k) {
      var v = d[k] === undefined ? b[k] : d[k];
      o[k] = typeof b[k] === 'boolean' ? !!v : typeof b[k] === 'string' ? (v == null ? '' : String(v)) : v;
    });
    o.data = {};
    Object.keys(b.data).forEach(function (k) { var v = (d.data || {})[k]; o.data[k] = v == null ? '' : String(v); });
    o.manual = {};
    PARTS.forEach(function (k) { o.manual[k] = !!((d.manual || {})[k]); });
    if (!HURUF.some(function (h) { return h[0] === o.tpl; })) o.tpl = 'ats';
    if (!JENIS.some(function (j) { return j[0] === o.jenis; })) o.jenis = 'umum';
    o.bahasa = o.bahasa === 'en' ? 'en' : 'id';
    if (!(o.ttd && typeof o.ttd.src === 'string' && /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(o.ttd.src))) o.ttd = null;
    if (!o.tanggal) o.tanggal = today();
    return o;
  }
  var st = normal(C.store.get(KEY, null)), undo = null;

  // Ambil data dari CV yang tersimpan
  function bulanDari(v) { var m = /^(\d{4})(?:-(\d{2}))?$/.exec(String(v || '')); return m ? (+m[1]) * 12 + (m[2] ? +m[2] - 1 : 0) : null; }
  function dariCV(cv, timpa) {
    if (!cv || !cv.profil) return false;
    var p = cv.profil, d = st.data, ol = E.oneLine;
    function isi(obj, k, v) { if (ol(v) && (timpa || !ol(obj[k]))) obj[k] = ol(v); }
    isi(d, 'nama', p.nama); isi(d, 'email', p.email); isi(d, 'telp', p.telp); isi(d, 'tempatLahir', p.tempatLahir);
    if (p.tglLahir && (timpa || !d.tglLahir)) d.tglLahir = p.tglLahir;
    isi(d, 'alamat', p.kota);
    var pend = (cv.pendidikan || []).find(function (e) { return ol(e.gelar) || ol(e.institusi); });
    if (pend) isi(d, 'pendidikan', [ol(pend.gelar), ol(pend.institusi)].filter(Boolean).join(', '));
    isi(st, 'posisi', p.posisi);
    if (ol(p.kota)) isi(st, 'kota', ol(p.kota).split(',')[0]);
    var kerja = (cv.pengalaman || []).filter(function (e) { return ol(e.jabatan); });
    var non = kerja.filter(function (e) { return !/magang|intern/i.test(e.jabatan); });
    if (non.length) {
      isi(st, 'jabatanLalu', non[0].jabatan); isi(st, 'instansiLalu', non[0].instansi);
      var now = new Date(), nowM = now.getFullYear() * 12 + now.getMonth(), awal = null, akhir = null;
      non.forEach(function (e) { var a = bulanDari(e.mulai), b2 = e.kini ? nowM : bulanDari(e.selesai); if (a != null) awal = awal == null ? a : Math.min(awal, a); if (b2 != null) akhir = akhir == null ? b2 : Math.max(akhir, b2); });
      if (awal != null && akhir != null && akhir > awal) {
        var bln = akhir - awal, th = Math.floor(bln / 12);
        isi(st, 'lama', st.bahasa === 'en' ? (th >= 1 ? th + (th > 1 ? ' years' : ' year') : bln + ' months') : (th >= 1 ? th + ' tahun' : bln + ' bulan'));
        if (st.jenis === 'umum' && bln >= 12) st.jenis = 'pengalaman';
      }
    } else if (st.jenis === 'umum' && pend) st.jenis = 'fresh';
    return true;
  }
  var cvTersimpan = C.store.get('cvku.cv', null);
  if (cvTersimpan && !E.oneLine(st.data.nama)) dariCV(cvTersimpan, false);

  function eff() {
    var auto = C.kalimatSurat(st), o = JSON.parse(JSON.stringify(st));
    PARTS.forEach(function (k) { if (!st.manual[k]) o[k] = auto[k]; });
    return o;
  }

  // ---------- HTML ----------
  function get(path) { return path.split('.').reduce(function (o, k) { return o == null ? undefined : o[k]; }, st); }
  function field(path, label, o) {
    o = o || {};
    var v = get(path), id = 's-' + path.replace(/\./g, '-');
    v = v == null ? '' : v;
    var a = ' id="' + id + '" name="' + path + '"' + (o.ph ? ' placeholder="' + esc(o.ph) + '"' : '') + (o.ac ? ' autocomplete="' + o.ac + '"' : '') + (o.im ? ' inputmode="' + o.im + '"' : '');
    var inp = o.area ? '<textarea' + a + ' rows="' + (o.rows || 3) + '">' + esc(v) + '</textarea>' : '<input type="' + (o.type || 'text') + '"' + a + ' value="' + esc(v) + '">';
    return '<label class="fld" for="' + id + '"><span>' + label + (o.opsional ? ' <span class="opt">(opsional)</span>' : '') + '</span>' + inp + (o.hint ? '<small>' + o.hint + '</small>' : '') + '</label>';
  }
  function autoField(k, label, rows) {
    var e = eff(), id = 's-' + k;
    var inp = k === 'perihal' ? '<input type="text" id="' + id + '" name="' + k + '" data-auto value="' + esc(e[k]) + '">' : '<textarea id="' + id + '" name="' + k + '" data-auto rows="' + rows + '">' + esc(e[k]) + '</textarea>';
    return '<div class="fld"><label class="lbl" for="' + id + '">' + label + '</label>' + inp + '<div class="auto-note" data-note="' + k + '">' + noteHTML(k) + '</div></div>';
  }
  function noteHTML(k) {
    return st.manual[k] ? '<span>Sudah kamu ubah.</span><button type="button" data-reset="' + k + '">Pakai kalimat otomatis</button>' : '<span>Disusun otomatis dari isianmu. Ubah langsung bila perlu.</span>';
  }
  function sec(key, judul, body, isOpen) {
    return '<details class="sec" data-sec="' + key + '"' + (isOpen ? ' open' : '') + '><summary><span class="sec-t">' + judul + '</span></summary><div class="sec-body">' + body + '</div></details>';
  }
  function seg(attr, list, cur, label) {
    return '<div class="seg" role="group" aria-label="' + label + '">' + list.map(function (x) { return '<button type="button" data-' + attr + '="' + x[0] + '" aria-pressed="' + (cur === x[0]) + '">' + x[1] + '</button>'; }).join('') + '</div>';
  }
  function ttdHTML() {
    var t = st.ttd;
    return '<div class="foto-box">' + (t ? '<img src="' + esc(t.src) + '" alt="Tanda tangan yang dipilih" style="width:140px;height:auto;object-fit:contain;background:#fff">' : '<span class="foto-ph">' + IC.pen + '</span>') +
      '<div><label class="btn btn-ghost btn-sm" for="ttd-in">' + (t ? 'Ganti gambar' : 'Pilih gambar tanda tangan') + '</label><input id="ttd-in" class="sr" type="file" accept="image/*" data-file="ttd">' +
      (t ? ' <button type="button" class="btn btn-quiet btn-sm" data-act="ttd-del">Hapus</button>' : '') +
      '<small class="hint" style="display:block;margin-top:6px">Opsional. Belum punya gambar tanda tangan? Buat di <a href="' + C.ALATKU + 'tanda-tangan.html" target="_blank" rel="noopener">Alatku</a>, lalu unggah di sini. ' +
      'Untuk surat yang dicetak, kamu juga bisa menandatanganinya langsung dengan pena.</small></div></div>';
  }
  function formHTML() {
    var en = st.bahasa === 'en', open = form ? C.$$('details.sec', form).reduce(function (o, d) { o[d.dataset.sec] = d.open; return o; }, {}) : { tujuan: true, isi: true };
    var ada = !!(C.store.get('cvku.cv', null) || {}).profil;
    return sec('tujuan', 'Lowongan yang dilamar',
      field('posisi', 'Posisi yang dilamar', { ph: en ? 'Example: Finance Administrator' : 'Contoh: Staf Administrasi Keuangan' }) +
      field('perusahaan', 'Nama perusahaan atau instansi', { ph: 'Contoh: PT Sinar Logistik Nusantara' }) +
      '<div class="grid2">' + field('penerima', 'Ditujukan kepada', { ph: 'HRD Manager', hint: 'Tulis nama atau jabatan penerima bila tercantum di iklan.' }) +
      field('sumber', 'Sumber info lowongan', { opsional: true, ph: en ? 'Example: your careers page' : 'Contoh: situs karier resmi perusahaan' }) + '</div>' +
      field('alamatTujuan', 'Alamat perusahaan', { opsional: true, area: true, rows: 2, ph: 'Jl. ...\nKota dan kode pos' }) +
      '<div class="grid2">' + field('kota', 'Kota tempat menulis surat', { ph: 'Contoh: Banjarmasin' }) + field('tanggal', 'Tanggal surat', { type: 'date' }) + '</div>', open.tujuan !== false) +
      sec('data', 'Data pelamar',
        (ada ? '<button type="button" class="btn btn-ghost btn-sm add" data-act="ambil">' + IC.user + 'Ambil data dari CV yang tersimpan</button>' : '<small class="hint">Sudah membuat CV di CVku? Datanya bisa diambil otomatis. <a href="' + C.BASE + 'buat-cv/">Buat CV dulu</a>.</small>') +
        field('data.nama', 'Nama lengkap', { ac: 'name' }) +
        '<div class="grid2">' + field('data.tempatLahir', 'Tempat lahir', { opsional: true }) + field('data.tglLahir', 'Tanggal lahir', { opsional: true, type: 'date' }) + '</div>' +
        field('data.pendidikan', 'Pendidikan terakhir', { ph: 'Contoh: S1 Akuntansi, Universitas Nusantara Raya' }) +
        field('data.alamat', 'Alamat', { opsional: true, ac: 'street-address' }) +
        '<div class="grid2">' + field('data.telp', 'Nomor HP', { type: 'tel', ac: 'tel', im: 'tel' }) + field('data.email', 'Email', { type: 'email', ac: 'email', im: 'email' }) + '</div>' +
        '<label class="check"><input type="checkbox" name="dataDiri"' + (st.dataDiri ? ' checked' : '') + '> Tampilkan data diri dalam bentuk daftar di surat</label>', open.data) +
      sec('isi', 'Isi surat',
        '<div class="fld"><span class="lbl" id="l-jenis">Kondisi kamu</span>' + seg('jenis', JENIS, st.jenis, 'Kondisi pelamar') + '</div>' +
        field('keunggulan', en ? 'What you do well (comma-separated)' : 'Hal yang biasa kamu kerjakan (pisahkan dengan koma)', {
          area: true, rows: 2,
          ph: en ? 'managing data in Excel, preparing monthly reports, serving customers' : 'mengolah data di Microsoft Excel, menyusun laporan bulanan, melayani pelanggan',
          hint: en ? 'Write them as activities, they become one sentence in the letter.' : 'Tulis sebagai kegiatan. Semuanya akan dirangkai menjadi satu kalimat di surat.' }) +
        '<div class="grid3" data-jenis-only="pengalaman"' + (st.jenis === 'pengalaman' ? '' : ' hidden') + '>' +
        field('lama', 'Lama pengalaman', { ph: en ? '3 years' : '3 tahun' }) + field('jabatanLalu', 'Jabatan terakhir') + field('instansiLalu', 'Perusahaan terakhir') + '</div>' +
        autoField('perihal', 'Perihal') + autoField('pembuka', 'Paragraf pembuka', 3) + autoField('isi', 'Paragraf isi', 5) + autoField('penutup', 'Paragraf penutup', 3), open.isi !== false) +
      sec('lampiran', 'Lampiran',
        field('lampiran', 'Daftar lampiran', { area: true, rows: 5, hint: 'Satu baris untuk satu berkas. Kosongkan bila tidak ada lampiran.' }) +
        '<div class="paket" aria-label="Tambah cepat">' + PAKET[st.bahasa].map(function (x) { return '<button type="button" data-paket="' + esc(x) + '">+ ' + esc(x) + '</button>'; }).join('') + '</div>', open.lampiran) +
      sec('ttd', 'Tanda tangan', ttdHTML(), open.ttd);
  }

  root.innerHTML =
    '<div class="app-bar">' +
    '<div class="grp"><span class="lbl">Bahasa</span>' + seg('bahasa', [['id', 'Indonesia'], ['en', 'English']], st.bahasa, 'Bahasa surat') + '</div>' +
    '<div class="grp"><span class="lbl">Huruf</span>' + seg('huruf', HURUF, st.tpl, 'Gaya huruf') + '</div>' +
    '<label class="check"><input type="checkbox" data-rata' + (st.rata ? ' checked' : '') + '> Rata kiri-kanan</label>' +
    '<div class="acts"><button type="button" class="btn btn-primary btn-dl" data-act="pdf">' + IC.dl + 'Unduh PDF</button>' +
    '<details class="menu"><summary class="btn btn-ghost" aria-label="Menu lainnya">' + IC.more + '<span>Lainnya</span></summary><div class="menu-list">' +
    '<button type="button" data-act="teks">' + IC.copy + 'Salin surat sebagai teks</button>' +
    '<button type="button" data-act="contoh">Isi dengan contoh</button><hr>' +
    '<button type="button" class="danger" data-act="kosongkan">' + IC.trash + 'Hapus semua isi surat</button></div></details></div></div>' +
    '<div class="app-tabs"><div class="seg" role="group" aria-label="Tampilan"><button type="button" data-tab="isi" aria-pressed="true">Isi data</button><button type="button" data-tab="lihat" aria-pressed="false">Pratinjau</button></div></div>' +
    '<form class="app-form" novalidate autocomplete="on" onsubmit="return false"></form>' +
    '<aside class="app-preview" aria-label="Pratinjau surat"><div class="prev-meta"><span data-pages></span><span data-status role="status">Tersimpan di perangkat ini</span></div>' +
    '<div class="sheets" data-sheets></div><div data-done></div>' +
    '<div class="cek email-out"><h2>Melamar lewat email?</h2>' +
    '<label class="fld"><span>Subjek</span><input type="text" readonly data-email-subj></label>' +
    '<label class="fld"><span>Isi email</span><textarea readonly data-email-body rows="12"></textarea></label>' +
    '<div class="cta"><button type="button" class="btn btn-ghost btn-sm" data-act="salin-subjek">' + IC.copy + 'Salin subjek</button><button type="button" class="btn btn-ghost btn-sm" data-act="salin-email">' + IC.copy + 'Salin isi email</button>' +
    '<a class="btn btn-ghost btn-sm" data-mailto href="mailto:">' + IC.mail + 'Buka aplikasi email</a></div>' +
    '<small class="hint">Lampirkan CV dan surat lamaran dalam bentuk PDF. Lihat juga <a href="' + C.BASE + 'panduan/contoh-email-lamaran-kerja/">contoh email lamaran kerja</a>.</small></div></aside>' +
    '<div class="mobile-bar"><button type="button" class="btn btn-ghost" data-tab-toggle>Lihat pratinjau</button><button type="button" class="btn btn-primary" data-act="pdf">' + IC.dl + 'Unduh PDF</button></div>';
  root.classList.add('app');
  root.setAttribute('data-tab', 'isi');
  var form = null;
  form = root.querySelector('.app-form');
  var sheets = root.querySelector('[data-sheets]'), pagesEl = root.querySelector('[data-pages]'), statusEl = root.querySelector('[data-status]'), doneEl = root.querySelector('[data-done]');
  var subjEl = root.querySelector('[data-email-subj]'), bodyEl = root.querySelector('[data-email-body]'), mailEl = root.querySelector('[data-mailto]');

  function renderForm() { form.innerHTML = formHTML(); }
  function renderBar() {
    C.$$('[data-bahasa]', root).forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.bahasa === st.bahasa)); });
    C.$$('[data-huruf]', root).forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.huruf === st.tpl)); });
    root.querySelector('[data-rata]').checked = !!st.rata;
  }
  function refreshAuto() {
    var e = eff();
    PARTS.forEach(function (k) {
      var el = form.querySelector('[name="' + k + '"]');
      if (el && !st.manual[k] && document.activeElement !== el) el.value = e[k];
      var n = form.querySelector('[data-note="' + k + '"]');
      if (n) n.innerHTML = noteHTML(k);
    });
  }
  var saveLater = C.debounce(function () {
    var ok = C.store.set(KEY, st);
    statusEl.textContent = ok ? 'Tersimpan di perangkat ini' : 'Gagal menyimpan. Memori browser mungkin penuh.';
  }, 350);
  function renderPreview() {
    var e = eff(), res = E.layoutSurat(e);
    C.renderSheets(sheets, res, 'Pratinjau surat lamaran');
    pagesEl.innerHTML = '<b>' + res.pages.length + '</b> halaman A4' + (res.pages.length > 1 ? ' — usahakan cukup satu halaman' : '');
    var m = C.emailSurat(e);
    subjEl.value = m.subjek; bodyEl.value = m.badan;
    mailEl.href = 'mailto:?subject=' + encodeURIComponent(m.subjek) + '&body=' + encodeURIComponent(m.badan);
  }
  var previewLater = C.debounce(renderPreview, 130);
  function changed(now) { statusEl.textContent = 'Menyimpan…'; saveLater(); refreshAuto(); if (now) renderPreview(); else previewLater(); }
  function closeMenus() { C.$$('.menu[open]', root).forEach(function (m) { m.open = false; }); }
  function setTab(t) {
    root.setAttribute('data-tab', t);
    C.$$('[data-tab]', root).forEach(function (b) { if (b !== root) b.setAttribute('aria-pressed', String(b.dataset.tab === t)); });
    root.querySelector('[data-tab-toggle]').textContent = t === 'isi' ? 'Lihat pratinjau' : 'Kembali mengisi';
    // Bilah tab menempel (sticky), jadi posisinya selalu posisi tempel. Gulir ke awal panel yang baru dibuka.
    var tabs = root.querySelector('.app-tabs'), panel = root.querySelector(t === 'isi' ? '.app-form' : '.app-preview');
    if (tabs && panel && getComputedStyle(tabs).display !== 'none') {
      var y = panel.getBoundingClientRect().top + window.scrollY - (parseFloat(getComputedStyle(tabs).top) || 0) - tabs.offsetHeight - 8;
      if (window.scrollY > y) window.scrollTo({ top: Math.max(0, y) });
    }
  }
  function apply(next, pesan) {
    undo = JSON.stringify(st);
    st = normal(next); C.store.set(KEY, st); renderBar(); renderForm(); renderPreview(); doneEl.innerHTML = '';
    if (pesan) C.toast(pesan, { label: 'Urungkan', fn: function () { st = normal(JSON.parse(undo)); C.store.set(KEY, st); renderBar(); renderForm(); renderPreview(); } });
  }
  async function unduh() {
    var btns = C.$$('[data-act="pdf"]', root);
    btns.forEach(function (b) { b.disabled = true; });
    try {
      var res = E.layoutSurat(eff()), blob = await C.makePDF(res), name = C.namaFile('Surat_Lamaran', st.data.nama, 'pdf');
      C.download(blob, name);
      doneEl.innerHTML = '<div class="done-box"><p><b>' + esc(name) + '</b> sudah diunduh (' + C.kb(blob.size) + ').</p>' +
        '<p>Mau menyatukan surat, CV, dan berkas lain dalam satu PDF? Pakai <a href="' + C.ALATKU + 'gabung-pdf.html" target="_blank" rel="noopener">gabung PDF</a> di Alatku.</p>' +
        '<p>CVku gratis untuk semua. Kalau membantu, <a href="' + C.SAWERIA + '" target="_blank" rel="noopener">dukung lewat Saweria</a>.</p></div>';
      C.toast(name + ' sudah diunduh.');
    } catch (e) { C.toast('PDF gagal dibuat. Periksa koneksi lalu coba lagi.'); if (window.console) console.error(e); }
    btns.forEach(function (b) { b.disabled = false; });
  }

  root.addEventListener('click', function (ev) {
    var t = ev.target.closest('button');
    if (!t || !root.contains(t)) return;
    if (t.dataset.bahasa) {
      var lama = st.bahasa; st.bahasa = t.dataset.bahasa;
      if (lama !== st.bahasa && st.lampiran.trim() === C.LAMPIRAN[lama]) st.lampiran = C.LAMPIRAN[st.bahasa];
      renderBar(); renderForm(); changed(true); return;
    }
    if (t.dataset.huruf) { st.tpl = t.dataset.huruf; renderBar(); changed(true); return; }
    if (t.dataset.jenis) {
      st.jenis = t.dataset.jenis;
      C.$$('[data-jenis]', form).forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.jenis === st.jenis)); });
      form.querySelector('[data-jenis-only]').hidden = st.jenis !== 'pengalaman';
      changed(true); return;
    }
    if (t.dataset.reset) { st.manual[t.dataset.reset] = false; changed(true); return; }
    if (t.dataset.paket) {
      var ls = st.lampiran.split('\n').map(function (x) { return x.trim(); }).filter(Boolean);
      if (ls.indexOf(t.dataset.paket) < 0) ls.push(t.dataset.paket);
      st.lampiran = ls.join('\n'); form.querySelector('[name="lampiran"]').value = st.lampiran; changed(); return;
    }
    if (t.hasAttribute('data-tab-toggle')) { setTab(root.getAttribute('data-tab') === 'isi' ? 'lihat' : 'isi'); return; }
    if (t.dataset.tab) { setTab(t.dataset.tab); return; }
    var act = t.dataset.act;
    if (act === 'pdf') { closeMenus(); unduh(); }
    else if (act === 'teks') { closeMenus(); C.copy(E.textSurat(eff())); }
    else if (act === 'salin-subjek') C.copy(subjEl.value);
    else if (act === 'salin-email') C.copy(bodyEl.value);
    else if (act === 'ambil') {
      undo = JSON.stringify(st);
      if (dariCV(C.store.get('cvku.cv', null), true)) { renderForm(); changed(true); C.toast('Data diambil dari CV.', { label: 'Urungkan', fn: function () { st = normal(JSON.parse(undo)); renderForm(); changed(true); } }); }
    } else if (act === 'contoh') {
      closeMenus();
      if (E.oneLine(st.perusahaan) && !window.confirm('Isi surat yang sekarang akan diganti dengan contoh. Lanjutkan?')) return;
      var c = JSON.parse(JSON.stringify(C.CONTOH_SURAT)); c.tanggal = today();
      apply(c, 'Contoh dimuat. Ganti isinya dengan datamu sendiri.');
    } else if (act === 'kosongkan') {
      closeMenus();
      if (!window.confirm('Hapus semua isi surat dari perangkat ini?')) return;
      apply(C.SURAT_KOSONG(), 'Isi surat dihapus.');
    } else if (act === 'ttd-del') { st.ttd = null; renderForm(); changed(true); }
  });
  form.addEventListener('input', function (ev) {
    var el = ev.target, name = el.name;
    if (!name || el.type === 'checkbox' || el.type === 'file') return;
    var ks = name.split('.');
    if (ks.length === 2) st[ks[0]][ks[1]] = el.value; else st[name] = el.value;
    if (el.hasAttribute('data-auto')) { st.manual[name] = true; var n = form.querySelector('[data-note="' + name + '"]'); if (n) n.innerHTML = noteHTML(name); }
    changed();
  });
  root.addEventListener('change', function (ev) {
    var el = ev.target;
    if (el.name === 'dataDiri') { st.dataDiri = el.checked; changed(true); }
    else if (el.hasAttribute('data-rata')) { st.rata = el.checked; changed(true); }
    else if (el.dataset.file === 'ttd' && el.files[0]) {
      C.gambarDariFile(el.files[0], 'ttd').then(function (img) { st.ttd = img; renderForm(); changed(true); }, function (e) { C.toast(e.message); });
    }
  });
  document.addEventListener('click', function (ev) { if (!ev.target.closest('.menu')) closeMenus(); });
  function simpanSekarang() { C.store.set(KEY, st); }
  window.addEventListener('pagehide', simpanSekarang);
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') simpanSekarang(); });

  if (new URLSearchParams(location.search).get('contoh') === '1') {
    if (!E.oneLine(st.perusahaan) || window.confirm('Ganti isi surat yang tersimpan dengan contoh?')) { var c0 = JSON.parse(JSON.stringify(C.CONTOH_SURAT)); c0.tanggal = today(); st = normal(c0); C.store.set(KEY, st); }
    history.replaceState(null, '', location.pathname);
  }
  renderBar();
  renderForm();
  renderPreview();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(renderPreview);
  setTimeout(function () { ['carlito-400', 'carlito-700'].forEach(function (f) { C.loadFont(f).catch(function () {}); }); }, 2500);
})();
