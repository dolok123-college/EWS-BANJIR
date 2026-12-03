# RiverGuard — Simulasi Early Warning System (EWS) Banjir

Aplikasi web simulasi **Early Warning System banjir dan selokan perumahan** menggunakan HTML, CSS, dan JavaScript murni. Proyek berjalan langsung di browser, tidak membutuhkan backend, database, framework, maupun proses build.

> **Penting:** RiverGuard adalah demonstrasi antarmuka dan logika peringatan. Semua nilai ketinggian air dibuat oleh simulator JavaScript, bukan berasal dari sensor JSN-SR04T atau perangkat ESP32 fisik. Jangan gunakan sebagai satu-satunya sistem keselamatan banjir.

## Fitur

- Dashboard responsif dengan jam dan tanggal digital.
- Simulasi ketinggian air otomatis yang naik dan turun.
- Mode manual menggunakan slider 0–100 cm.
- Status SIAGA 3, SIAGA 2, dan SIAGA 1.
- Ambang batas siaga dapat diubah dari dashboard.
- Grafik perubahan ketinggian air menggunakan Canvas API.
- Visualisasi selokan dan animasi permukaan air.
- Riwayat pembacaan dan riwayat notifikasi.
- Simulasi pesan Telegram dan WhatsApp (tanpa API sungguhan).
- Simulasi sirine menggunakan Web Audio API (perlu interaksi pengguna untuk mengaktifkan suara).
- Tombol mulai, pause, reset, dan hapus riwayat.

## Ambang batas awal

| Level | Rentang awal | Keterangan |
|---|---:|---|
| SIAGA 3 | Di bawah 50 cm | Normal / meningkat |
| SIAGA 2 | 50–79 cm | Waspada |
| SIAGA 1 | 80 cm atau lebih | Bahaya |

Nilai ambang dapat dikonfigurasi. Secara default, indikator visual juga menandai 30 cm sebagai awal peningkatan air dalam kategori Siaga 3.

## Struktur folder

```text
ews-banjir/
├── index.html
├── style.css
├── script.js
└── README.md
```

## Cara menjalankan lokal

1. Unduh atau clone repository ini.
2. Pastikan keempat file berada dalam satu folder.
3. Buka `index.html` menggunakan browser modern (Chrome, Edge, Firefox, atau Safari).
4. Tekan **Mulai** untuk menjalankan simulasi. Pilih mode **Manual** untuk mengatur tinggi air melalui slider.
5. Aktifkan tombol suara jika ingin mencoba sirine. Browser dapat meminta interaksi pengguna sebelum mengizinkan audio.

Tidak perlu menjalankan server lokal. Aplikasi juga dapat dibuka langsung melalui `file://`.

## Deploy ke GitHub Pages

1. Buat repository baru di GitHub, misalnya `ews-banjir`.
2. Unggah `index.html`, `style.css`, `script.js`, dan `README.md` ke direktori utama repository (root).
3. Buka **Settings → Pages** pada repository.
4. Pada bagian **Build and deployment**, pilih **Deploy from a branch**.
5. Pilih branch `main` dan folder `/(root)`, lalu klik **Save**.
6. Tunggu proses deployment selesai. GitHub akan menampilkan URL GitHub Pages, biasanya berbentuk `https://USERNAME.github.io/ews-banjir/`.

Setiap perubahan yang di-push ke branch dan folder sumber tersebut akan dipublikasikan kembali oleh GitHub Pages.

## Gambaran perangkat (konsep pengembangan)

- **JSN-SR04T:** sensor ultrasonik waterproof untuk mengukur jarak permukaan air.
- **ESP32:** pengendali untuk membaca sensor dan memproses data.
- **Solar Panel 10W:** sumber daya mandiri (perlu rancangan baterai dan regulator yang sesuai).
- **LoRa / SIM Card 4G:** opsi komunikasi data ke gateway atau jaringan.
- **Sirine 12V:** alarm lokal untuk peringatan.

Estimasi biaya konseptual per node: **Rp750.000–Rp1.500.000**. Harga aktual bergantung pada kualitas komponen, baterai, enclosure, instalasi, dan biaya komunikasi.

## Batasan dan pengembangan lanjutan

- Tidak ada koneksi sensor fisik, ESP32, LoRa, 4G, Telegram, atau WhatsApp.
- Data tidak disimpan permanen; memuat ulang halaman akan mengembalikan simulasi ke nilai awal.
- Untuk penerapan nyata, diperlukan perangkat terkalibrasi, proteksi listrik/cuaca, komunikasi yang andal, penyimpanan data, pengujian lapangan, serta prosedur evakuasi dan validasi ambang batas oleh pihak berwenang.
- Integrasi perangkat nyata memerlukan firmware ESP32 dan backend/API atau gateway; hal tersebut sengaja tidak disertakan dalam simulasi frontend ini.

## Lisensi

Bebas digunakan dan dimodifikasi untuk pembelajaran, demonstrasi, dan pengembangan proyek dengan tetap mencantumkan atribusi bila diperlukan.
