# 🛡️ DOKUMENTASI ARSITEKTUR DATABASE & SISTEM RIWAYAT CAT CPNS 2027

> **DOKUMEN INTEGRITAS SISTEM & KEAMANAN DATA**  
> *Tanggal Pencatatan*: 29 November 2026  
> *Sistem*: Simulasi Mandiri CAT CPNS 2027 (Standar BKN)  
> *URL Produksi*: https://tryout.ilhampradani.me/  
> *Database Backend*: Cloudflare D1 SQL Serverless  

---

## 1. Aturan Mutlak Integritas Database (STRICT ZERO-ALTERATION)

1. **Database Bank Soal (`cpns_bank_soal_combined.json`)**:
   - Total keseluruhan butir soal adalah **1.856 butir soal**.
     - TWK: 504 butir
     - TIU: 590 butir (Edisi 2027: 62 butir, Edisi Klasik: 528 butir)
     - TKP: 762 butir
   - **LARANGAN KERAS**: Tidak boleh ada agent AI, skrip, atau proses yang mengubah, menghapus, atau menimpa dataset bank soal ini tanpa persetujuan eksplisit dari pemilik sistem (User).
   - Seluruh perubahan penyeimbangan soal (seperti figural maksimal 4 soal) **WAJIB** dilakukan hanya di logika aplikasi peramban (`app.js`), bukan mengubah isi file JSON database.

---

## 2. Arsitektur Penyimpanan Cloudflare D1 Database

Tabel utama di Cloudflare D1 (`4287e278-9c81-4854-8c34-0227cd404964`):
- **Tabel**: `cpns_user_progress`
  - `user_id` (TEXT PRIMARY KEY): Email Google pengguna (contoh: `algojodua2@gmail.com`) atau UUID anonim.
  - `seen_questions` (TEXT JSON): Array ID soal yang pernah dilihat/dikerjakan.
  - `mastered_questions` (TEXT JSON): Array ID soal yang sudah dijawab benar.
  - `wrong_questions` (TEXT JSON): Array ID soal yang dijawab salah (untuk mode remedial).
  - `history` (TEXT JSON): Array rekaman setiap sesi ujian yang diselesaikan.
  - `settings` (TEXT JSON): Konfigurasi preferensi ujian pengguna.
  - `updated_at` (DATETIME): Timestamp update terakhir.

---

## 3. Struktur Rekaman Sesi Riwayat (Session Record Contract)

Setiap sesi ujian yang disimpan ke database D1 dan `localStorage` memiliki kontrak struktur data lengkap sebagai berikut:

```json
{
  "id": "ses_1732870445295",
  "date": "2026-11-29T08:54:05.295Z",
  "packetType": "full_simulation",
  "packetName": "Simulasi Lengkap SKD CAT (Standar BKN)",
  "totalQuestions": 87,
  "durationMinutes": 100,
  "isUntimed": false,
  "totalScore": 262,
  "twkScore": 50,
  "tiuScore": 25,
  "tkpScore": 187,
  "isAllPassed": false,
  "formasi": "UMUM",
  "wrongQuestionIds": [
    "twk-try-out-1-24", "twk-try-out-2-23", "tiu-try-out-1-29", "tkp-try-out-1-27", "..."
  ],
  "correctQuestionIds": [
    "twk-try-out-2-11", "tiu-try-out-1-28", "tkp-try-out-1-4", "..."
  ],
  "questionIds": [
    "twk-try-out-1-24", "..."
  ],
  "answers": {
    "twk-try-out-1-24": "B",
    "tiu-try-out-1-29": "C"
  },
  "ragu": {}
}
```

---

## 4. Mekanisme Rekonstruksi Pembahasan Riwayat (`viewPastSessionResult`)

1. **Mode Sesi Baru (Sesi dengan `questionIds` & `answers`)**:
   - Sistem memetakan langsung `questionIds` ke database soal (`qMap.get(id)`).
   - Urutan nomor 1 sampai N, jawaban peserta, dan status benar/salah 100% identik dengan apa yang dikerjakan saat ujian berlangsung.
2. **Mode Sesi Lawas (Sesi hanya dengan `wrongQuestionIds` & `correctQuestionIds`)**:
   - Sistem menggabungkan seluruh ID asli dari `correctQuestionIds` dan `wrongQuestionIds`.
   - Mengelompokkan dan mengurutkan secara teratur:
     - Nomor 1 s/d 30: **TWK**
     - Nomor 31 s/d 42 (atau 65): **TIU**
     - Nomor 43 s/d 87 (atau 110): **TKP**
   - Menandai secara presisi mana butir yang Benar (hijau) dan mana butir yang Salah (merah) sesuai rekaman resmi database D1.
   - Mengunci skor kumulatif (Total, TWK, TIU, TKP) agar selalu akurat dengan nilai yang tercetak pada sertifikat/rapor.
3. **Pencegahan Kebocoran Sesi Baru (`saveSession = false`)**:
   - Saat melihat pembahasan dari menu riwayat, sistem mengirimkan sinyal `calculateResultsWithOfficialRules(false)` agar **TIDAK membuat sesi skor 0 baru** di riwayat.

---

## 5. Ringkasan Kasus Sesi Skor 262 (Audit Bukti Database)

- **Akun**: `algojodua2@gmail.com`
- **Total Skor**: 262 (TWK: 50, TIU: 25, TKP: 187)
- **Komposisi Soal Asli di D1**:
  - TWK: 30 Soal (10 Benar $\times$ 5 = 50, 20 Salah)
  - TIU: 12 Soal (5 Benar $\times$ 5 = 25, 7 Salah)
  - TKP: 45 Soal (33 Opsi Poin Tinggi $\rightarrow$ 187)
  - Total Butir: **87 Soal Asli**.
- **Status Pembahasan Saat Ini**:
  - Seluruh 87 soal asli ini sudah terhubung ke lembar pembahasan dengan kunci jawaban, penjelasan resmi, dan status benar/salah yang presisi.

---
*Dokumen ini wajib dijadikan acuan oleh seluruh agen yang memelihara proyek CPNS CAT agar sistem tetap stabil, aman, dan data peserta tidak pernah hilang.*
