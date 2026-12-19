# Yucatz Origins — Whitelist Website (Vercel)

Paket lengkap: website animasi + form whitelist + halaman admin + penyimpanan data di Vercel.

## Isi folder

- `index.html` — website utama (animasi, banner 2.5D, quest follow/like/RT/comment, form whitelist)
- `admin.html` — halaman admin untuk melihat & download daftar pendaftar
- `api/whitelist.js` — menerima pendaftaran, menyimpan ke storage, menolak wallet duplikat
- `api/admin.js` — menampilkan daftar, hanya dengan admin key yang benar
- `assets/` — gambar karakter
- `package.json` — wajib ada, jangan dihapus

## Cara setting

### 1. Upload ke GitHub
Buat repo baru, upload SEMUA isi folder ini (index.html harus di root repo, bukan di dalam subfolder).

### 2. Deploy di Vercel
Di vercel.com → Add New → Project → import repo GitHub tadi → Deploy. Tidak perlu setting build apa pun.

### 3. Tambahkan storage (data pendaftar disimpan di sini)
Di project Vercel kamu → tab **Storage** → **Create Database** → pilih **Upstash Redis** (gratis) → buat, lalu **Connect** ke project ini.
Vercel otomatis menambahkan environment variable `KV_REST_API_URL` dan `KV_REST_API_TOKEN`. Kamu tidak perlu isi manual.

### 4. Buat admin key
Di project Vercel → **Settings** → **Environment Variables** → tambah:
- Name: `ADMIN_KEY`
- Value: password rahasia buatanmu sendiri (panjang & acak, jangan dibagikan ke siapa pun)

### 5. Redeploy
Setelah storage terhubung dan ADMIN_KEY ditambah: tab **Deployments** → deployment terakhir → menu `...` → **Redeploy**. Langkah ini wajib, supaya website membaca setting baru.

## Cara pakai

- Pengunjung: buka website → selesaikan quest X → isi wallet + username X → Submit. Satu wallet hanya bisa daftar sekali.
- Admin: buka `https://domain-kamu.vercel.app/admin.html` → masukkan admin key → **Load list** → daftar pendaftar tampil → **Download CSV** untuk allowlist mint.

## Catatan

- Quest like/RT/comment saat ini membuka profil https://x.com/yucatzorg. Setelah kamu membuat post whitelist resmi, ganti link tombol quest di `index.html` ke link post tersebut (cari `https://x.com/yucatzorg`).
- Admin key jangan pernah ditaruh di index.html atau dibagikan. Key hanya ada di Environment Variables Vercel.
- Kalau form menampilkan "Storage is not configured yet", berarti langkah 3 atau 5 belum dilakukan.
