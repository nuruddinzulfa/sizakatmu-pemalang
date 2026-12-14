# SiZakatMu — Kabupaten Pemalang

Platform Tata Kelola Zakat *End-to-End* untuk **Lazismu Kabupaten Pemalang** (Capstone Project) yang menghubungkan 4 pilar utama:

1. **01 / Penghimpunan**: Kalkulator 5 jenis zakat (Profesi, Maal, Perdagangan, Pertanian Pemalang, Fitrah), simulasi pembayaran *Expo Sandbox*, penerbitan **Bukti Setor Zakat (BSZ)** ber-QR, dan unduh **BSZ PDF** resmi.
2. **02 / Prioritas SPK SAW**: Sistem Pendukung Keputusan metode **Simple Additive Weighting (SAW)** dengan 5 kriteria (`C1`–`C5`) untuk 8 Ashnaf, menampilkan transparansi **Matriks Keputusan ($X$) → Normalisasi ($R$) → Nilai Preferensi ($V$) & Ranking**.
3. **03 / Penyaluran Amil**: Pencatatan serah terima lapangan oleh Amil dengan validasi kepatuhan 8 Ashnaf yang otomatis memperbarui status jejak dana muzakki menjadi `Tersalurkan`.
4. **04 / Transparansi 14 Kecamatan Pemalang & ACR**: Papan sebaran 14 kecamatan Kabupaten Pemalang (Sub Timur, Sub Tengah, Sub Selatan) dan rasio efektivitas **ACR (*Allocation-to-Collection Ratio*)** real-time.

---

## Struktur Proyek

- `frontend/` — React 19 + TypeScript + Vite + Tailwind CSS v4
- `backend/` — Laravel 12 REST API + SQLite + `barryvdh/laravel-dompdf`

## Cara Menjalankan Lokal

### 1. Backend (Laravel 12 — PHP Server)
```powershell
cd backend
php artisan migrate:fresh --seed
php artisan serve
```
API berjalan di `http://127.0.0.1:8000/api/v1`.

### 2. Frontend (React 19 — Vite)
```powershell
cd frontend
npm install
npm run dev
```
Aplikasi berjalan di `http://localhost:5173`.

## Pengujian Otomatis (Backend)
```powershell
cd backend
php artisan test
```
