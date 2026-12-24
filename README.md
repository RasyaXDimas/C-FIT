# C-FIT

C-FIT membantu pencari kerja memperbaiki CV secara jujur. CV berbentuk PDF atau gambar diubah menjadi HTML yang mempertahankan tata letak aslinya, lalu dinilai terhadap role yang dipilih. Bagian yang perlu diperbaiki ditandai langsung di atas CV, dan CV bisa dicocokkan dengan lowongan kerja.

## Menyalakan

Butuh Docker dengan Compose v2.

```bash
cp .env.example .env
# isi nilainya; cara membuat tiap secret tertulis di dalam file itu
docker compose up -d --build
docker compose ps
```

Buka <http://localhost:3000>. `web` tidak akan menyala bila ada variabel wajib yang kosong. Nama variabelnya tertulis di `docker compose logs web`.

| Bagian | Folder | Port dev |
|---|---|---|
| `web`: antarmuka, API, dan satu-satunya pemilik database | `apps/web` | 3000 |
| `parser`: CV menjadi HTML | `services/parser` | 8001 |
| `matcher`: penilaian dan kritik | `services/matcher` | 8002 |
| `scraper`: pengambilan lowongan | `services/scraper` | 8003 |

## Perintah

| Perintah | Dijalankan dari | Gunanya |
|---|---|---|
| `docker compose logs -f web` | akar repo | Mengikuti log |
| `docker compose exec parser pytest` | akar repo | Uji satu service Python |
| `ruff check services && ruff format --check services` | akar repo | Lint Python |
| `npm ci && npm run generate` | `apps/web` | Memasang paket, lalu membuat Prisma Client dan tipe rute |
| `npm run typecheck`, `npm run lint`, `npm test` | `apps/web` | Pemeriksaan kode web |
| `npm run test:e2e` | `apps/web` | Uji browser; stack harus menyala |

Semua pemeriksaan di atas juga berjalan di GitHub Actions pada setiap push ke `main` dan `dev`.

Untuk produksi:

```bash
docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d --build
```
