/* CVku: contoh CV dan surat yang digambar langsung oleh mesin yang sama dengan editor. */
(function () {
  'use strict';
  var C = window.CVK, E = window.CVE;
  var fotoContoh = null;
  function siluet() {
    if (fotoContoh) return fotoContoh;
    try {
      var c = document.createElement('canvas'); c.width = 300; c.height = 400;
      var x = c.getContext('2d');
      x.fillStyle = '#C9D3E0'; x.fillRect(0, 0, 300, 400);
      x.fillStyle = '#7D8DA3'; x.beginPath(); x.arc(150, 150, 62, 0, Math.PI * 2); x.fill();
      x.beginPath(); x.ellipse(150, 400, 128, 150, 0, Math.PI, 0); x.fill();
      fotoContoh = { src: c.toDataURL('image/jpeg', 0.9), w: 300, h: 400 };
    } catch (e) { fotoContoh = null; }
    return fotoContoh;
  }
  function contohCV(spec) {
    var p = spec.split(':'), d = JSON.parse(JSON.stringify(C.CONTOH[p[0]].data));
    if (p[1]) d.tpl = p[1];
    if (p[2]) d.warna = p[2];
    if (d.tpl === 'klasik') d.foto = siluet();
    return d;
  }
  function render() {
    C.$$('[data-render-cv]').forEach(function (el) {
      var res = E.layoutCV(contohCV(el.dataset.renderCv)), n = el.dataset.semua ? res.pages.length : 1, h = '';
      for (var i = 0; i < n; i++) h += (el.dataset.semua ? '<div class="sheet">' : '') + E.toSVG(res, i, (el.dataset.label || 'Contoh CV') + (n > 1 ? ', halaman ' + (i + 1) : '')) + (el.dataset.semua ? '</div>' : '');
      el.innerHTML = h;
    });
    C.$$('[data-render-surat]').forEach(function (el) {
      var s = JSON.parse(JSON.stringify(C.CONTOH_SURAT));
      var d = new Date(); s.tanggal = d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
      if (el.dataset.renderSurat === 'pengalaman') {
        s.jenis = 'pengalaman'; s.posisi = 'Supervisor Keuangan'; s.lama = '4 tahun'; s.jabatanLalu = 'Staf Akuntansi'; s.instansiLalu = 'PT Ritel Cerdas Indonesia';
        s.keunggulan = 'menutup buku bulanan tepat waktu, menyiapkan rekonsiliasi bank, mendampingi audit eksternal'; s.data.pendidikan = 'S1 Akuntansi';
      }
      var a = C.kalimatSurat(s); s.perihal = a.perihal; s.pembuka = a.pembuka; s.isi = a.isi; s.penutup = a.penutup;
      el.innerHTML = E.toSVG(E.layoutSurat(s), 0, el.dataset.label || 'Contoh surat lamaran');
    });
  }
  render();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(render);
})();
