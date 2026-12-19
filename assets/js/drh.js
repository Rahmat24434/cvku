/* CVku: pengisi Daftar Riwayat Hidup (DRH) PNS. Susunan mengikuti model DRH pada Lampiran 3 Peraturan Kepala BKN 13A/2006.
 * Isi tersimpan di perangkat ini (localStorage) dan tidak dikirim ke server. PDF dibuat di peramban dengan mesin yang sama dengan CV. */
(function () {
  'use strict';
  var C = window.CVK, E = window.CVE, esc = C.esc;
  var root = document.getElementById('app-drh');
  if (!root || !E) return;
  var KEY = 'cvku.drh';

  // ---------- skema ----------
  var PRIBADI = [
    ['nama', 'Nama lengkap dengan gelar'], ['nip', 'NIP'], ['pangkat', 'Pangkat dan golongan ruang'], ['tempatLahir', 'Tempat lahir'], ['tglLahir', 'Tanggal lahir'],
    ['jk', 'Jenis kelamin'], ['agama', 'Agama'], ['kawin', 'Status perkawinan'],
    ['jalan', 'Jalan'], ['kel', 'Kelurahan/desa'], ['kec', 'Kecamatan'], ['kab', 'Kabupaten/kota'], ['prov', 'Provinsi'],
    ['tinggi', 'Tinggi (cm)'], ['berat', 'Berat badan (kg)'], ['rambut', 'Rambut'], ['muka', 'Bentuk muka'], ['kulit', 'Warna kulit'], ['ciri', 'Ciri-ciri khas'], ['cacat', 'Cacat tubuh'],
    ['hobi', 'Kegemaran (hobi)']
  ];
  var K = function (k, t, w, g) { return { k: k, t: t, w: w, g: g }; };
  var DAFTAR = {
    pendidikan: { judul: 'Pendidikan di dalam dan luar negeri', tambah: 'Tambah pendidikan', kolom: [K('tingkat', 'Tingkat', 50), K('nama', 'Nama pendidikan', 95), K('jurusan', 'Jurusan', 70), K('ijazah', 'STTB/tanda lulus/ijazah', 75), K('tahun', 'Tahun', 38), K('tempat', 'Tempat', 65), K('kepala', 'Nama kepala sekolah/direktur/dekan/promotor', 100)] },
    kursus: { judul: 'Kursus/latihan di dalam dan luar negeri', tambah: 'Tambah kursus atau latihan', kolom: [K('nama', 'Nama kursus/latihan', 140), K('lama', 'Lamanya (tgl/bln/thn s.d. tgl/bln/thn)', 95), K('ijazah', 'Ijazah/tanda lulus/surat keterangan', 95), K('tahun', 'Tahun', 38), K('tempat', 'Tempat', 70), K('ket', 'Ket.', 55)] },
    pangkat: { judul: 'Riwayat kepangkatan golongan ruang penggajian', tambah: 'Tambah riwayat pangkat', kolom: [K('pangkat', 'Pangkat', 72), K('gol', 'Gol. ruang penggajian', 44), K('tmt', 'Berlaku terhitung mulai tanggal', 58), K('gaji', 'Gaji pokok', 58), K('pejabat', 'Pejabat', 70, 'Surat keputusan'), K('nomor', 'Nomor', 70, 'Surat keputusan'), K('tanggal', 'Tanggal', 52, 'Surat keputusan'), K('dasar', 'Peraturan yang dijadikan dasar', 69)] },
    jabatan: { judul: 'Pengalaman jabatan/pekerjaan', tambah: 'Tambah jabatan', kolom: [K('jabatan', 'Jabatan/pekerjaan', 116), K('periode', 'Mulai dan sampai', 75), K('gol', 'Gol. ruang penggajian', 44), K('gaji', 'Gaji pokok', 60), K('pejabat', 'Pejabat', 75, 'Surat keputusan'), K('nomor', 'Nomor', 75, 'Surat keputusan'), K('tanggal', 'Tanggal', 48, 'Surat keputusan')] },
    penghargaan: { judul: 'Tanda jasa/penghargaan', tambah: 'Tambah penghargaan', kolom: [K('nama', 'Nama bintang/satya lencana/penghargaan', 250), K('tahun', 'Tahun perolehan', 70), K('pemberi', 'Nama negara/instansi yang memberi', 173)] },
    luarNegeri: { judul: 'Kunjungan ke luar negeri', tambah: 'Tambah kunjungan', kolom: [K('negara', 'Negara', 100), K('tujuan', 'Tujuan kunjungan', 200), K('lama', 'Lamanya', 80), K('biaya', 'Yang membiayai', 113)] },
    pasangan: { judul: 'Istri/suami', tambah: 'Tambah istri/suami', kolom: [K('nama', 'Nama', 130), K('tempat', 'Tempat lahir', 80), K('tgl', 'Tanggal lahir', 65), K('nikah', 'Tanggal menikah', 65), K('kerja', 'Pekerjaan', 85), K('ket', 'Keterangan', 68)] },
    anak: { judul: 'Anak', tambah: 'Tambah anak', kolom: [K('nama', 'Nama', 140), K('jk', 'Jenis kelamin', 50), K('tempat', 'Tempat lahir', 85), K('tgl', 'Tanggal lahir', 65), K('kerja', 'Pekerjaan', 85), K('ket', 'Keterangan', 68)] },
    ortu: { judul: 'Bapak dan ibu kandung', tetap: ['Bapak', 'Ibu'], kolom: [K('nama', 'Nama', 180), K('tgl', 'Tanggal lahir/umur', 90), K('kerja', 'Pekerjaan', 120), K('ket', 'Keterangan', 103)] },
    mertua: { judul: 'Bapak dan ibu mertua', tetap: ['Bapak mertua', 'Ibu mertua'], kolom: [K('nama', 'Nama', 180), K('tgl', 'Tanggal lahir/umur', 90), K('kerja', 'Pekerjaan', 120), K('ket', 'Keterangan', 103)] },
    saudara: { judul: 'Saudara kandung', tambah: 'Tambah saudara', kolom: [K('nama', 'Nama', 160), K('jk', 'Jenis kelamin', 55), K('tgl', 'Tanggal lahir/umur', 85), K('kerja', 'Pekerjaan', 105), K('ket', 'Keterangan', 88)] },
    orgSlta: { judul: 'Semasa mengikuti pendidikan SLTA ke bawah', tambah: 'Tambah organisasi', kolom: null },
    orgPt: { judul: 'Semasa mengikuti pendidikan pada perguruan tinggi', tambah: 'Tambah organisasi', kolom: null },
    orgKerja: { judul: 'Sesudah selesai pendidikan dan/atau selama menjadi pegawai', tambah: 'Tambah organisasi', kolom: null },
    lain: { judul: 'Keterangan lain-lain', tetap: ['Keterangan berkelakuan baik', 'Keterangan berbadan sehat', 'Keterangan lain yang dianggap perlu'], kolom: [K('nama', 'Nama', 150), K('ket', 'Keterangan', 120), K('pejabat', 'Pejabat', 90, 'Surat keterangan'), K('nomor', 'Nomor', 80, 'Surat keterangan'), K('tanggal', 'Tanggal', 53)] }
  };
  var KOLOM_ORG = [K('nama', 'Nama organisasi', 140), K('kedudukan', 'Kedudukan dalam organisasi', 105), K('tahun', 'Dalam tahun s.d. tahun', 80), K('tempat', 'Tempat', 70), K('pimpinan', 'Nama pimpinan organisasi', 98)];
  ['orgSlta', 'orgPt', 'orgKerja'].forEach(function (k) { DAFTAR[k].kolom = KOLOM_ORG; });
  var BAGIAN = [
    { id: 'II', judul: 'Pendidikan', daftar: ['pendidikan', 'kursus'] },
    { id: 'III', judul: 'Riwayat pekerjaan', daftar: ['pangkat', 'jabatan'] },
    { id: 'IV', judul: 'Tanda jasa/penghargaan', daftar: ['penghargaan'] },
    { id: 'V', judul: 'Pengalaman', daftar: ['luarNegeri'] },
    { id: 'VI', judul: 'Keterangan keluarga', daftar: ['pasangan', 'anak', 'ortu', 'mertua', 'saudara'] },
    { id: 'VII', judul: 'Keterangan organisasi', daftar: ['orgSlta', 'orgPt', 'orgKerja'] },
    { id: 'VIII', judul: 'Keterangan lain-lain', daftar: ['lain'] }
  ];
  var TINGKAT_KOSONG = ['SD', 'SLTP', 'SLTA', 'D-I', 'D-II', 'D-III/Akademi', 'D-IV', 'S1', 'S2', 'S3', 'Spesialis I', 'Spesialis II', 'Profesi'];

  function barisKosong(key, i) {
    var o = {};
    DAFTAR[key].kolom.forEach(function (c) { o[c.k] = ''; });
    if (DAFTAR[key].tetap) o[key === 'lain' ? 'nama' : 'ket'] = DAFTAR[key].tetap[i];
    return o;
  }
  function baru() {
    var d = { p: {}, foto: null, kota: '', tgl: '', meterai: false, mode: 'isi' };
    PRIBADI.forEach(function (f) { d.p[f[0]] = ''; });
    Object.keys(DAFTAR).forEach(function (k) { d[k] = DAFTAR[k].tetap ? DAFTAR[k].tetap.map(function (_, i) { return barisKosong(k, i); }) : []; });
    return d;
  }
  function normal(x) {
    var d = baru();
    if (!x || typeof x !== 'object') return d;
    PRIBADI.forEach(function (f) { var v = (x.p || {})[f[0]]; d.p[f[0]] = typeof v === 'string' ? v.slice(0, 200) : ''; });
    Object.keys(DAFTAR).forEach(function (k) {
      var arr = Array.isArray(x[k]) ? x[k] : [];
      var rows = arr.filter(function (r) { return r && typeof r === 'object'; }).slice(0, 60).map(function (r) {
        var o = {}; DAFTAR[k].kolom.forEach(function (c) { o[c.k] = r[c.k] == null ? '' : String(r[c.k]).slice(0, 200); }); return o;
      });
      if (DAFTAR[k].tetap) { d[k] = DAFTAR[k].tetap.map(function (_, i) { return rows[i] || barisKosong(k, i); }); } else d[k] = rows;
    });
    d.kota = typeof x.kota === 'string' ? x.kota.slice(0, 80) : '';
    d.tgl = typeof x.tgl === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(x.tgl) ? x.tgl : '';
    d.meterai = !!x.meterai;
    d.mode = x.mode === 'kosong' ? 'kosong' : 'isi';
    if (x.foto && typeof x.foto.src === 'string' && /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(x.foto.src)) d.foto = { src: x.foto.src, w: +x.foto.w || 450, h: +x.foto.h || 600 };
    return d;
  }
  var st = normal(C.store.get(KEY, null));

  // ---------- tata letak PDF ----------
  var PW = E.PW, PH = E.PH, ML = 42, MR = 42, MT = 40, MB = 46, CW = PW - ML - MR;
  var FR = 'carlito-400', FB = 'carlito-700', FI = 'carlito-400i', HITAM = '#111111', ABU = '#E4E6EA', GARIS = '#333333', REDUP = '#666666';
  function tw(s, f, z) { return E.tw(s, f, z); }
  function bungkus(teks, f, z, w) {
    var hasil = [];
    String(teks == null ? '' : teks).split(/\r?\n/).forEach(function (par) {
      var bersih = E.clean(par).replace(/\s+/g, ' ').trim();
      if (!bersih) { hasil.push(''); return; }
      var tok = [];
      bersih.split(' ').forEach(function (kata, i) { // boleh patah sesudah garis miring
        kata.replace(/\//g, '/\u0000').split('\u0000').filter(Boolean).forEach(function (b, j) { tok.push({ t: b, sp: i > 0 && j === 0 }); });
      });
      var cur = '';
      tok.forEach(function (tk) {
        var coba = cur ? cur + (tk.sp ? ' ' : '') + tk.t : tk.t;
        if (!cur || tw(coba, f, z) <= w) cur = coba; else { hasil.push(cur); cur = tk.t; }
        while (cur.length > 1 && tw(cur, f, z) > w) { // kata terlalu panjang: potong paksa
          var n = cur.length; while (n > 1 && tw(cur.slice(0, n), f, z) > w) n--;
          hasil.push(cur.slice(0, n)); cur = cur.slice(n);
        }
      });
      hasil.push(cur);
    });
    return hasil.length ? hasil : [''];
  }
  function Dok() { this.pages = []; this.add(); }
  Dok.prototype.add = function () { this.page = { items: [] }; this.pages.push(this.page); this.y = MT; };
  Dok.prototype.need = function (h) { if (this.y + h > PH - MB) { this.add(); return true; } return false; };
  Dok.prototype.text = function (x, base, t, f, z, c) { t = E.clean(t); if (!t) return 0; var w = tw(t, f, z); this.page.items.push({ k: 't', x: x, y: base, t: t, f: f, s: z, c: c || HITAM, w: w }); return w; };
  Dok.prototype.line = function (x1, y1, x2, y2, lw, c) { this.page.items.push({ k: 'l', x1: x1, y1: y1, x2: x2, y2: y2, lw: lw || 0.6, c: c || GARIS }); };
  Dok.prototype.rect = function (x, y, w, h, c) { this.page.items.push({ k: 'r', x: x, y: y, w: w, h: h, c: c }); };
  Dok.prototype.kotak = function (x, y, w, h, lw, c) { this.line(x, y, x + w, y, lw, c); this.line(x + w, y, x + w, y + h, lw, c); this.line(x + w, y + h, x, y + h, lw, c); this.line(x, y + h, x, y, lw, c); };

  // Tabel bergaris dengan kepala (bisa dua tingkat) yang diulang di halaman baru.
  function tabel(d, x0, kolom, baris, o) {
    o = o || {};
    var z = o.z || 8.2, zh = o.zh || 7.6, lh = z * 1.22, lhh = zh * 1.2, pad = 3.2;
    var lebar = kolom.reduce(function (s, c) { return s + c.w; }, 0);
    var adaGrup = kolom.some(function (c) { return c.g; });
    function tinggiKepala() {
      var h1 = 0, h2 = 0;
      kolom.forEach(function (c) { var n = bungkus(c.t, FB, zh, c.w - 2 * pad).length; if (c.g) h2 = Math.max(h2, n); else h1 = Math.max(h1, n); });
      var grupN = adaGrup ? 1 : 0;
      var hg = grupN * (lhh + 2 * pad), hb = Math.max(h2 * lhh + 2 * pad, (h1 * lhh + 2 * pad) - hg);
      return { hg: hg, hb: hb, total: hg + hb };
    }
    var TK = tinggiKepala();
    function kepala() {
      var y = d.y, x = x0, i = 0;
      d.rect(x0, y, lebar, TK.total, ABU);
      while (i < kolom.length) {
        var c = kolom[i];
        if (c.g) {
          var j = i, wg = 0; while (j < kolom.length && kolom[j].g === c.g) { wg += kolom[j].w; j++; }
          var tg = bungkus(c.g, FB, zh, wg - 2 * pad)[0];
          d.text(x + (wg - tw(tg, FB, zh)) / 2, y + pad + zh * 0.95, tg, FB, zh);
          d.line(x, y + TK.hg, x + wg, y + TK.hg, 0.5);
          var xx = x;
          for (var k = i; k < j; k++) {
            var ls = bungkus(kolom[k].t, FB, zh, kolom[k].w - 2 * pad);
            ls.forEach(function (l, n) { d.text(xx + (kolom[k].w - tw(l, FB, zh)) / 2, y + TK.hg + pad + zh * 0.95 + n * lhh, l, FB, zh); });
            if (k > i) d.line(xx, y + TK.hg, xx, y + TK.total, 0.5);
            xx += kolom[k].w;
          }
          x += wg; i = j;
        } else {
          var ls2 = bungkus(c.t, FB, zh, c.w - 2 * pad), ty = y + (TK.total - ls2.length * lhh) / 2 + zh * 0.95;
          ls2.forEach(function (l, n) { d.text(x + (c.w - tw(l, FB, zh)) / 2, ty + n * lhh, l, FB, zh); });
          x += c.w; i++;
        }
        if (i < kolom.length) d.line(x, y, x, y + TK.total, 0.5);
      }
      d.kotak(x0, y, lebar, TK.total, 0.6);
      d.y = y + TK.total;
    }
    if (d.need(TK.total + (o.tinggiKosong || lh + 2 * pad))) { /* halaman baru */ }
    kepala();
    baris.forEach(function (r) {
      var isi = kolom.map(function (c, ci) { return bungkus(r[ci], FR, z, c.w - 2 * pad); });
      var n = Math.max.apply(null, isi.map(function (a) { return a.length; }));
      var h = Math.max(o.tinggiKosong || 0, n * lh + 2 * pad);
      if (d.need(h)) kepala();
      var y = d.y, x = x0;
      kolom.forEach(function (c, ci) {
        var tengah = c.tengah;
        isi[ci].forEach(function (l, k) { d.text(tengah ? x + (c.w - tw(l, FR, z)) / 2 : x + pad, y + pad + z * 0.92 + k * lh, l, FR, z); });
        if (ci > 0) d.line(x, y, x, y + h, 0.5);
        x += c.w;
      });
      d.line(x0, y + h, x0 + lebar, y + h, 0.5); d.line(x0, y, x0, y + h, 0.6); d.line(x0 + lebar, y, x0 + lebar, y + h, 0.6);
      d.y = y + h;
    });
  }
  function judulBagian(d, teks) { d.need(78); d.y += 10; d.text(ML, d.y + 10, teks, FB, 10.2); d.y += 16; }
  function subJudul(d, teks) { d.need(64); d.y += 4; d.text(ML, d.y + 9, teks, FB, 9); d.y += 13; }

  function tglID(iso) { return iso ? E.tanggal(iso, 'id') : ''; }

  function layoutDRH(s, kosong) {
    var d = new Dok(), p = s.p;
    var judul = 'DAFTAR RIWAYAT HIDUP';
    d.text((PW - tw(judul, FB, 14)) / 2, d.y + 14, judul, FB, 14);
    d.y += 30;
    // foto 3 x 4 cm di kanan atas
    var fw = 85.04, fh = 113.39, fx = PW - MR - fw, fy = d.y;
    if (!kosong && s.foto) d.page.items.push({ k: 'i', x: fx, y: fy, w: fw, h: fh, im: s.foto, bc: GARIS });
    else {
      d.kotak(fx, fy, fw, fh, 0.6);
      ['PAS FOTO', '3 x 4 cm', '(latar merah)'].forEach(function (t, i) { d.text(fx + (fw - tw(t, FR, 7.5)) / 2, fy + fh / 2 - 8 + i * 10, t, FR, 7.5, REDUP); });
    }
    d.text(ML, d.y + 10, 'I. KETERANGAN PERORANGAN', FB, 10.2);
    d.y += 16;
    var v = function (k) { return kosong ? '' : String(p[k] || '').trim() || '-'; };
    var jk = kosong ? 'Pria/Wanita *)' : v('jk'), kawin = kosong ? 'Belum kawin/Kawin/Janda/Duda *)' : v('kawin');
    var tl = kosong ? '' : [String(p.tempatLahir || '').trim(), tglID(p.tglLahir)].filter(Boolean).join(', ') || '-';
    var rows = [
      ['1', 'Nama lengkap', '', v('nama')], ['2', 'NIP', '', v('nip')], ['3', 'Pangkat dan golongan ruang', '', v('pangkat')], ['4', 'Tempat/tanggal lahir', '', tl],
      ['5', 'Jenis kelamin', '', jk], ['6', 'Agama', '', v('agama')], ['7', 'Status perkawinan', '', kawin],
      ['8', 'Alamat rumah', 'a. Jalan', v('jalan')], ['', '', 'b. Kelurahan/desa', v('kel')], ['', '', 'c. Kecamatan', v('kec')], ['', '', 'd. Kabupaten/kota', v('kab')], ['', '', 'e. Provinsi', v('prov')],
      ['9', 'Keterangan badan', 'a. Tinggi (cm)', v('tinggi')], ['', '', 'b. Berat badan (kg)', v('berat')], ['', '', 'c. Rambut', v('rambut')], ['', '', 'd. Bentuk muka', v('muka')],
      ['', '', 'e. Warna kulit', v('kulit')], ['', '', 'f. Ciri-ciri khas', v('ciri')], ['', '', 'g. Cacat tubuh', v('cacat')], ['10', 'Kegemaran (hobi)', '', v('hobi')]
    ];
    // tabel keterangan perorangan: tanpa kepala, kolom label digabung bila tidak ada sublabel
    var wNo = 18, wLab = 108, wSub = 88, wVal = CW - fw - 10 - wNo - wLab - wSub, z = 8.8, lh = z * 1.25, pad = 3.4;
    var x0 = ML;
    rows.forEach(function (r, i) {
      var gabung = !r[2] && r[1];
      var nilai = bungkus(r[3], FR, z, wVal - 2 * pad - 8), lab = bungkus(r[1], FR, z, (gabung ? wLab + wSub : wLab) - 2 * pad);
      var n = Math.max(nilai.length, gabung ? lab.length : 1), h = Math.max(kosong ? 17 : 0, n * lh + 2 * pad);
      d.need(h);
      var y = d.y, base = y + pad + z * 0.92;
      d.text(x0 + (wNo - tw(r[0], FR, z)) / 2, base, r[0], FR, z);
      if (gabung) lab.forEach(function (l, k) { d.text(x0 + wNo + pad, base + k * lh, l, FR, z); });
      else { if (r[1]) d.text(x0 + wNo + pad, base, r[1], FR, z); d.text(x0 + wNo + wLab + pad, base, r[2], FR, z); }
      d.text(x0 + wNo + wLab + wSub + pad, base, ':', FR, z);
      nilai.forEach(function (l, k) { d.text(x0 + wNo + wLab + wSub + pad + 7, base + k * lh, l, FR, z); });
      // garis: atas baris bila nomor baru, garis antar-sublabel tipis
      var lebar = wNo + wLab + wSub + wVal;
      if (r[0] || i === 0) d.line(x0, y, x0 + lebar, y, 0.5); else d.line(x0 + wNo + wLab, y, x0 + lebar, y, 0.35, '#888888');
      [0, wNo, gabung ? null : wNo + wLab, wNo + wLab + wSub, lebar].forEach(function (dx) { if (dx != null) d.line(x0 + dx, y, x0 + dx, y + h, dx === 0 || dx === lebar ? 0.6 : 0.5); });
      if (!gabung && !r[0]) { /* sel label utama menyatu dengan baris di atasnya */ }
      d.y = y + h;
      if (i === rows.length - 1) d.line(x0, d.y, x0 + lebar, d.y, 0.6);
    });
    if (d.y < fy + fh + 4) d.y = fy + fh + 4;

    var nomorSub = { II: 0 };
    BAGIAN.forEach(function (b) {
      judulBagian(d, b.id + '. ' + b.judul.toUpperCase());
      var banyak = b.daftar.length > 1;
      b.daftar.forEach(function (key, idx) {
        var def = DAFTAR[key];
        if (banyak) subJudul(d, (idx + 1) + '. ' + def.judul);
        var kolom = [{ k: 'no', t: 'No', w: 18, tengah: true }].concat(def.kolom);
        var data = s[key] || [], baris;
        if (kosong) {
          if (key === 'pendidikan') baris = TINGKAT_KOSONG.map(function (t, i) { return [String(i + 1), t].concat(def.kolom.slice(1).map(function () { return ''; })); });
          else if (def.tetap) baris = def.tetap.map(function (t, i) { return [String(i + 1)].concat(def.kolom.map(function (c) { return c.k === (key === 'lain' ? 'nama' : 'ket') ? t : ''; })); });
          else baris = [1, 2, 3].map(function (i) { return [String(i)].concat(def.kolom.map(function () { return ''; })); });
        } else {
          var terisi = data.filter(function (r) { return def.kolom.some(function (c) { return String(r[c.k] || '').trim() && !(def.tetap && c.k === (key === 'lain' ? 'nama' : 'ket')); }) || def.tetap; });
          baris = terisi.map(function (r, i) { return [String(i + 1)].concat(def.kolom.map(function (c) { return String(r[c.k] || '').trim() || '-'; })); });
          if (!baris.length) baris = [['-'].concat(def.kolom.map(function () { return '-'; }))];
        }
        tabel(d, ML, kolom, baris, { tinggiKosong: kosong ? 17 : 0 });
      });
    });

    // penutup
    var tutup = 'Demikian daftar riwayat hidup ini saya buat dengan sesungguhnya dan apabila di kemudian hari terdapat keterangan yang tidak benar, saya bersedia dituntut di muka pengadilan serta bersedia menerima segala tindakan yang diambil oleh Pemerintah.';
    var lt = bungkus(tutup, FR, 9, CW);
    d.need(lt.length * 12 + 150);
    d.y += 14;
    lt.forEach(function (l, i) { d.text(ML, d.y + 9 + i * 12, l, FR, 9); });
    d.y += lt.length * 12 + 16;
    var xt = ML + CW * 0.55, ytt = d.y;
    var tempat = kosong ? '......................................, ....................................' : (st.kota || '..................') + ', ' + (st.tgl ? tglID(st.tgl) : '....................');
    d.text(xt, ytt + 9, tempat, FR, 9);
    d.text(xt, ytt + 22, 'Yang membuat,', FR, 9);
    if (s.meterai) { d.kotak(xt, ytt + 30, 62, 40, 0.5, '#999999'); d.text(xt + 6, ytt + 47, 'Meterai', FR, 7.5, REDUP); d.text(xt + 6, ytt + 57, 'Rp10.000', FR, 7.5, REDUP); }
    var nm = kosong ? '' : String(p.nama || '').trim();
    var tNama = '( ' + (nm || '..............................................') + ' )';
    d.text(xt, ytt + 92, tNama, nm ? FB : FR, 9);
    d.text(xt, ytt + 104, 'NIP ' + (kosong ? '' : String(p.nip || '').trim()), FR, 9);
    d.y = ytt + 112;
    if (kosong) {
      var catat = ['PERHATIAN:', '1. Daftar riwayat hidup ini ditulis dengan tangan sendiri, memakai huruf balok/kapital dan tinta hitam.',
        '2. Bila ada yang salah, coret sehingga tetap terbaca, tulis yang benar di atas atau di bawahnya, lalu beri paraf.', '3. Kolom yang kosong diberi tanda (-).', '*) Coret yang tidak perlu.'];
      d.need(70); d.y += 8;
      catat.forEach(function (t, i) { d.text(ML, d.y + 8, t, i ? FR : FB, 7.8); d.y += 10.5; });
    }
    // nomor halaman
    var n = d.pages.length;
    d.pages.forEach(function (pg, i) { var t = 'Halaman ' + (i + 1) + ' dari ' + n; pg.items.push({ k: 't', x: (PW - tw(t, FI, 7.5)) / 2, y: PH - 22, t: t, f: FI, s: 7.5, c: REDUP, w: tw(t, FI, 7.5) }); });
    return { pages: d.pages, w: PW, h: PH, title: 'Daftar Riwayat Hidup' + (nm ? ' - ' + nm : ''), author: nm || '', lang: 'id-ID' };
  }

  // ---------- formulir ----------
  var I = function (p) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + '</svg>'; };
  var IC = {
    plus: I('<path d="M12 5v14M5 12h14"/>'), up: I('<path d="M6 15l6-6 6 6"/>'), down: I('<path d="M6 9l6 6 6-6"/>'), trash: I('<path d="M4 7h16M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13"/>'),
    dl: I('<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>'), save: I('<path d="M12 3v11M7.5 9.5L12 14l4.5-4.5"/><path d="M4 16v4h16v-4"/>'),
    upload: I('<path d="M12 20V9M7.5 13.5L12 9l4.5 4.5"/><path d="M4 8V4h16v4"/>'), user: I('<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>'),
    more: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="1.7"/><circle cx="12" cy="12" r="1.7"/><circle cx="19" cy="12" r="1.7"/></svg>',
    file: I('<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 12h6M9 16h6"/>')
  };
  var open = { pribadi: true };
  function fld(name, label, val, o) {
    o = o || {};
    var id = 'd-' + name.replace(/[^a-z0-9]+/gi, '-');
    var inp;
    if (o.pilih) inp = '<select id="' + id + '" name="' + name + '"><option value="">Pilih</option>' + o.pilih.map(function (x) { return '<option' + (x === val ? ' selected' : '') + '>' + esc(x) + '</option>'; }).join('') + '</select>';
    else inp = '<input id="' + id + '" name="' + name + '" type="' + (o.type || 'text') + '" value="' + esc(val) + '"' + (o.im ? ' inputmode="' + o.im + '"' : '') + (o.ph ? ' placeholder="' + esc(o.ph) + '"' : '') + ' maxlength="200">';
    return '<label class="fld' + (o.cls ? ' ' + o.cls : '') + '" for="' + id + '"><span>' + esc(label) + '</span>' + inp + (o.hint ? '<small>' + o.hint + '</small>' : '') + '</label>';
  }
  function fotoHTML() {
    var f = st.foto;
    return '<div class="fld"><span class="lbl">Pas foto <span class="opt">(opsional)</span></span><div class="foto-box">' +
      (f ? '<img src="' + esc(f.src) + '" alt="Pas foto yang dipilih">' : '<span class="foto-ph">' + IC.user + '</span>') +
      '<div><label class="btn btn-ghost btn-sm" for="drh-foto">' + (f ? 'Ganti foto' : 'Pilih foto') + '</label><input id="drh-foto" class="sr" type="file" accept="image/*" data-file="foto">' +
      (f ? ' <button type="button" class="btn btn-quiet btn-sm" data-act="foto-del">Hapus foto</button>' : '') +
      '<small class="hint" style="display:block;margin-top:6px">Foto dipotong ke 3×4. Format DRH meminta latar merah; ganti latarnya di <a href="https://rahmat24434.github.io/pasfotoku/" target="_blank" rel="noopener">PasFotoku</a>. Tanpa foto, PDF menyediakan kotak kosong untuk ditempel.</small></div></div></div>';
  }
  function pribadiHTML() {
    var p = st.p, g = function (k) { return p[k] || ''; };
    var lab = {}; PRIBADI.forEach(function (f) { lab[f[0]] = f[1]; });
    return '<details class="sec" data-sec="pribadi"' + (open.pribadi ? ' open' : '') + '><summary><span class="sec-t">I. Keterangan perorangan</span></summary><div class="sec-body">' +
      fld('p.nama', lab.nama, g('nama'), { ph: 'Contoh: Rina Kartika, S.Kom.' }) +
      '<div class="grid2">' + fld('p.nip', lab.nip, g('nip'), { im: 'numeric', ph: '18 angka' }) + fld('p.pangkat', lab.pangkat, g('pangkat'), { ph: 'Contoh: Penata Muda, III/a' }) + '</div>' +
      '<div class="grid2">' + fld('p.tempatLahir', lab.tempatLahir, g('tempatLahir')) + fld('p.tglLahir', lab.tglLahir, g('tglLahir'), { type: 'date' }) + '</div>' +
      '<div class="grid2">' + fld('p.jk', lab.jk, g('jk'), { pilih: ['Pria', 'Wanita'] }) + fld('p.agama', lab.agama, g('agama')) + '</div>' +
      fld('p.kawin', lab.kawin, g('kawin'), { pilih: ['Belum kawin', 'Kawin', 'Janda', 'Duda'] }) +
      '<p class="lbl" style="margin:6px 0 0">Alamat rumah</p>' + fld('p.jalan', lab.jalan, g('jalan')) +
      '<div class="grid2">' + fld('p.kel', lab.kel, g('kel')) + fld('p.kec', lab.kec, g('kec')) + '</div>' +
      '<div class="grid2">' + fld('p.kab', lab.kab, g('kab')) + fld('p.prov', lab.prov, g('prov')) + '</div>' +
      '<p class="lbl" style="margin:6px 0 0">Keterangan badan</p>' +
      '<div class="grid2">' + fld('p.tinggi', lab.tinggi, g('tinggi'), { im: 'numeric' }) + fld('p.berat', lab.berat, g('berat'), { im: 'numeric' }) + '</div>' +
      '<div class="grid2">' + fld('p.rambut', lab.rambut, g('rambut'), { ph: 'Contoh: hitam, lurus' }) + fld('p.muka', lab.muka, g('muka'), { ph: 'Contoh: oval' }) + '</div>' +
      '<div class="grid2">' + fld('p.kulit', lab.kulit, g('kulit'), { ph: 'Contoh: sawo matang' }) + fld('p.ciri', lab.ciri, g('ciri'), { ph: 'Contoh: tidak ada' }) + '</div>' +
      '<div class="grid2">' + fld('p.cacat', lab.cacat, g('cacat'), { ph: 'Contoh: tidak ada' }) + fld('p.hobi', lab.hobi, g('hobi')) + '</div>' + fotoHTML() + '</div></details>';
  }
  function mini(act, key, label, icon, dis, i) {
    return '<button type="button" class="mini" data-act="' + act + '" data-key="' + key + '"' + (i != null ? ' data-i="' + i + '"' : '') + ' aria-label="' + esc(label) + '" title="' + esc(label) + '"' + (dis ? ' disabled' : '') + '>' + icon + '</button>';
  }
  function barisHTML(key, r, i) {
    var def = DAFTAR[key], n = st[key].length, tetap = !!def.tetap;
    var judul = tetap ? def.tetap[i] : (String(r[def.kolom[0].k] || '').trim() || def.kolom[0].t + ' ' + (i + 1));
    var isi = def.kolom.map(function (c) {
      var label = (c.g ? c.g + ': ' : '') + c.t;
      return fld(key + '.' + i + '.' + c.k, label, r[c.k] || '', { cls: c.w >= 120 ? 'lebar' : '' });
    }).join('');
    return '<fieldset class="entry" data-key="' + key + '" data-i="' + i + '"><legend class="sr">' + esc(def.judul) + ' ' + (i + 1) + '</legend><div class="entry-head"><b data-title>' + esc(judul) + '</b>' +
      (tetap ? '' : mini('up', key, 'Naikkan', IC.up, i === 0, i) + mini('down', key, 'Turunkan', IC.down, i === n - 1, i) + mini('del', key, 'Hapus baris ' + (i + 1), IC.trash, false, i)) +
      '</div><div class="drh-grid">' + isi + '</div></fieldset>';
  }
  function bagianHTML(b) {
    var body = b.daftar.map(function (key) {
      var def = DAFTAR[key];
      return '<div class="drh-daftar" data-daftar="' + key + '">' + (b.daftar.length > 1 ? '<h3 class="drh-sub">' + esc(def.judul) + '</h3>' : '') +
        st[key].map(function (r, i) { return barisHTML(key, r, i); }).join('') +
        (def.tetap ? '' : '<button type="button" class="btn btn-ghost btn-sm add" data-act="add" data-key="' + key + '">' + IC.plus + esc(def.tambah) + '</button>') + '</div>';
    }).join('');
    var jml = b.daftar.reduce(function (s, k) { return s + (DAFTAR[k].tetap ? 0 : st[k].length); }, 0);
    return '<details class="sec" data-sec="' + b.id + '"' + (open[b.id] ? ' open' : '') + '><summary><span class="sec-t">' + b.id + '. ' + esc(b.judul) + (jml ? ' <span class="sec-n">' + jml + '</span>' : '') + '</span></summary><div class="sec-body">' + body + '</div></details>';
  }
  function penutupHTML() {
    return '<details class="sec" data-sec="tutup"' + (open.tutup ? ' open' : '') + '><summary><span class="sec-t">Tempat, tanggal, dan tanda tangan</span></summary><div class="sec-body">' +
      '<div class="grid2">' + fld('kota', 'Kota', st.kota, { ph: 'Contoh: Tanjung' }) + fld('tgl', 'Tanggal', st.tgl, { type: 'date' }) + '</div>' +
      '<label class="check"><input type="checkbox" name="meterai"' + (st.meterai ? ' checked' : '') + '> Sediakan tempat meterai Rp10.000 di atas tanda tangan</label>' +
      '<small class="hint">Tempelkan meterai hanya bila instansi memintanya. Tarif bea meterai sejak 2021 Rp10.000.</small></div></details>';
  }
  function menuHTML() {
    return '<details class="menu"><summary class="btn btn-ghost" aria-label="Menu lainnya">' + IC.more + '<span>Lainnya</span></summary><div class="menu-list">' +
      '<button type="button" data-act="ambil-cv">' + IC.file + 'Ambil data dari CV di CVku</button>' +
      '<button type="button" data-act="contoh">Isi dengan contoh</button><hr>' +
      '<button type="button" data-act="backup">' + IC.save + 'Cadangkan isi DRH (.json)</button>' +
      '<label for="drh-impor">' + IC.upload + 'Pulihkan dari cadangan</label><input id="drh-impor" class="sr" type="file" accept="application/json,.json" data-file="impor"><hr>' +
      '<button type="button" class="danger" data-act="kosongkan">' + IC.trash + 'Hapus semua isi DRH</button></div></details>';
  }

  root.innerHTML = '<div class="app-bar"><div class="grp"><span class="lbl" id="l-mode">Hasil</span><div class="seg" role="group" aria-labelledby="l-mode">' +
    '<button type="button" data-mode="isi" aria-pressed="' + (st.mode === 'isi') + '">Terisi</button><button type="button" data-mode="kosong" aria-pressed="' + (st.mode === 'kosong') + '">Formulir kosong</button></div></div>' +
    '<div class="acts"><button type="button" class="btn btn-primary btn-dl" data-act="pdf">' + IC.dl + 'Unduh PDF</button>' + menuHTML() + '</div>' +
    '<p class="tpl-hint" data-mode-hint></p></div>' +
    '<div class="app-tabs"><div class="seg" role="group" aria-label="Tampilan"><button type="button" data-tab="isi" aria-pressed="true">Isi data</button><button type="button" data-tab="lihat" aria-pressed="false">Pratinjau</button></div></div>' +
    '<form class="app-form" novalidate autocomplete="off" onsubmit="return false"></form>' +
    '<aside class="app-preview" aria-label="Pratinjau DRH"><div class="prev-meta"><span data-pages></span><span data-status role="status">Tersimpan di perangkat ini</span></div>' +
    '<div class="sheets" data-sheets></div><div data-done></div></aside>' +
    '<div class="mobile-bar"><button type="button" class="btn btn-ghost" data-tab-toggle>Lihat pratinjau</button><button type="button" class="btn btn-primary" data-act="pdf">' + IC.dl + 'Unduh PDF</button></div>';
  root.classList.add('app');
  root.setAttribute('data-tab', 'isi');
  var form = root.querySelector('.app-form'), sheets = root.querySelector('[data-sheets]'), pagesEl = root.querySelector('[data-pages]');
  var statusEl = root.querySelector('[data-status]'), doneEl = root.querySelector('[data-done]'), hintEl = root.querySelector('[data-mode-hint]');

  function renderForm() {
    C.$$('details.sec', form).forEach(function (dt) { open[dt.dataset.sec] = dt.open; });
    form.innerHTML = '<p class="hint drh-privasi">Isian tersimpan di perangkat ini saja dan tidak dikirim ke mana pun. Bila memakai komputer bersama, hapus isinya setelah selesai lewat menu Lainnya.</p>' +
      pribadiHTML() + BAGIAN.map(bagianHTML).join('') + penutupHTML();
  }
  function renderMode() {
    C.$$('[data-mode]', root).forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.mode === st.mode)); });
    hintEl.textContent = st.mode === 'kosong' ? 'Formulir kosong: dicetak lalu diisi dengan tangan, lengkap dengan catatan pengisian. Isian Anda tidak ikut dicetak.' : 'Terisi: data yang Anda ketik masuk ke PDF. Kolom yang tidak diisi diberi tanda (-).';
  }
  var saveLater = C.debounce(function () { var ok = C.store.set(KEY, st); statusEl.textContent = ok ? 'Tersimpan di perangkat ini' : 'Gagal menyimpan. Memori browser mungkin penuh.'; }, 350);
  var lastRes = null;
  function renderPreview() {
    lastRes = layoutDRH(st, st.mode === 'kosong');
    C.renderSheets(sheets, lastRes, 'Pratinjau daftar riwayat hidup');
    pagesEl.innerHTML = '<b>' + lastRes.pages.length + '</b> halaman A4';
  }
  var previewLater = C.debounce(renderPreview, 160);
  function changed(now) { statusEl.textContent = 'Menyimpan…'; saveLater(); if (now) renderPreview(); else previewLater(); }

  function setPath(name, val) {
    var ks = name.split('.');
    if (ks[0] === 'p') st.p[ks[1]] = val;
    else if (ks.length === 3 && st[ks[0]] && st[ks[0]][+ks[1]]) st[ks[0]][+ks[1]][ks[2]] = val;
    else if (name === 'kota' || name === 'tgl') st[name] = val;
  }
  form.addEventListener('input', function (e) {
    var t = e.target; if (!t.name || t.type === 'file') return;
    if (t.type === 'checkbox') return;
    setPath(t.name, t.value.slice(0, 200));
    var ent = t.closest('.entry');
    if (ent && !DAFTAR[ent.dataset.key].tetap) { var def = DAFTAR[ent.dataset.key]; var bt = ent.querySelector('[data-title]'); bt.textContent = String(st[ent.dataset.key][+ent.dataset.i][def.kolom[0].k] || '').trim() || def.kolom[0].t + ' ' + (+ent.dataset.i + 1); }
    changed();
  });
  form.addEventListener('change', function (e) {
    var t = e.target;
    if (t.type === 'checkbox' && t.name === 'meterai') { st.meterai = t.checked; changed(true); return; }
    if (t.tagName === 'SELECT' || t.type === 'date') { setPath(t.name, t.value); changed(true); }
    if (t.dataset.file === 'foto' && t.files && t.files[0]) {
      C.gambarDariFile(t.files[0], 'foto').then(function (im) { st.foto = im; renderForm(); changed(true); C.toast('Foto dipasang.'); }, function (err) { C.toast(err.message); });
    }
  });
  function move(arr, i, d) { var j = i + d; if (j < 0 || j >= arr.length) return false; var t = arr[i]; arr[i] = arr[j]; arr[j] = t; return true; }
  function bukaSec(id) { open[id] = true; }
  root.addEventListener('click', function (e) {
    var b = e.target.closest('[data-act],[data-mode],[data-tab],[data-tab-toggle]');
    if (!b || !root.contains(b)) return;
    if (b.dataset.mode) { st.mode = b.dataset.mode; renderMode(); changed(true); return; }
    if (b.dataset.tab) { setTab(b.dataset.tab); return; }
    if (b.hasAttribute('data-tab-toggle')) { setTab(root.getAttribute('data-tab') === 'isi' ? 'lihat' : 'isi'); return; }
    var act = b.dataset.act, key = b.dataset.key, i = +b.dataset.i;
    if (act === 'add') { st[key].push(barisKosong(key)); var sec = b.closest('details.sec'); if (sec) bukaSec(sec.dataset.sec); renderForm(); changed(true); var ents = C.$$('.entry[data-key="' + key + '"]', form); var last = ents[ents.length - 1]; if (last) { var inp = last.querySelector('input,select'); if (inp) inp.focus(); } return; }
    if (act === 'del') { st[key].splice(i, 1); renderForm(); changed(true); return; }
    if (act === 'up' || act === 'down') { if (move(st[key], i, act === 'up' ? -1 : 1)) { renderForm(); changed(true); } return; }
    if (act === 'foto-del') { st.foto = null; renderForm(); changed(true); return; }
    if (act === 'pdf') { unduh(); return; }
    if (act === 'kosongkan') { // menu tetap terbuka sampai klik kedua
      if (!b.dataset.yakin) { b.dataset.yakin = '1'; b.dataset.asli = b.innerHTML; b.textContent = 'Klik sekali lagi untuk menghapus'; setTimeout(function () { if (b.dataset.yakin) { delete b.dataset.yakin; b.innerHTML = b.dataset.asli; } }, 3500); return; }
      delete b.dataset.yakin; b.innerHTML = b.dataset.asli; closeMenus();
      terapkan(baru(), 'Isi DRH dihapus.');
      return;
    }
    closeMenus();
    if (act === 'contoh') { terapkan(contoh(), 'Contoh DRH dimuat.'); return; }
    if (act === 'ambil-cv') { ambilCV(); return; }
    if (act === 'backup') { C.download(new Blob([JSON.stringify(st, null, 1)], { type: 'application/json' }), C.namaFile('DRH', st.p.nama, 'json')); return; }
  });
  root.addEventListener('change', function (e) {
    var t = e.target;
    if (t.dataset.file !== 'impor' || !t.files || !t.files[0]) return;
    var r = new FileReader();
    r.onload = function () { try { terapkan(normal(JSON.parse(r.result)), 'Isi DRH dipulihkan dari cadangan.'); } catch (err) { C.toast('Berkas cadangan tidak bisa dibaca.'); } t.value = ''; };
    r.readAsText(t.files[0]);
    closeMenus();
  });
  var undo = null;
  function terapkan(next, pesan) {
    undo = JSON.stringify(st);
    st = normal(next); C.store.set(KEY, st);
    renderMode(); renderForm(); renderPreview(); doneEl.innerHTML = '';
    if (pesan) C.toast(pesan, { label: 'Urungkan', fn: function () { st = normal(JSON.parse(undo)); C.store.set(KEY, st); renderMode(); renderForm(); renderPreview(); } });
  }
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
  async function unduh() {
    var btns = C.$$('[data-act="pdf"]', root);
    btns.forEach(function (b) { b.disabled = true; });
    try {
      var kosong = st.mode === 'kosong', res = layoutDRH(st, kosong), blob = await C.makePDF(res);
      var name = kosong ? 'Formulir_DRH_kosong.pdf' : C.namaFile('DRH', st.p.nama, 'pdf');
      C.download(blob, name);
      doneEl.innerHTML = '<div class="done-box"><p><b>' + esc(name) + '</b> sudah diunduh (' + C.kb(blob.size) + ', ' + res.pages.length + ' halaman).</p>' +
        '<p>Perlu menggabungkan DRH dengan SK atau ijazah? Pakai <a href="' + C.ALATKU + 'gabung-pdf.html" target="_blank" rel="noopener">gabung PDF</a> di Alatku. Daftar berkas usul kepegawaian ada di <a href="https://rahmat24434.github.io/pangkatku/berkas-kepegawaian/" target="_blank" rel="noopener">Pangkatku</a>.</p>' +
        '<p>CVku gratis untuk semua. Kalau membantu, <a href="' + C.SAWERIA + '" target="_blank" rel="noopener">dukung lewat Saweria</a>.</p></div>';
      C.toast(name + ' sudah diunduh.');
    } catch (err) {
      C.toast('PDF gagal dibuat. Periksa koneksi lalu coba lagi.');
      if (window.console) console.error(err);
    }
    btns.forEach(function (b) { b.disabled = false; });
  }
  function ambilCV() {
    var cv = C.store.get('cvku.cv', null);
    if (!cv || !cv.profil) { C.toast('Belum ada CV tersimpan di perangkat ini. Buat dulu di halaman Buat CV.'); return; }
    var n = normal(JSON.parse(JSON.stringify(st))), isi = 0;
    var pakai = function (k, v) { if (!String(n.p[k] || '').trim() && v) { n.p[k] = String(v).slice(0, 200); isi++; } };
    pakai('nama', cv.profil.nama); pakai('tempatLahir', cv.profil.tempatLahir); pakai('tglLahir', /^\d{4}-\d{2}-\d{2}$/.test(cv.profil.tglLahir || '') ? cv.profil.tglLahir : '');
    if (!n.foto && cv.foto && cv.foto.src) { n.foto = cv.foto; isi++; }
    if (!n.pendidikan.length && Array.isArray(cv.pendidikan)) {
      cv.pendidikan.forEach(function (e) {
        var g = String(e.gelar || '').trim(), m = /^(SD|SMP|SLTP|SMA|SMK|SLTA|MA|D-?[1-4I]+|S-?[123])\b\.?\s*(.*)$/i.exec(g);
        n.pendidikan.push({ tingkat: m ? m[1].toUpperCase() : '', nama: String(e.institusi || ''), jurusan: m ? m[2] : g, ijazah: '', tahun: String(e.selesai || '').slice(0, 4), tempat: String(e.kota || ''), kepala: '' });
        isi++;
      });
    }
    if (!n.kursus.length && Array.isArray(cv.sertifikasi)) cv.sertifikasi.forEach(function (e) { if (!String(e.nama || '').trim()) return; n.kursus.push({ nama: e.nama, lama: '', ijazah: '', tahun: String(e.tahun || ''), tempat: '', ket: String(e.penerbit || '') }); isi++; });
    if (!isi) { C.toast('Tidak ada data baru dari CV. Kolom yang sudah terisi tidak ditimpa.'); return; }
    terapkan(n, 'Data dari CV dimasukkan ke kolom yang masih kosong.');
  }
  function contoh() {
    var d = baru();
    Object.assign(d.p, { nama: 'Rina Kartika, S.Kom.', nip: '199203142019032011', pangkat: 'Penata Muda Tingkat I, III/b', tempatLahir: 'Tanjung', tglLahir: '1992-03-14', jk: 'Wanita', agama: 'Islam', kawin: 'Kawin',
      jalan: 'Jl. Contoh Raya No. 12 RT 03', kel: 'Mabuun', kec: 'Murung Pudak', kab: 'Tabalong', prov: 'Kalimantan Selatan', tinggi: '158', berat: '52', rambut: 'Hitam, lurus', muka: 'Oval', kulit: 'Sawo matang', ciri: 'Tidak ada', cacat: 'Tidak ada', hobi: 'Membaca' });
    d.pendidikan = [{ tingkat: 'SD', nama: 'SD Negeri Contoh 1', jurusan: '-', ijazah: 'Ijazah', tahun: '2004', tempat: 'Tanjung', kepala: 'Nama kepala sekolah' },
      { tingkat: 'SLTP', nama: 'SMP Negeri Contoh 1', jurusan: '-', ijazah: 'Ijazah', tahun: '2007', tempat: 'Tanjung', kepala: 'Nama kepala sekolah' },
      { tingkat: 'SLTA', nama: 'SMA Negeri Contoh 1', jurusan: 'IPA', ijazah: 'Ijazah', tahun: '2010', tempat: 'Tanjung', kepala: 'Nama kepala sekolah' },
      { tingkat: 'S1', nama: 'Universitas Contoh', jurusan: 'Teknik Informatika', ijazah: 'Ijazah', tahun: '2014', tempat: 'Banjarmasin', kepala: 'Nama dekan' }];
    d.kursus = [{ nama: 'Pelatihan Dasar CPNS', lama: '01-07-2019 s.d. 30-09-2019', ijazah: 'STTPP', tahun: '2019', tempat: 'Banjarbaru', ket: '-' }];
    d.pangkat = [{ pangkat: 'Penata Muda', gol: 'III/a', tmt: '01-03-2019', gaji: 'Rp2.579.400', pejabat: 'Bupati', nomor: '800/....../2019', tanggal: '15-02-2019', dasar: 'PP 15/2019' },
      { pangkat: 'Penata Muda Tingkat I', gol: 'III/b', tmt: '01-04-2024', gaji: 'Rp3.089.300', pejabat: 'Bupati', nomor: '823/....../2024', tanggal: '20-03-2024', dasar: 'PP 5/2024' }];
    d.jabatan = [{ jabatan: 'Pranata Komputer Ahli Pertama', periode: '2020 s.d. sekarang', gol: 'III/a', gaji: 'Rp2.579.400', pejabat: 'Bupati', nomor: '821/....../2020', tanggal: '02-06-2020' }];
    d.pasangan = [{ nama: 'Nama suami', tempat: 'Tanjung', tgl: '10-05-1990', nikah: '12-12-2018', kerja: 'Wiraswasta', ket: '-' }];
    d.anak = [{ nama: 'Nama anak', jk: 'Pria', tempat: 'Tanjung', tgl: '03-08-2020', kerja: 'Pelajar', ket: 'Anak kandung' }];
    d.ortu[0].nama = 'Nama bapak'; d.ortu[0].tgl = '65 tahun'; d.ortu[0].kerja = 'Pensiunan'; d.ortu[1].nama = 'Nama ibu'; d.ortu[1].tgl = '60 tahun'; d.ortu[1].kerja = 'Ibu rumah tangga';
    d.orgPt = [{ nama: 'Himpunan Mahasiswa Informatika', kedudukan: 'Sekretaris', tahun: '2011 s.d. 2012', tempat: 'Banjarmasin', pimpinan: 'Nama ketua' }];
    d.orgKerja = [{ nama: 'KORPRI', kedudukan: 'Anggota', tahun: '2019 s.d. sekarang', tempat: 'Tabalong', pimpinan: 'Nama ketua' }];
    d.kota = 'Tanjung'; d.tgl = new Date().toISOString().slice(0, 10);
    return d;
  }

  renderMode(); renderForm(); renderPreview();
  window.CVK_DRH = { layout: layoutDRH, contoh: contoh }; // untuk pengujian
})();
