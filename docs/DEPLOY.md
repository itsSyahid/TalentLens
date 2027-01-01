# Menjalankan TalentLens di server

## Docker Compose dan MySQL 8.4

Siapkan Docker Engine dan plugin Compose. Gunakan folder TalentLens sebagai root. Buat backend/.env dari backend/.env.example dan .env dari .env.example. Atur MYSQL_PASSWORD yang kuat pada .env root. Simpan APP_KEY Laravel unik dan persisten pada backend/.env. Jika PHP lokal tidak tersedia, jalankan docker compose build lalu docker compose run --rm app php artisan key:generate --show dan simpan hasilnya ke backend/.env. Jangan mencatat secret ke log publik.

Set APP_URL sesuai origin, misalnya http://127.0.0.1:8191 untuk uji lokal. Atur APP_ENV=production, APP_DEBUG=false, SESSION_DRIVER=database, CACHE_STORE=database, QUEUE_CONNECTION=database dan SMTP terautentikasi. Gunakan SESSION_SECURE_COOKIE=true di HTTPS. ADMIN_EMAIL harus dikendalikan operator. Opsi API dibahas dalam README.

```sh
docker compose build
docker compose run --rm app php artisan migrate --force
docker compose up -d
docker compose ps
docker compose logs --tail=40 worker scheduler
```

Buka port loopback 8191. Gunakan reverse proxy dengan TLS untuk domain eksternal. Pastikan Laravel mendeteksi skema HTTPS dan host yang benar agar signature email berfungsi. Volume talentdata menyimpan MySQL. Worker mengirim undangan dan scheduler menjalankan retensi. Bila mengubah environment, buat ulang container. Uji /up, /desk, dua demo dan pengiriman email di staging sebelum menerima pendaftar.

## Tanpa Docker

Build frontend dengan npm ci lalu npm run build. Sertakan output backend/public/ui. Di backend instal dependensi melalui composer install --no-dev --optimize-autoloader. Gunakan MySQL kosong dengan akun khusus. Atur DB_CONNECTION=mysql dan variabel DB_HOST, DB_PORT, DB_DATABASE, DB_USERNAME, DB_PASSWORD. Jalankan php artisan migrate --force lalu php artisan config:cache. Document root web server harus backend/public. Atur fallback index.php, akses tulis storage dan bootstrap/cache, dan pantau worker serta scheduler melalui process manager.

## Batas kesiapan

- File deployment belum diuji di server publik. Tes lokal menggunakan SQLite. CI mengasumsikan root repositori GitHub adalah folder TalentLens.
- Gunakan pengelolaan secret, enkripsi disk dan backup database yang diuji pemulihannya. Pisahkan APP_KEY dari backup. Tentukan kebijakan retensi untuk backup, log dan berkas PDF yang sudah diekspor.
- Sebelum produksi, tambahkan pemindaian berkas, isolasi pemrosesan PDF dan batas sumber daya. Terapkan pembatasan akses operator serta tinjau ulang izin akses, prosedur penghapusan dan persetujuan. Saat ini pembacaan /desk menggunakan snapshot utuh dan parser PDF berjalan sinkron. Uji beban sebelum membuka kampanye besar.
- Verifikasi konfigurasi model dan pengolahan data pihak ketiga di staging. Jika tidak ingin mengirim data profesional ke OpenAI, biarkan key kosong. Batasi GitHub pada akses baca publik. Gunakan hanya data sintetis untuk pengujian.