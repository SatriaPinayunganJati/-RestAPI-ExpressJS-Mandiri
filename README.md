<<<<<<< HEAD
# REST API Manajemen Produk - Express.js

Ini adalah REST API sederhana untuk manajemen produk menggunakan Express.js dan SQLite.

## Instalasi & Menjalankan

### 1. Install Dependencies
```bash
npm install
```

### 2. Jalankan Server
```bash
npm start
```

Server akan berjalan di `http://127.0.0.1:8080`

Halaman web tersedia di `http://127.0.0.1:8080/` untuk tambah dan lihat produk.

## API Endpoints

### 1. GET /api/products
**Menampilkan semua produk**

```bash
curl http://127.0.0.1:8080/api/products
```

Response:
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "name": "Nasi Goreng",
      "price": 25000,
      "stock": 50,
      "category": "Makanan"
    }
  ],
  "count": 1
}
```

### 2. GET /api/products/:id
**Menampilkan produk berdasarkan ID**

```bash
curl http://127.0.0.1:8080/api/products/1
```

### 3. POST /api/products
**Menambah produk baru**

```bash
curl -X POST http://127.0.0.1:8080/api/products \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Nasi Goreng",
    "price": 25000,
    "stock": 50,
    "category": "Makanan"
  }'
```

**Required fields:** name, price, stock, category

### 4. PUT /api/products/:id
**Mengupdate data produk (Harga/Stok)**

```bash
curl -X PUT http://127.0.0.1:8080/api/products/1 \
  -H "Content-Type: application/json" \
  -d '{
    "price": 30000,
    "stock": 45
  }'
```

Bisa update salah satu atau semua field (name, price, stock, category)

### 5. DELETE /api/products/:id
**Menghapus produk**

```bash
curl -X DELETE http://127.0.0.1:8080/api/products/1
```

## Contoh Data Produk

Kategori yang bisa digunakan:
- **Makanan** (Food)
- **Minuman** (Beverage)
- **Alat Tulis** (Stationery)

## Database

Database SQLite akan dibuat otomatis di `products.db` saat server pertama kali dijalankan.

### Schema Tabel Produk:
```sql
CREATE TABLE products (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  price INTEGER NOT NULL,
  stock INTEGER NOT NULL,
  category TEXT NOT NULL
)
```

## Testing dengan Postman

1. Import collection atau buat request baru
2. Gunakan endpoint-endpoint di atas dengan method yang sesuai
3. Pastikan `Content-Type: application/json` untuk POST dan PUT

## Troubleshooting

- **Port 8080 sudah digunakan?** Ubah `PORT` di `server.js`
- **Database error?** Hapus file `products.db` dan jalankan ulang server
- **Module not found?** Jalankan `npm install` terlebih dahulu

