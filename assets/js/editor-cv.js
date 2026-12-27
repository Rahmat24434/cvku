/* CVku: editor CV. Isi tersimpan otomatis di perangkat ini (localStorage), tidak dikirim ke server. */
(function () {
  'use strict';
  var C = window.CVK, E = window.CVE, esc = C.esc;
  var root = document.getElementById('app-cv');
  if (!root) return;
  var KEY = 'cvku.cv';

  var I = function (p, fill) { return '<svg viewBox="0 0 24 24" fill="' + (fill ? 'currentColor' : 'none') + '" stroke="' + (fill ? 'none' : 'currentColor') + '" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + '</svg>'; };
  var IC = {
    plus: I('<path d="M12 5v14M5 12h14"/>'), up: I('<path d="M6 15l6-6 6 6"/>'), down: I('<path d="M6 9l6 6 6-6"/>'),
    trash: I('<path d="M4 7h16M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13"/>'),
    eye: I('<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'),
    eyeOff: I('<path d="M3 3l18 18"/><path d="M10.6 5.1A10.8 10.8 0 0 1 12 5c6.4 0 10 7 10 7a17.4 17.4 0 0 1-3.2 4.2M6.6 6.6C3.7 8.4 2 12 2 12s3.6 7 10 7c1.8 0 3.4-.5 4.7-1.3"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/>'),
    dl: I('<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>'), more: I('<circle cx="5" cy="12" r="1.7"/><circle cx="12" cy="12" r="1.7"/><circle cx="19" cy="12" r="1.7"/>', true),
    copy: I('<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>'),
    print: I('<path d="M7 9V3.5h10V9M7 17H4v-7.5h16V17h-3"/><path d="M7 14h10v6.5H7z"/>'), save: I('<path d="M12 3v11M7.5 9.5L12 14l4.5-4.5"/><path d="M4 16v4h16v-4"/>'),
    upload: I('<path d="M12 20V9M7.5 13.5L12 9l4.5 4.5"/><path d="M4 8V4h16v4"/>'), user: I('<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>'),
    file: I('<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 12h6M9 16h6"/>')
  };
  var SEC = {
    ringkasan: { judul: 'Ringkasan profil' },
    pengalaman: { judul: 'Pengalaman kerja', tambah: 'Tambah pengalaman', baru: function () { return { jabatan: '', instansi: '', kota: '', mulai: '', selesai: '', kini: false, poin: '' }; } },
    pendidikan: { judul: 'Pendidikan', tambah: 'Tambah pendidikan', baru: function () { return { gelar: '', institusi: '', kota: '', mulai: '', selesai: '', kini: false, nilai: '', poin: '' }; } },
    keahlian: { judul: 'Keahlian' },
    sertifikasi: { judul: 'Sertifikasi dan pelatihan', tambah: 'Tambah sertifikat', baru: function () { return { nama: '', penerbit: '', tahun: '' }; } },
    organisasi: { judul: 'Organisasi dan kegiatan', tambah: 'Tambah kegiatan', baru: function () { return { peran: '', nama: '', kota: '', mulai: '', selesai: '', kini: false, poin: '' }; } },
    tambahan: { judul: 'Bagian tambahan', tambah: 'Tambah bagian', baru: function () { return { judul: '', isi: '' }; } }
  };
  var LIST = ['pengalaman', 'pendidikan', 'sertifikasi', 'organisasi', 'tambahan'];
  var TPLS = [['ats', 'ATS'], ['modern', 'Modern'], ['klasik', 'Klasik + foto']];
  var TPL_HINT = {
    ats: 'ATS: paling polos dan aman untuk portal lowongan seperti Jobstreet, LinkedIn, atau situs karier perusahaan.',
    modern: 'Modern: warna aksen dan huruf yang lebih segar, tetap satu kolom agar mudah dibaca sistem ATS.',
    klasik: 'Klasik: huruf berkait dan foto 3×4, cocok untuk lowongan yang meminta CV berfoto.'
  };
  var NAMA_WARNA = { '#1F3A5F': 'biru tua', '#0F6466': 'hijau toska', '#7A1F2B': 'merah marun', '#4338A8': 'ungu', '#2B2B2B': 'hitam' };
  var BLN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

  // ---------- data ----------
  function normal(d) {
    var b = C.CV_KOSONG();
    if (!d || typeof d !== 'object') return b;
    var o = {};
    Object.keys(b).forEach(function (k) { o[k] = d[k] === undefined ? b[k] : d[k]; });
    o.profil = {};
    Object.keys(b.profil).forEach(function (k) { var v = (d.profil || {})[k]; o.profil[k] = typeof v === 'string' ? v : ''; });
    LIST.forEach(function (k) {
      var base = SEC[k].baru();
      o[k] = (Array.isArray(o[k]) ? o[k] : []).filter(function (x) { return x && typeof x === 'object'; }).map(function (x) {
        var e = {};
        Object.keys(base).forEach(function (f) { e[f] = typeof base[f] === 'boolean' ? !!x[f] : (x[f] == null ? '' : String(x[f])); });
        return e;
      });
    });
    ['ringkasan', 'keahlian'].forEach(function (k) { if (typeof o[k] !== 'string') o[k] = ''; });
    var ur = Array.isArray(o.urutan) ? o.urutan.filter(function (k) { return E.URUTAN.indexOf(k) >= 0; }) : [];
    E.URUTAN.forEach(function (k) { if (ur.indexOf(k) < 0) ur.push(k); });
    o.urutan = ur.filter(function (k, i) { return ur.indexOf(k) === i; });
    o.sembunyi = o.sembunyi && typeof o.sembunyi === 'object' ? o.sembunyi : {};
    if (!TPLS.some(function (t) { return t[0] === o.tpl; })) o.tpl = 'ats';
    if (!/^#[0-9a-f]{6}$/i.test(o.warna || '')) o.warna = E.WARNA[0];
    o.bahasa = o.bahasa === 'en' ? 'en' : 'id';
    if (!(o.foto && typeof o.foto.src === 'string' && /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(o.foto.src))) o.foto = null;
    return o;
  }
  function kosong(cv) { return !E.oneLine(cv.profil.nama) && !E.oneLine(cv.ringkasan) && !cv.pengalaman.some(function (e) { return E.oneLine(e.jabatan); }); }
  var st = normal(C.store.get(KEY, null));
  var open = { profil: true, ringkasan: true, pengalaman: true, pendidikan: true, keahlian: true };
  var undo = null;
  function snapshot() { undo = JSON.stringify(st); }

  // ---------- HTML ----------
  function getP(path) { return path.split('.').reduce(function (o, k) { return o == null ? undefined : o[k]; }, st); }
  function setP(path, v) { var ks = path.split('.'), o = st; for (var i = 0; i < ks.length - 1; i++) o = o[ks[i]]; o[ks[ks.length - 1]] = v; }
  function idOf(path) { return 'f-' + path.replace(/\./g, '-'); }
  function field(path, label, o) {
    o = o || {};
    var v = getP(path), id = idOf(path);
    v = v == null ? '' : v;
    var attrs = ' id="' + id + '" name="' + path + '"' + (o.ph ? ' placeholder="' + esc(o.ph) + '"' : '') + (o.ac ? ' autocomplete="' + o.ac + '"' : '') + (o.im ? ' inputmode="' + o.im + '"' : '') + (o.max ? ' maxlength="' + o.max + '"' : '');
    var inp = o.area ? '<textarea' + attrs + ' rows="' + (o.rows || 4) + '">' + esc(v) + '</textarea>' : '<input type="' + (o.type || 'text') + '"' + attrs + ' value="' + esc(v) + '">';
    return '<label class="fld' + (o.cls ? ' ' + o.cls : '') + '" for="' + id + '"><span>' + label + (o.opsional ? ' <span class="opt">(opsional)</span>' : '') + '</span>' + inp + (o.hint ? '<small>' + o.hint + '</small>' : '') + '</label>';
  }
  function ymField(path, label, disabled) {
    var v = String(getP(path) || ''), m = /^(\d{4})(?:-(\d{2}))?$/.exec(v), y = m ? m[1] : '', mo = m && m[2] ? m[2] : '';
    var now = new Date().getFullYear(), yrs = '<option value="">Tahun</option>', id = idOf(path);
    for (var t = now + 6; t >= 1960; t--) yrs += '<option' + (String(t) === y ? ' selected' : '') + '>' + t + '</option>';
    var mos = '<option value="">Bulan</option>' + BLN.map(function (b, i) { var k = ('0' + (i + 1)).slice(-2); return '<option value="' + k + '"' + (k === mo ? ' selected' : '') + '>' + b + '</option>'; }).join('');
    var dis = disabled ? ' disabled' : '';
    return '<div class="fld"><span class="lbl" id="' + id + '-l">' + label + '</span><div class="ym" role="group" aria-labelledby="' + id + '-l"><select data-ym="' + path + '" data-part="m" aria-label="' + label + ', bulan"' + dis + '>' + mos +
      '</select><select data-ym="' + path + '" data-part="y" aria-label="' + label + ', tahun"' + dis + '>' + yrs + '</select></div></div>';
  }
  function check(path, label) { return '<label class="check"><input type="checkbox" name="' + path + '"' + (getP(path) ? ' checked' : '') + '> ' + label + '</label>'; }
  function mini(act, sec, label, icon, disabled, i) {
    return '<button type="button" class="mini" data-act="' + act + '" data-sec="' + sec + '"' + (i != null ? ' data-i="' + i + '"' : '') + ' aria-label="' + esc(label) + '" title="' + esc(label) + '"' + (disabled ? ' disabled' : '') + '>' + icon + '</button>';
  }
  var ENTRY = {
    pengalaman: function (e, i) {
      var p = 'pengalaman.' + i + '.';
      return field(p + 'jabatan', 'Jabatan atau posisi', { ph: 'Contoh: Staf Administrasi' }) +
        '<div class="grid2">' + field(p + 'instansi', 'Perusahaan atau instansi') + field(p + 'kota', 'Kota', { opsional: true }) + '</div>' +
        '<div class="grid2">' + ymField(p + 'mulai', 'Mulai') + ymField(p + 'selesai', 'Selesai', e.kini) + '</div>' + check(p + 'kini', 'Masih bekerja di sini') +
        field(p + 'poin', 'Tugas dan pencapaian', { area: true, rows: 4, ph: 'Satu baris untuk satu poin, diawali kata kerja. Contoh: Menyusun laporan keuangan bulanan untuk tiga cabang.', hint: 'Sebutkan hasil yang terukur bila ada: jumlah, persentase, atau waktu.' });
    },
    pendidikan: function (e, i) {
      var p = 'pendidikan.' + i + '.';
      return field(p + 'gelar', 'Jenjang dan jurusan', { ph: 'Contoh: S1 Akuntansi atau SMK Akuntansi' }) +
        '<div class="grid2">' + field(p + 'institusi', 'Nama kampus atau sekolah') + field(p + 'kota', 'Kota', { opsional: true }) + '</div>' +
        '<div class="grid2">' + ymField(p + 'mulai', 'Masuk') + ymField(p + 'selesai', 'Lulus', e.kini) + '</div>' + check(p + 'kini', 'Masih kuliah atau sekolah') +
        field(p + 'nilai', 'Nilai', { opsional: true, ph: 'Contoh: IPK 3,62/4,00', max: 40 }) +
        field(p + 'poin', 'Keterangan', { opsional: true, area: true, rows: 2, ph: 'Contoh: Skripsi tentang pengendalian kas UMKM, penerima beasiswa prestasi.' });
    },
    sertifikasi: function (e, i) {
      var p = 'sertifikasi.' + i + '.';
      return field(p + 'nama', 'Nama sertifikat atau pelatihan') + '<div class="grid2">' + field(p + 'penerbit', 'Penyelenggara', { opsional: true }) + field(p + 'tahun', 'Tahun', { opsional: true, im: 'numeric', max: 12 }) + '</div>';
    },
    organisasi: function (e, i) {
      var p = 'organisasi.' + i + '.';
      return field(p + 'peran', 'Peran', { ph: 'Contoh: Ketua divisi acara' }) + '<div class="grid2">' + field(p + 'nama', 'Organisasi atau kegiatan') + field(p + 'kota', 'Kota', { opsional: true }) + '</div>' +
        '<div class="grid2">' + ymField(p + 'mulai', 'Mulai') + ymField(p + 'selesai', 'Selesai', e.kini) + '</div>' + check(p + 'kini', 'Masih aktif') +
        field(p + 'poin', 'Kegiatan dan hasil', { area: true, rows: 3, opsional: true, ph: 'Satu baris untuk satu poin.' });
    },
    tambahan: function (e, i) {
      var p = 'tambahan.' + i + '.';
      return field(p + 'judul', 'Judul bagian', { ph: 'Contoh: Prestasi, Proyek, Bahasa, atau Publikasi' }) + field(p + 'isi', 'Isi', { area: true, rows: 3, ph: 'Satu baris untuk satu poin.' });
    }
  };
  function entryTitle(key, e, i) {
    var t = key === 'pengalaman' ? e.jabatan : key === 'pendidikan' ? e.gelar || e.institusi : key === 'sertifikasi' ? e.nama : key === 'organisasi' ? e.peran || e.nama : e.judul;
    return E.oneLine(t) || (SEC[key].judul.split(' ')[0] + ' ' + (i + 1));
  }
  function entryHTML(key, e, i) {
    var n = st[key].length;
    return '<fieldset class="entry" data-sec="' + key + '" data-i="' + i + '"><legend class="sr">' + esc(SEC[key].judul) + ' ' + (i + 1) + '</legend><div class="entry-head"><b data-title>' + esc(entryTitle(key, e, i)) + '</b>' +
      mini('up', key, 'Naikkan', IC.up, i === 0, i) + mini('down', key, 'Turunkan', IC.down, i === n - 1, i) + mini('del', key, 'Hapus ' + entryTitle(key, e, i), IC.trash, false, i) + '</div>' + ENTRY[key](e, i) + '</fieldset>';
  }
  function secHTML(key, idx, total) {
    var s = SEC[key], hidden = !!st.sembunyi[key], body;
    if (key === 'ringkasan') {
      body = field('ringkasan', 'Ringkasan', { area: true, rows: 5, ph: 'Dua sampai empat kalimat: siapa kamu, keahlian utama, dan apa yang bisa kamu berikan untuk posisi ini.' }) + '<small class="hint" data-count></small>';
    } else if (key === 'keahlian') {
      body = field('keahlian', 'Daftar keahlian', { area: true, rows: 4, ph: 'Teknis: Microsoft Excel, Canva\nBahasa: Indonesia, Inggris (aktif)', hint: 'Satu baris untuk satu kelompok. Pakai titik dua agar labelnya tercetak tebal, misalnya "Teknis: Excel, Canva".' });
    } else {
      body = st[key].map(function (e, i) { return entryHTML(key, e, i); }).join('') +
        '<button type="button" class="btn btn-ghost btn-sm add" data-act="add" data-sec="' + key + '">' + IC.plus + s.tambah + '</button>';
    }
    var n = s.tambah ? ' <span class="sec-n">' + st[key].length + '</span>' : '';
    return '<details class="sec' + (hidden ? ' is-hidden' : '') + '" data-sec="' + key + '"' + (open[key] ? ' open' : '') + '><summary><span class="sec-t">' + s.judul + n + '</span><span class="sec-tools">' +
      mini('sec-up', key, 'Naikkan bagian ' + s.judul, IC.up, idx === 0) + mini('sec-down', key, 'Turunkan bagian ' + s.judul, IC.down, idx === total - 1) +
      mini('sec-hide', key, (hidden ? 'Tampilkan' : 'Sembunyikan') + ' bagian ' + s.judul + ' di CV', hidden ? IC.eyeOff : IC.eye) + '</span></summary><div class="sec-body">' + body + '</div></details>';
  }
  function fotoHTML() {
    var f = st.foto;
    return '<div class="fld"><span class="lbl">Foto <span class="opt">(opsional)</span></span><div class="foto-box">' +
      (f ? '<img src="' + esc(f.src) + '" alt="Foto yang dipilih">' : '<span class="foto-ph">' + IC.user + '</span>') +
      '<div><label class="btn btn-ghost btn-sm" for="foto-in">' + (f ? 'Ganti foto' : 'Pilih foto') + '</label><input id="foto-in" class="sr" type="file" accept="image/*" data-file="foto">' +
      (f ? ' <button type="button" class="btn btn-quiet btn-sm" data-act="foto-del">Hapus foto</button>' : '') +
      '<small class="hint" style="display:block;margin-top:6px">Foto hanya tampil di template Klasik dan otomatis dipotong ke rasio 3×4. ' +
      'Perlu pas foto berlatar merah atau biru? Ganti latarnya dulu di <a href="https://urusanku.id/pasfotoku/" target="_blank" rel="noopener">PasFotoku</a>.</small></div></div></div>';
  }
  function profilHTML() {
    return '<details class="sec" data-sec="profil"' + (open.profil ? ' open' : '') + '><summary><span class="sec-t">Data diri</span></summary><div class="sec-body">' +
      field('profil.nama', 'Nama lengkap', { ac: 'name', ph: 'Contoh: Nadia Putri Rahmawati' }) +
      field('profil.posisi', 'Posisi yang dilamar atau profesi', { ph: 'Contoh: Staf Administrasi Keuangan', hint: 'Samakan dengan judul di iklan lowongan agar mudah dicocokkan.' }) +
      '<div class="grid2">' + field('profil.email', 'Email', { type: 'email', ac: 'email', im: 'email', ph: 'nama@email.com' }) +
      field('profil.telp', 'Nomor HP atau WhatsApp', { type: 'tel', ac: 'tel', im: 'tel', ph: '08xx-xxxx-xxxx' }) + '</div>' +
      field('profil.kota', 'Kota domisili', { ac: 'address-level2', ph: 'Contoh: Banjarmasin, Kalimantan Selatan', hint: 'Cukup kota dan provinsi. Alamat lengkap tidak perlu ditulis di CV.' }) +
      '<div class="grid2">' + field('profil.tautan1', 'LinkedIn atau portofolio', { opsional: true, im: 'url', ac: 'url', ph: 'linkedin.com/in/namakamu' }) +
      field('profil.tautan2', 'Tautan lain', { opsional: true, im: 'url', ph: 'github.com/namakamu' }) + '</div>' +
      '<div class="grid2">' + field('profil.tempatLahir', 'Tempat lahir', { opsional: true }) + field('profil.tglLahir', 'Tanggal lahir', { opsional: true, type: 'date' }) + '</div>' +
      '<small class="hint">Isi tempat dan tanggal lahir hanya bila lowongan memintanya.</small>' + fotoHTML() + '</div></details>';
  }
  function menuHTML() {
    return '<details class="menu"><summary class="btn btn-ghost" aria-label="Menu lainnya">' + IC.more + '<span>Lainnya</span></summary><div class="menu-list">' +
      '<button type="button" data-act="teks">' + IC.copy + 'Salin CV sebagai teks</button>' +
      '<button type="button" data-act="cetak">' + IC.print + 'Cetak</button>' +
      '<a class="btn btn-quiet" style="justify-content:flex-start" href="' + C.BASE + 'surat-lamaran/">' + IC.file + 'Buat surat lamaran dari CV ini</a><hr>' +
      '<button type="button" data-act="contoh" data-k="fresh">Isi dengan contoh fresh graduate</button>' +
      '<button type="button" data-act="contoh" data-k="pengalaman">Isi dengan contoh berpengalaman</button><hr>' +
      '<button type="button" data-act="backup">' + IC.save + 'Cadangkan isi CV (.json)</button>' +
      '<label for="impor-in">' + IC.upload + 'Pulihkan dari cadangan</label><input id="impor-in" class="sr" type="file" accept="application/json,.json" data-file="impor"><hr>' +
      '<button type="button" class="danger" data-act="kosongkan">' + IC.trash + 'Hapus semua isi CV</button></div></details>';
  }
  function barHTML() {
    return '<div class="app-bar">' +
      '<div class="grp"><span class="lbl" id="l-tpl">Template</span><div class="seg" role="group" aria-labelledby="l-tpl">' +
      TPLS.map(function (t) { return '<button type="button" data-tpl="' + t[0] + '" aria-pressed="' + (st.tpl === t[0]) + '">' + t[1] + '</button>'; }).join('') + '</div></div>' +
      '<div class="grp" data-warna-grp' + (st.tpl === 'ats' ? ' hidden' : '') + '><span class="lbl" id="l-w">Warna</span><div class="swatches" role="group" aria-labelledby="l-w">' +
      E.WARNA.map(function (w) { return '<button type="button" class="swatch" data-warna="' + w + '" style="background:' + w + '" aria-label="Warna ' + NAMA_WARNA[w] + '" aria-pressed="' + (st.warna === w) + '"></button>'; }).join('') + '</div></div>' +
      '<div class="grp"><span class="lbl" id="l-b">Judul bagian</span><div class="seg" role="group" aria-labelledby="l-b"><button type="button" data-bahasa="id" aria-pressed="' + (st.bahasa !== 'en') +
      '">Indonesia</button><button type="button" data-bahasa="en" aria-pressed="' + (st.bahasa === 'en') + '">English</button></div></div>' +
      '<div class="acts"><button type="button" class="btn btn-primary btn-dl" data-act="pdf">' + IC.dl + 'Unduh PDF</button>' + menuHTML() + '</div>' +
      '<p class="tpl-hint" data-tpl-hint>' + TPL_HINT[st.tpl] + '</p></div>';
  }

  root.innerHTML = barHTML() +
    '<div class="app-tabs"><div class="seg" role="group" aria-label="Tampilan"><button type="button" data-tab="isi" aria-pressed="true">Isi data</button><button type="button" data-tab="lihat" aria-pressed="false">Pratinjau</button></div></div>' +
    '<form class="app-form" novalidate autocomplete="on" onsubmit="return false"></form>' +
    '<aside class="app-preview" aria-label="Pratinjau CV"><div class="prev-meta"><span data-pages></span><span data-status role="status">Tersimpan di perangkat ini</span></div>' +
    '<div class="sheets" data-sheets></div><div data-done></div><div class="cek" data-cek></div></aside>' +
    '<div class="mobile-bar"><button type="button" class="btn btn-ghost" data-tab-toggle>Lihat pratinjau</button><button type="button" class="btn btn-primary" data-act="pdf">' + IC.dl + 'Unduh PDF</button></div>';
  root.classList.add('app');
  root.setAttribute('data-tab', 'isi');
  var form = root.querySelector('.app-form'), sheets = root.querySelector('[data-sheets]'), pagesEl = root.querySelector('[data-pages]');
  var statusEl = root.querySelector('[data-status]'), cekEl = root.querySelector('[data-cek]'), doneEl = root.querySelector('[data-done]');

  function renderForm() {
    var html = profilHTML(), ur = st.urutan;
    ur.forEach(function (k, i) { html += secHTML(k, i, ur.length); });
    form.innerHTML = html;
    updCount();
  }
  function renderBar() {
    C.$$('[data-tpl]', root).forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.tpl === st.tpl)); });
    C.$$('[data-warna]', root).forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.warna === st.warna)); });
    C.$$('[data-bahasa]', root).forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.bahasa === st.bahasa)); });
    root.querySelector('[data-warna-grp]').hidden = st.tpl === 'ats';
    root.querySelector('[data-tpl-hint]').textContent = TPL_HINT[st.tpl];
  }
  function updCount() {
    var el = form.querySelector('[data-count]');
    if (!el) return;
    var t = st.ringkasan.trim(), kal = t ? (t.match(/[^.!?]+(?:[.!?]+|$)/g) || []).filter(function (x) { return x.trim().length > 2; }).length : 0;
    var kata = t ? t.split(/\s+/).length : 0;
    el.textContent = kata ? kal + ' kalimat, ' + kata + ' kata. Yang ideal 2–4 kalimat.' : '';
  }

  // ---------- simpan & pratinjau ----------
  var saveLater = C.debounce(function () {
    var ok = C.store.set(KEY, st);
    statusEl.textContent = ok ? 'Tersimpan di perangkat ini' : 'Gagal menyimpan. Memori browser mungkin penuh.';
  }, 350);
  var lastRes = null;
  function renderPreview() {
    lastRes = E.layoutCV(st);
    C.renderSheets(sheets, lastRes, 'Pratinjau CV');
    pagesEl.innerHTML = '<b>' + lastRes.pages.length + '</b> halaman A4';
    renderCek();
  }
  var previewLater = C.debounce(renderPreview, 130);
  function changed(now) {
    statusEl.textContent = 'Menyimpan…';
    saveLater();
    if (now) renderPreview(); else previewLater();
  }
  function renderCek() {
    var p = st.profil, items = [], ol = E.oneLine;
    items.push([!!(ol(p.nama) && ol(p.email) && ol(p.telp)), 'Nama, email, dan nomor HP sudah diisi.']);
    if (ol(p.email) && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(p.email.trim())) items.push([false, 'Periksa lagi penulisan alamat email.']);
    var t = st.ringkasan.trim(), kal = t ? (t.match(/[^.!?]+(?:[.!?]+|$)/g) || []).filter(function (x) { return x.trim().length > 2; }).length : 0;
    items.push([kal >= 2 && kal <= 5, 'Ringkasan profil berisi 2–5 kalimat.' + (kal ? ' Sekarang ' + kal + ' kalimat.' : '')]);
    var peng = st.pengalaman.filter(function (e) { return ol(e.jabatan) || ol(e.instansi); });
    var ada = peng.length + st.organisasi.filter(function (e) { return ol(e.peran) || ol(e.nama); }).length + st.pendidikan.filter(function (e) { return ol(e.gelar) || ol(e.institusi); }).length;
    items.push([ada > 0, 'Ada pendidikan, pengalaman, atau kegiatan yang diisi.']);
    if (peng.length) items.push([peng.every(function (e) { return (ol(e.mulai) || ol(e.selesai) || e.kini) && E.lines(e.poin).length; }), 'Setiap pengalaman punya periode dan minimal satu poin tugas.']);
    items.push([E.lines(st.keahlian).length > 0, 'Keahlian sudah diisi.']);
    var poin = [];
    st.pengalaman.concat(st.organisasi).forEach(function (e) { poin = poin.concat(E.lines(e.poin)); });
    if (poin.length) items.push([poin.some(function (b) { return /\d/.test(b); }), 'Ada hasil yang terukur, misalnya jumlah, persentase, atau waktu.', true]);
    var n = lastRes ? lastRes.pages.length : 1;
    items.push([n <= 2, n <= 2 ? 'Panjang CV ' + n + ' halaman.' : 'CV sudah ' + n + ' halaman. Usahakan cukup 1–2 halaman.']);
    if (st.tpl === 'klasik' && !st.foto) items.push([false, 'Template Klasik menyediakan tempat foto. Tambahkan foto di Data diri, atau pilih template lain.', true]);
    var ok = items.filter(function (x) { return x[0]; }).length;
    cekEl.innerHTML = '<h2>Cek sebelum kirim <span>' + ok + ' dari ' + items.length + '</span></h2><ul>' +
      items.map(function (x) { return '<li class="' + (x[0] ? 'ok' : x[2] ? 'saran' : '') + '">' + esc(x[1]) + '</li>'; }).join('') + '</ul>';
  }

  // ---------- aksi ----------
  function apply(next, pesan) {
    snapshot();
    st = normal(next);
    C.store.set(KEY, st);
    renderBar(); renderForm(); renderPreview(); doneEl.innerHTML = '';
    if (pesan) C.toast(pesan, { label: 'Urungkan', fn: function () { st = normal(JSON.parse(undo)); C.store.set(KEY, st); renderBar(); renderForm(); renderPreview(); } });
  }
  function closeMenus() { C.$$('.menu[open]', root).forEach(function (m) { m.open = false; }); }
  async function unduh() {
    var btns = C.$$('[data-act="pdf"]', root);
    btns.forEach(function (b) { b.disabled = true; });
    try {
      var res = E.layoutCV(st), blob = await C.makePDF(res), name = C.namaFile('CV', st.profil.nama, 'pdf');
      C.download(blob, name);
      doneEl.innerHTML = '<div class="done-box"><p><b>' + esc(name) + '</b> sudah diunduh (' + C.kb(blob.size) + ', ' + res.pages.length + ' halaman).</p>' +
        '<p>Sudah cocok dengan lowongannya? <a href="' + C.BASE + 'cek-cv-ats/?dari=cvku">Cek CV ATS</a> membandingkan CV ini dengan iklan yang kamu incar.</p>' +
        '<p>Perlu menggabungkan CV dengan ijazah atau memperkecil file? Pakai <a href="' + C.ALATKU + 'gabung-pdf.html" target="_blank" rel="noopener">gabung PDF</a> atau <a href="' + C.ALATKU + 'kompres-pdf.html" target="_blank" rel="noopener">kompres PDF</a> di Alatku.</p>' +
        '<p>CVku gratis untuk semua. Kalau membantu, <a href="' + C.SAWERIA + '" target="_blank" rel="noopener">dukung lewat Saweria</a>.</p></div>';
      C.toast(name + ' sudah diunduh.');
    } catch (e) {
      C.toast('PDF gagal dibuat. Periksa koneksi lalu coba lagi.');
      if (window.console) console.error(e);
    }
    btns.forEach(function (b) { b.disabled = false; });
  }
  function move(arr, i, d) { var j = i + d; if (j < 0 || j >= arr.length) return false; var t = arr[i]; arr[i] = arr[j]; arr[j] = t; return true; }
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

  root.addEventListener('click', function (ev) {
    var t = ev.target.closest('button, [data-tab-toggle]');
    if (!t || !root.contains(t)) return;
    if (t.closest('summary') && t.classList.contains('mini')) ev.preventDefault();
    if (t.dataset.tpl) { st.tpl = t.dataset.tpl; renderBar(); changed(true); renderCek(); return; }
    if (t.dataset.warna) { st.warna = t.dataset.warna; renderBar(); changed(true); return; }
    if (t.dataset.bahasa) { st.bahasa = t.dataset.bahasa; renderBar(); changed(true); return; }
    if (t.hasAttribute('data-tab-toggle')) { setTab(root.getAttribute('data-tab') === 'isi' ? 'lihat' : 'isi'); return; }
    if (t.dataset.tab) { setTab(t.dataset.tab); return; }
    var act = t.dataset.act, sec = t.dataset.sec, i = t.dataset.i != null ? +t.dataset.i : null;
    if (!act) return;
    if (act === 'add') {
      st[sec].push(SEC[sec].baru()); open[sec] = true; renderForm(); changed();
      var ents = form.querySelectorAll('.entry[data-sec="' + sec + '"]'), last = ents[ents.length - 1];
      if (last) { var f = last.querySelector('input,textarea'); if (f) f.focus(); }
    } else if (act === 'del') {
      snapshot();
      var nm = entryTitle(sec, st[sec][i], i);
      st[sec].splice(i, 1); renderForm(); changed();
      C.toast('"' + nm + '" dihapus.', { label: 'Urungkan', fn: function () { st = normal(JSON.parse(undo)); renderForm(); changed(); } });
    } else if (act === 'up' || act === 'down') {
      if (move(st[sec], i, act === 'up' ? -1 : 1)) { renderForm(); changed(); }
    } else if (act === 'sec-up' || act === 'sec-down') {
      if (move(st.urutan, st.urutan.indexOf(sec), act === 'sec-up' ? -1 : 1)) { renderForm(); changed(); }
      var s2 = form.querySelector('[data-sec="' + sec + '"] [data-act="' + act + '"]');
      if (s2 && !s2.disabled) s2.focus();
    } else if (act === 'sec-hide') {
      if (st.sembunyi[sec]) delete st.sembunyi[sec]; else st.sembunyi[sec] = true;
      renderForm(); changed();
      C.toast(st.sembunyi[sec] ? 'Bagian ' + SEC[sec].judul.toLowerCase() + ' disembunyikan dari CV.' : 'Bagian ' + SEC[sec].judul.toLowerCase() + ' ditampilkan lagi.');
    } else if (act === 'foto-del') {
      st.foto = null; renderForm(); changed();
    } else if (act === 'pdf') {
      closeMenus(); unduh();
    } else if (act === 'teks') {
      closeMenus(); C.copy(E.textCV(st));
    } else if (act === 'cetak') {
      closeMenus(); renderPreview(); window.print();
    } else if (act === 'contoh') {
      closeMenus();
      if (!kosong(st) && !window.confirm('Isi CV yang sekarang akan diganti dengan contoh. Lanjutkan?')) return;
      apply(JSON.parse(JSON.stringify(C.CONTOH[t.dataset.k].data)), 'Contoh dimuat. Ganti isinya dengan datamu sendiri.');
    } else if (act === 'backup') {
      closeMenus();
      C.download(new Blob([JSON.stringify(st, null, 1)], { type: 'application/json' }), C.namaFile('Cadangan_CVku', st.profil.nama, 'json'));
      C.toast('Cadangan diunduh. Simpan file ini untuk memulihkan CV di perangkat lain.');
    } else if (act === 'kosongkan') {
      closeMenus();
      if (!window.confirm('Hapus semua isi CV dari perangkat ini?')) return;
      apply(C.CV_KOSONG(), 'Isi CV dihapus.');
    }
  });

  form.addEventListener('input', function (ev) {
    var el = ev.target, name = el.name;
    if (!name || el.type === 'checkbox' || el.type === 'file') return;
    setP(name, el.value);
    var ent = el.closest('.entry');
    if (ent) { var tt = ent.querySelector('[data-title]'); if (tt) tt.textContent = entryTitle(ent.dataset.sec, st[ent.dataset.sec][+ent.dataset.i], +ent.dataset.i); }
    if (name === 'ringkasan') updCount();
    changed();
  });
  form.addEventListener('change', function (ev) {
    var el = ev.target;
    if (el.dataset.ym) {
      var box = el.closest('.ym'), m = box.querySelector('[data-part="m"]').value, y = box.querySelector('[data-part="y"]').value;
      setP(el.dataset.ym, y ? (m ? y + '-' + m : y) : '');
      changed();
    } else if (el.type === 'checkbox' && el.name) {
      setP(el.name, el.checked);
      if (/\.kini$/.test(el.name)) {
        var ent = el.closest('.entry'), sel = ent.querySelectorAll('[data-ym$=".selesai"]');
        sel.forEach(function (s) { s.disabled = el.checked; });
      }
      changed();
    }
  });
  root.addEventListener('change', function (ev) {
    var el = ev.target;
    if (el.dataset.file === 'foto' && el.files[0]) {
      C.gambarDariFile(el.files[0], 'foto').then(function (img) {
        st.foto = img;
        if (st.tpl !== 'klasik') { st.tpl = 'klasik'; renderBar(); C.toast('Template diganti ke Klasik agar foto tampil.'); }
        renderForm(); changed(true);
      }, function (e) { C.toast(e.message); });
    } else if (el.dataset.file === 'impor' && el.files[0]) {
      closeMenus();
      el.files[0].text().then(function (txt) {
        var d = JSON.parse(txt);
        if (!d || typeof d !== 'object' || !d.profil) throw new Error('bukan cadangan');
        apply(d, 'CV dipulihkan dari cadangan.');
      }).catch(function () { C.toast('File itu bukan cadangan CVku yang valid.'); });
      el.value = '';
    }
  });
  form.addEventListener('toggle', function (ev) { var d = ev.target; if (d.dataset && d.dataset.sec) open[d.dataset.sec] = d.open; }, true);
  document.addEventListener('click', function (ev) { if (!ev.target.closest('.menu')) closeMenus(); });
  function simpanSekarang() { C.store.set(KEY, st); }
  window.addEventListener('pagehide', simpanSekarang);
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') simpanSekarang(); });

  // ---------- mulai ----------
  var q = new URLSearchParams(location.search).get('contoh');
  if (q && C.CONTOH[q]) {
    if (kosong(st) || window.confirm('Ganti isi CV yang tersimpan dengan contoh ini?')) { snapshot(); st = normal(JSON.parse(JSON.stringify(C.CONTOH[q].data))); C.store.set(KEY, st); }
    history.replaceState(null, '', location.pathname);
  }
  renderBar();
  renderForm();
  renderPreview();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { renderPreview(); });
  // muat font PDF lebih awal agar tombol unduh terasa instan
  setTimeout(function () { ['carlito-400', 'carlito-700', 'carlito-400i'].forEach(function (f) { C.loadFont(f).catch(function () {}); }); }, 2500);
})();
