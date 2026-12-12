/* CVku: data contoh (fiktif) dan template kalimat surat lamaran. */
(function (root) {
  'use strict';
  var CVK = root.CVK = root.CVK || {};

  CVK.CV_KOSONG = function () {
    return {
      v: 1, tpl: 'ats', warna: '#1F3A5F', bahasa: 'id', foto: null,
      profil: { nama: '', posisi: '', email: '', telp: '', kota: '', tautan1: '', tautan2: '', tempatLahir: '', tglLahir: '' },
      ringkasan: '',
      pengalaman: [{ jabatan: '', instansi: '', kota: '', mulai: '', selesai: '', kini: false, poin: '' }],
      pendidikan: [{ gelar: '', institusi: '', kota: '', mulai: '', selesai: '', kini: false, nilai: '', poin: '' }],
      keahlian: '',
      sertifikasi: [],
      organisasi: [],
      tambahan: [],
      urutan: ['ringkasan', 'pengalaman', 'pendidikan', 'keahlian', 'sertifikasi', 'organisasi', 'tambahan'],
      sembunyi: {}
    };
  };

  CVK.CONTOH = {
    fresh: {
      label: 'Fresh graduate (Akuntansi)',
      data: {
        v: 1, tpl: 'ats', warna: '#1F3A5F', bahasa: 'id', foto: null,
        profil: { nama: 'Nadia Putri Rahmawati', posisi: 'Staf Administrasi dan Keuangan', email: 'nadia.rahmawati@example.com',
          telp: '0812-3456-7890', kota: 'Banjarmasin, Kalimantan Selatan', tautan1: 'linkedin.com/in/nadia-rahmawati-contoh', tautan2: '',
          tempatLahir: '', tglLahir: '' },
        ringkasan: 'Lulusan S1 Akuntansi dengan IPK 3,62 yang terbiasa mengolah data keuangan di Microsoft Excel dan aplikasi akuntansi. Pernah magang tiga bulan di bagian keuangan perusahaan logistik, teliti saat rekonsiliasi dan menyusun laporan, serta terbiasa bekerja dengan tenggat waktu.',
        pengalaman: [{ jabatan: 'Magang Staf Keuangan', instansi: 'PT Sinar Logistik Nusantara', kota: 'Banjarmasin', mulai: '2025-07', selesai: '2025-09', kini: false,
          poin: 'Mencatat dan memverifikasi lebih dari 120 bukti transaksi harian ke sistem akuntansi.\nMembantu rekonsiliasi rekening bank bulanan sehingga selisih pencatatan lebih cepat ditelusuri.\nMenyusun rekap biaya operasional per cabang di Microsoft Excel untuk rapat evaluasi bulanan.' }],
        pendidikan: [{ gelar: 'S1 Akuntansi', institusi: 'Universitas Nusantara Raya', kota: 'Banjarmasin', mulai: '2021', selesai: '2025', kini: false, nilai: 'IPK 3,62/4,00',
          poin: 'Skripsi: Analisis Pengendalian Internal Kas pada UMKM Kuliner di Banjarmasin.' }],
        keahlian: 'Teknis: Microsoft Excel (VLOOKUP, PivotTable), Accurate Online, Google Sheets\nAdministrasi: pengarsipan dokumen, penyusunan surat, input data\nBahasa: Indonesia (aktif), Inggris (membaca dan menulis)',
        sertifikasi: [{ nama: 'Pelatihan Brevet Pajak A dan B', penerbit: 'Lembaga pelatihan pajak', tahun: '2024' },
          { nama: 'Microsoft Office Specialist: Excel Associate', penerbit: 'Microsoft', tahun: '2023' }],
        organisasi: [{ peran: 'Bendahara', nama: 'Himpunan Mahasiswa Akuntansi', kota: '', mulai: '2023', selesai: '2024', kini: false,
          poin: 'Mengelola kas himpunan dan menyusun laporan pertanggungjawaban untuk enam kegiatan.\nMerapikan arsip keuangan sehingga pemeriksaan internal selesai tanpa temuan.' }],
        tambahan: [{ judul: 'Prestasi', isi: 'Juara 2 Lomba Akuntansi Mahasiswa Tingkat Provinsi (2024)' }],
        urutan: ['ringkasan', 'pendidikan', 'pengalaman', 'keahlian', 'sertifikasi', 'organisasi', 'tambahan'],
        sembunyi: {}
      }
    },
    pengalaman: {
      label: 'Berpengalaman (Digital marketing)',
      data: {
        v: 1, tpl: 'modern', warna: '#0F6466', bahasa: 'id', foto: null,
        profil: { nama: 'Andi Pratama Saputra', posisi: 'Digital Marketing Specialist', email: 'andi.pratama@example.com', telp: '0813-9876-5432',
          kota: 'Surabaya, Jawa Timur', tautan1: 'behance.net/andi-pratama-contoh', tautan2: '', tempatLahir: '', tglLahir: '' },
        ringkasan: 'Digital marketer dengan empat tahun pengalaman mengelola iklan berbayar dan konten media sosial untuk merek ritel. Terbiasa membaca data kampanye, menekan biaya per akuisisi, dan bekerja sama dengan tim kreatif serta penjualan.',
        pengalaman: [
          { jabatan: 'Digital Marketing Specialist', instansi: 'PT Ritel Cerdas Indonesia', kota: 'Surabaya', mulai: '2023-02', selesai: '', kini: true,
            poin: 'Mengelola anggaran iklan Meta dan Google Ads sekitar Rp150 juta per bulan untuk tiga lini produk.\nMenurunkan biaya per akuisisi 22% dalam enam bulan lewat uji A/B materi iklan dan halaman tujuan.\nMenyusun laporan kinerja mingguan di Looker Studio untuk tim penjualan dan manajemen.' },
          { jabatan: 'Social Media Officer', instansi: 'CV Kreasi Kopi Nusantara', kota: 'Surabaya', mulai: '2021-01', selesai: '2023-01', kini: false,
            poin: 'Merencanakan kalender konten bulanan dan memproduksi lebih dari 20 unggahan per bulan bersama desainer.\nMenaikkan pengikut Instagram dari 8 ribu menjadi 31 ribu dalam dua tahun.' }],
        pendidikan: [{ gelar: 'S1 Ilmu Komunikasi', institusi: 'Universitas Cendekia Surabaya', kota: 'Surabaya', mulai: '2016', selesai: '2020', kini: false, nilai: 'IPK 3,48/4,00', poin: '' }],
        keahlian: 'Pemasaran digital: Meta Ads, Google Ads, SEO dasar, email marketing\nAnalitik: Google Analytics 4, Looker Studio, Microsoft Excel\nAlat kerja: Canva, CapCut, Trello',
        sertifikasi: [{ nama: 'Google Ads Search Certification', penerbit: 'Google', tahun: '2024' },
          { nama: 'Fundamentals of Digital Marketing', penerbit: 'Google Digital Garage', tahun: '2021' }],
        organisasi: [],
        tambahan: [{ judul: 'Bahasa', isi: 'Indonesia: penutur asli\nInggris: profesional (TOEFL ITP 550)' }],
        urutan: ['ringkasan', 'pengalaman', 'pendidikan', 'keahlian', 'sertifikasi', 'organisasi', 'tambahan'],
        sembunyi: {}
      }
    }
  };

  // ---------- surat lamaran ----------
  CVK.SURAT_KOSONG = function () {
    return {
      v: 1, tpl: 'ats', bahasa: 'id', jenis: 'umum', rata: true, dataDiri: true,
      kota: '', tanggal: '', penerima: 'HRD Manager', perusahaan: '', alamatTujuan: '', posisi: '', sumber: '', perihal: '',
      keunggulan: '', lama: '', jabatanLalu: '', instansiLalu: '',
      data: { nama: '', tempatLahir: '', tglLahir: '', pendidikan: '', alamat: '', telp: '', email: '' },
      pembuka: '', isi: '', penutup: '',
      lampiran: 'Daftar riwayat hidup (CV)\nFotokopi ijazah dan transkrip nilai\nFotokopi KTP\nPas foto terbaru',
      ttd: null
    };
  };
  CVK.LAMPIRAN = {
    id: 'Daftar riwayat hidup (CV)\nFotokopi ijazah dan transkrip nilai\nFotokopi KTP\nPas foto terbaru',
    en: 'Curriculum vitae\nCopy of diploma and academic transcript\nCopy of ID card'
  };

  function daftar(s, lang) {
    var a = String(s || '').split(/[,;\n]/).map(function (x) { return x.trim(); }).filter(Boolean);
    if (!a.length) return '';
    if (a.length === 1) return a[0];
    return a.slice(0, -1).join(', ') + (lang === 'en' ? (a.length > 2 ? ', and ' : ' and ') : (a.length > 2 ? ', dan ' : ' dan ')) + a[a.length - 1];
  }
  function isi(v, ph) { v = String(v || '').trim(); return v || '[' + ph + ']'; }

  // Susun kalimat surat dari isian. Mengembalikan {perihal, pembuka, isi, penutup}
  CVK.kalimatSurat = function (s) {
    var en = s.bahasa === 'en';
    var posisi = isi(s.posisi, en ? 'position' : 'posisi yang dilamar');
    var pers = String(s.perusahaan || '').trim() || (en ? 'your company' : 'perusahaan yang Bapak/Ibu pimpin');
    var sumber = String(s.sumber || '').trim();
    var keu = daftar(s.keunggulan, en ? 'en' : 'id') || (en ? '[what you are good at]' : '[hal yang biasa kamu kerjakan]');
    var pend = isi((s.data || {}).pendidikan, en ? 'your degree' : 'pendidikan terakhir');
    var lama = isi(s.lama, en ? 'years' : 'lama pengalaman');
    var jab = isi(s.jabatanLalu, en ? 'current role' : 'jabatan terakhir');
    var ins = isi(s.instansiLalu, en ? 'company' : 'nama perusahaan');
    var o = {};
    if (en) {
      o.perihal = 'Application for ' + posisi;
      o.pembuka = 'I am writing to apply for the ' + posisi + ' position at ' + pers + (sumber ? ', which I learned about through ' + sumber : '') + '.';
      o.isi = s.jenis === 'fresh'
        ? 'I recently graduated with a degree in ' + pend + '. During my studies and internship, my experience included ' + keu + '. I learn quickly, work well in a team, and I am ready to grow with ' + pers + '.'
        : s.jenis === 'pengalaman'
          ? 'I have ' + lama + ' of experience as ' + jab + ' at ' + ins + ', where my work included ' + keu + '. I am confident this experience will allow me to contribute quickly as ' + posisi + ' at ' + pers + '.'
          : 'I have a background in ' + pend + ', and my experience includes ' + keu + '. I am detail-oriented, adaptable, and eager to support the team at ' + pers + '.';
      o.penutup = 'I would welcome the opportunity to discuss my qualifications in an interview. Thank you for your time and consideration.';
    } else {
      o.perihal = 'Lamaran Pekerjaan sebagai ' + posisi;
      o.pembuka = sumber
        ? 'Berdasarkan informasi lowongan kerja yang saya peroleh dari ' + sumber + ', saya bermaksud mengajukan lamaran untuk posisi ' + posisi + ' di ' + pers + '.'
        : 'Dengan surat ini, saya bermaksud mengajukan lamaran untuk posisi ' + posisi + ' di ' + pers + '.';
      o.isi = s.jenis === 'fresh'
        ? 'Saya adalah lulusan ' + pend + '. Selama kuliah dan magang, saya terbiasa ' + keu + '. Saya senang mempelajari hal baru, dapat bekerja sama dalam tim, dan siap mengembangkan kemampuan untuk mendukung pekerjaan di ' + pers + '.'
        : s.jenis === 'pengalaman'
          ? 'Saat ini saya memiliki pengalaman ' + lama + ' sebagai ' + jab + ' di ' + ins + '. Dalam pekerjaan tersebut, saya terbiasa ' + keu + '. Saya yakin pengalaman ini membantu saya cepat berkontribusi sebagai ' + posisi + ' di ' + pers + '.'
          : 'Saya memiliki latar belakang pendidikan ' + pend + ' dan terbiasa ' + keu + '. Saya bekerja dengan teliti, mudah beradaptasi, dan siap mempelajari hal baru untuk mendukung tim di ' + pers + '.';
      o.penutup = 'Saya berharap dapat diberi kesempatan mengikuti tahap seleksi berikutnya untuk menjelaskan kemampuan saya secara lebih rinci. Atas perhatian Bapak/Ibu, saya ucapkan terima kasih.';
    }
    return o;
  };

  // Versi email: {subjek, badan}
  CVK.emailSurat = function (s) {
    var en = s.bahasa === 'en', d = s.data || {};
    var nama = isi(d.nama, en ? 'Your Name' : 'Nama Lengkap'), posisi = isi(s.posisi, en ? 'position' : 'posisi');
    var pers = String(s.perusahaan || '').trim(), sumber = String(s.sumber || '').trim();
    var keu = daftar(s.keunggulan, en ? 'en' : 'id');
    var kontak = [String(d.telp || '').trim(), String(d.email || '').trim()].filter(Boolean).join('\n');
    var b;
    if (en) {
      var kal = !keu ? '' : s.jenis === 'pengalaman'
        ? ' I have ' + isi(s.lama, 'years') + ' of experience as ' + isi(s.jabatanLalu, 'current role') + ', and my work has included ' + keu + '.'
        : ' My experience includes ' + keu + '.';
      b = 'Dear ' + (String(s.penerima || '').trim() || 'Hiring Manager') + ',\n\n' +
        'My name is ' + nama + ', and I would like to apply for the ' + posisi + ' position' + (pers ? ' at ' + pers : '') + (sumber ? ', as advertised on ' + sumber : '') + '.' + kal + '\n\n' +
        'I have attached my CV, cover letter, and supporting documents in PDF format. I would welcome the opportunity to continue to the next stage of the selection process.\n\n' +
        'Thank you for your time and consideration.\n\nSincerely,\n' + nama + (kontak ? '\n' + kontak : '');
      return { subjek: 'Job Application - ' + posisi + ' - ' + nama, badan: b };
    }
    var kal2 = !keu ? '' : s.jenis === 'fresh'
      ? ' Saya lulusan ' + isi(d.pendidikan, 'pendidikan terakhir') + ' dan terbiasa ' + keu + '.'
      : s.jenis === 'pengalaman'
        ? ' Saya memiliki pengalaman ' + isi(s.lama, 'lama pengalaman') + ' sebagai ' + isi(s.jabatanLalu, 'jabatan terakhir') + ' dan terbiasa ' + keu + '.'
        : ' Saya terbiasa ' + keu + '.';
    b = 'Yth. ' + (String(s.penerima || '').trim() || 'Bapak/Ibu HRD') + (pers ? ' ' + pers : '') + ',\n\n' +
      'Saya ' + nama + ', ingin melamar posisi ' + posisi + (pers ? ' di ' + pers : '') + (sumber ? ' sesuai informasi lowongan dari ' + sumber : '') + '.' + kal2 + '\n\n' +
      'Bersama email ini saya lampirkan CV, surat lamaran, dan dokumen pendukung dalam format PDF. Saya berharap dapat diberi kesempatan mengikuti tahap seleksi berikutnya.\n\n' +
      'Terima kasih atas waktu dan perhatian Bapak/Ibu.\n\nHormat saya,\n' + nama + (kontak ? '\n' + kontak : '');
    return { subjek: 'Lamaran Pekerjaan - ' + posisi + ' - ' + nama, badan: b };
  };

  CVK.CONTOH_SURAT = {
    v: 1, tpl: 'ats', bahasa: 'id', jenis: 'fresh', rata: true, dataDiri: true,
    kota: 'Banjarmasin', tanggal: '', penerima: 'HRD Manager', perusahaan: 'PT Sinar Logistik Nusantara',
    alamatTujuan: 'Jl. Ahmad Yani Km 5 No. 12\nBanjarmasin 70249', posisi: 'Staf Administrasi Keuangan', sumber: 'situs karier resmi perusahaan', perihal: '',
    keunggulan: 'mencatat transaksi di aplikasi akuntansi, menyusun rekap biaya di Microsoft Excel, merapikan arsip keuangan',
    lama: '', jabatanLalu: '', instansiLalu: '',
    data: { nama: 'Nadia Putri Rahmawati', tempatLahir: 'Banjarmasin', tglLahir: '2003-05-14', pendidikan: 'S1 Akuntansi, Universitas Nusantara Raya',
      alamat: 'Jl. Sultan Adam Kompleks Mekar Indah No. 8, Banjarmasin', telp: '0812-3456-7890', email: 'nadia.rahmawati@example.com' },
    pembuka: '', isi: '', penutup: '',
    lampiran: 'Daftar riwayat hidup (CV)\nFotokopi ijazah dan transkrip nilai\nFotokopi KTP\nPas foto terbaru',
    ttd: null
  };
})(typeof window !== 'undefined' ? window : globalThis);
