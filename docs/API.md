# API TalentLens

Aplikasi satu origin dengan sesi browser Laravel, cookie HttpOnly, CSRF dan Sanctum. GET /desk menginisialisasi sesi. Untuk POST gunakan Accept application/json, cookie sesi dan header X-XSRF-TOKEN dari cookie XSRF-TOKEN yang sudah di-URL-decode. Frontend/base.tsx memberi contoh. Isi berupa JSON kecuali unggahan multipart. Mutasi yang berhasil mengembalikan [] atau objek, lalu UI memuat ulang GET /desk. Waktu server UTC.

| Metode dan jalur | Masukan dan hasil |
| --- | --- |
| POST /auth/register | name, email dan password 10–72 karakter. Sesi dibuat, verifikasi dikirim |
| GET /verify/{id}/{hash} | URL bertanda tangan dari email |
| POST /auth/login, /auth/logout | email dan password untuk login, badan kosong untuk logout |
| POST /auth/forgot, /auth/reset | email untuk meminta tautan. Reset dengan email, token dan password baru |
| POST /auth/demo | kind Company atau Student Organization, sesi sintetis baru |
| GET /desk | user, jobs, spaces, entries, ai dan admin sesuai hak akses |
| POST /desk/verify | Kirim ulang verifikasi |
| POST /desk/space | name, kind, meta berisi color, logo, description, preferences, divisions dan manager. id opsional untuk edit. Hasil id |
| POST /desk/team | space, email dan role Recruiter, Member atau Remove, khusus owner |
| POST /desk/campaign | space, title, status Draft, Published, Closed atau Archived, spec dan id opsional. Hasil id |
| POST /desk/profile, /desk/clear | Simpan profil pribadi atau kosongkan profil, tanpa mengubah pengajuan |
| POST /desk/apply | id kampanye, name, position, q0 dst, consent, ai, export, fields profil. Hapus consent untuk draf baru. CV, Certificate dan pertanyaan File menerima PDF. remove[] untuk menghapus file saat koreksi |
| POST /desk/withdraw | id lamaran milik sendiri. Penghapusan langsung dan permanen |
| POST /desk/download | id lamaran dan key dari payload.files. Mengembalikan PDF privat |
| POST /desk/stage, /desk/note | id lamaran dan text. Tahap wajib sesuai spec.stages |
| POST /desk/meeting | id lamaran, starts UTC, place, host, instructions, status Scheduled, Cancelled atau Completed. Satu jadwal per lamaran |
| POST /desk/onboard | id lamaran, value boolean untuk direktori internal organisasi |
| POST /desk/news | space dan text. Semua anggota dan pendaftar yang sudah submit dapat membaca |
| POST /desk/summary, /desk/questions | id lamaran. Hasil quotes berupa pasangan source dan quote. Memerlukan izin AI dan key server |
| POST /desk/export | Catat permintaan cetak setelah validasi izin. Browser membuat PDF |
| POST /desk/ticket | text untuk admin |
| POST /desk/admin | type pause dengan value boolean, resolve dengan id tiket, atau value boolean dengan id pengguna untuk suspensi |

Contoh pembuatan kampanye setelah membuat workspace

```json
{
  "space": 1,
  "title": "Volunteer intake",
  "status": "Published",
  "spec": {
    "positions": "Events, Design",
    "stages": "Received, Interview, Decision recorded",
    "template": "Community Modern",
    "fields": [{"label":"Availability","type":"Short text","required":true}]
  }
}
```

GET /api/{owner}/{repo}/{section} menggunakan GitHub REST publik dengan cache 300 detik. Pilih info, languages, tree, readme, file?path=README.md atau commits?from=2026-01-01&to=2026-01-31&page=1. Batas pohon 20.000 entri, cuplikan file teks 150 KB, commit 100 per halaman. Penanda partial dan more menjelaskan hasil terpotong. Ringkasan commit memakai 90 hari. Issues dapat bernilai null saat pencarian tidak tersedia.

Batas per menit per grup berupa 12 autentikasi, 120 pembacaan desk, 60 mutasi desk dan 90 permintaan GitHub. Error JSON memakai message. 401 sesi, 403 izin, 404 data, 409 konflik, 419 CSRF, 422 validasi, 429 kuota, 502 gangguan upstream. Jangan mengirim credential GitHub atau OpenAI melalui browser.