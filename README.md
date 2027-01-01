# TalentLens — Beyond the CV.

**Connecting People with Opportunities.** Workspace rekrutmen perusahaan, organisasi kampus, komunitas, kepanitiaan, dan program relawan. Tim meninjau bukti yang dibagikan pelamar dan mencatat keputusan secara manual.

![TalentLens](docs/landing1440.png)

[Dashboard](docs/desk1440.png) · [Profil](docs/profile1440.png) · [Tampilan ponsel](docs/landing390.png) · [Portal tim di ponsel](docs/desk390.png) · [Profil di ponsel](docs/profile390.png)

## Coba di komputer ini

Jalankan **Jalankan TalentLens.cmd** bila server belum aktif. Buka [beranda](http://127.0.0.1:8190/) atau [demo](http://127.0.0.1:8190/#demo). Biarkan terminal terbuka. Gunakan Ctrl+C untuk berhenti.

1. Pilih **Corporate** atau **Organization**. Setiap sesi demo memiliki data sintetis tersendiri. Gunakan nama dan dokumen fiktif saja.
2. Buka **Nara Putri** untuk mencoba ringkasan lokal, skill map, GitHub contoh, jadwal dan PDF. Pilih Save as PDF di dialog cetak. Pilih Applicants untuk memindahkan tahap dan Undo.
3. Masuk ke Recruitment → View page → Apply Now untuk mencoba pengalaman pelamar. Portal menampilkan draf, koreksi, jadwal, persetujuan dan penarikan. Demo memblokir undangan email, layanan AI dan lamaran lintas skenario.
4. Organization menyediakan divisi, pengumuman dan direktori onboarding manual. Sign out untuk mengganti skenario. Ctrl+K membuka navigasi.

## Instalasi baru

Gunakan PHP 8.3 dengan mbstring, OpenSSL, cURL, fileinfo, SQLite dan PDO, Composer 2 serta Node.js 24. Contoh PowerShell dari folder TalentLens. Jangan mengganti APP_KEY instalasi yang sudah berisi data terenkripsi.

```powershell
Set-Location backend
composer install
Copy-Item .env.example .env
New-Item database/database.sqlite -ItemType File
php artisan key:generate
php artisan migrate
Set-Location ../frontend
npm.cmd ci
npm.cmd run build
Set-Location ../backend
php artisan serve --host=127.0.0.1 --port=8190
```

Perintah build mengganti isi backend/public/ui. Saat mengembangkan UI, jalankan npm run dev dari frontend bersamaan dengan server Laravel di port 8190. Gunakan alamat /ui/ yang dicetak Vite. Jalankan php artisan queue:work dan php artisan schedule:work dari dua terminal tambahan di backend untuk undangan, pembersihan demo dan retensi. Demo baru dibuat saat tombol diklik. Seeder opsional untuk pengujian lokal dapat dipanggil dengan php artisan db:seed.

### Konfigurasi

- backend/.env menyimpan APP_KEY, APP_URL dan konfigurasi layanan. Jangan commit file ini. APP_URL harus sama dengan alamat yang diakses.
- Lokal menggunakan SQLite. MAIL_MAILER=log menyimpan tautan verifikasi dan reset di backend/storage/logs/laravel.log. Cari pesan terakhir untuk email sendiri, buka URL di browser yang sama, kemudian refresh. Lindungi log karena berisi tautan pribadi. Gunakan SMTP dan MAIL_FROM_ADDRESS yang sesuai untuk email sungguhan.
- ADMIN_EMAIL menetapkan satu akun admin setelah verifikasi. Admin dapat menangguhkan akun, menjeda pendaftaran, melihat jumlah antrean dan menangani tiket. Penghapusan akun lewat tiket memerlukan tindak lanjut operator. Profil tersimpan dan tiap lamaran dapat dihapus langsung secara terpisah.
- GITHUB_TOKEN opsional untuk akses baca publik. OPENAI_API_KEY dan OPENAI_MODEL mengaktifkan pemilihan kutipan dan bahan pertanyaan setelah izin pelamar. Tanpa key, tampilan menggunakan kutipan lokal dan pertanyaan berbasis aturan. Tidak ada panggilan OpenAI pada demo.
- RETENTION_DAYS mengatur masa simpan lamaran berdasarkan pembaruan terakhir, default 365 hari. Scheduler memeriksa setiap jam dan menghapus akun demo yang berumur lebih dari sehari. Data tidak terhapus secara terjadwal jika scheduler berhenti.

### Alur kerja nyata

Daftar, verifikasi email, lalu pilih Create workspace atau Explore opportunities. Owner memilih jenis, warna, logo HTTPS dan divisi. Di Recruitment buat kampanye, tentukan tanggal dan tahap, susun pertanyaan lewat drag atau panah, tinjau, lalu publish. Salin tautan di Recruitment. Tim yang diundang menggunakan email terverifikasi yang sama. Recruiter meninjau semua pengajuan yang disetujui dalam workspace, Member hanya membaca onboarding dan pengumuman. Perpindahan tahap tidak otomatis mengubah status wawancara atau akses tim.

Gunakan satu proyek per baris dengan format **2026 · Nama | React, CSS | Kontribusi | https://contoh.org**. Map menggunakan kecocokan tag persis, tanpa menilai tingkat kemahiran. Pengalaman dapat ditulis **2025 · Kegiatan**. Kontak tidak otomatis diambil dari email login. Tambahkan pertanyaan Email jika diperlukan. Waktu wawancara UTC, reminder berupa unduhan kalender berdurasi satu jam dengan alarm 30 menit sebelumnya.

## Struktur & arsitektur

```mermaid
flowchart LR
  Browser[React + TypeScript] --> API[Laravel / Sanctum + CSRF]
  API --> Desk[Desk - workspace dan lamaran]
  Desk --> DB[(SQLite lokal / MySQL Docker)]
  Desk --> PDF[Parser PDF lokal]
  Desk -->|Persetujuan AI| AI[OpenAI]
  Desk --> Queue[Laravel Queue]
  Queue --> Mail[Mail]
  API --> Repo[RepoLens]
  Repo --> GH[GitHub REST publik]
```

Frontend menggunakan Tailwind, Manrope, Instrument Serif, JetBrains Mono, Framer Motion, Lucide dan Recharts. main.tsx menangani rute, base.tsx transport dan tipe, campaign.tsx formulir, workspace.tsx portal dan tim, intel.tsx bukti, model.ts dan views.tsx modul RepoLens. Backend berada di routes/web.php, app/Desk.php dan app/Github.php. Lihat [API](docs/API.md) dan [deployment](docs/DEPLOY.md).

### ERD

```mermaid
erDiagram
  USERS ||--o{ SPACES : owns
  SPACES ||--o{ MEMBERS : authorizes
  SPACES ||--o{ CAMPAIGNS : publishes
  SPACES ||--o{ ANNOUNCEMENTS : posts
  CAMPAIGNS ||--o{ ENTRIES : receives
  USERS ||--o{ ENTRIES : submits
  USERS ||--o{ TICKETS : opens
  ENTRIES ||--o{ EVENTS : records
  ENTRIES ||--o| INTERVIEWS : schedules
```

Skema MVP menggabungkan beberapa entitas. Membership memakai email terverifikasi dan role, belum berupa tabel izin granular. Meta workspace memuat divisi. Spec kampanye menyimpan posisi, tahap dan definisi pertanyaan JSON. Payload lamaran terenkripsi memuat profil, bukti, proyek, keahlian, PDF, jawaban dan pilihan izin. Satu pengajuan per pengguna per kampanye. Events mencatat perubahan tahap, catatan, permintaan cetak, wawancara dan onboarding. Penghapusan pengajuan menghapus event dan wawancaranya melalui foreign key. Ringkasan AI hanya tampil dalam sesi tampilan. Tidak tersedia riwayat lengkap setiap perubahan persetujuan.

## Uji

- backend — php artisan test menggunakan SQLite in-memory, HTTP tiruan dan email tiruan. Uji mencakup akun, otorisasi, pencabutan izin, role, ekspor dan validasi kutipan.
- frontend — npm test dan npm run build. Jalankan node smoke.mjs dengan Edge dan server aktif. Script menguji dua demo di 1440 dan 390 piksel serta menulis ulang tangkapan layar docs. CI memakai Chromium.
- Konfigurasi .github/workflows/tests.yml berlaku jika TalentLens menjadi root repositori GitHub.

## Batas penggunaan

Aplikasi merupakan MVP lokal. Periksa sebelum menerima data nyata. PDF maksimum 1,5 MB per berkas, gunakan PDF teks. Ekstraksi membaca 15.000 karakter awal dan memisahkan heading yang dikenal, tanpa OCR. LinkedIn, Instagram, sertifikat dan portofolio berupa input manual, tautan dan PDF. Tampilan proyek memakai bidang teks editorial, tanpa mengunduh gambar karya otomatis. Logo, foto dan sampul HTTPS dapat memuat gambar dari host eksternal. GitHub meninjau satu repositori yang diberikan secara eksplisit, tanpa penelusuran akun. Data demo GitHub bersifat simulasi.

Semua informasi pelamar perlu ditinjau manusia. Kutipan AI dicocokkan dengan teks sumber. Kecocokan teks tidak menjamin kebenaran fakta. Tidak ada ranking pelamar, penilaian kepribadian atau keputusan otomatis. PDF hanya untuk pengajuan dengan izin ekspor. Izin ini mengatur tombol cetak aplikasi dan tidak mencegah pengguna yang telah melihat data menyalinnya. Penarikan tidak menghapus salinan yang telah diunduh. UI memuat snapshot saat dibuka dan setelah tindakan, sehingga pengguna perlu memuat ulang untuk perubahan dari pengguna lain.

Designed and developed by [Syahid Abdurrahman](https://github.com/itsSyahid).