# Panduan Deploy SISPEJE ke Server Pribadi
## (Untuk Pemula / For Dummies)

**Sistem**: SISPEJE — Sistem Pengolahan Data SPJ  
**Bidang Pengembangan Aparatur — BKPSDM Pamekasan**

---

## DAFTAR ISI

1. [Kebutuhan Server](#1-kebutuhan-server)
2. [Cara Install PHP & MySQL (jika belum)](#2-cara-install-php--mysql-jika-belum)
3. [Cara Install Composer](#3-cara-install-composer)
4. [Copy File Aplikasi ke Server](#4-copy-file-aplikasi-ke-server)
5. [Buat Database MySQL](#5-buat-database-mysql)
6. [Konfigurasi File .env](#6-konfigurasi-file-env)
7. [Install Dependensi PHP](#7-install-dependensi-php)
8. [Jalankan Migrasi & Seeder](#8-jalankan-migrasi--seeder)
9. [Konfigurasi Web Server Apache](#9-konfigurasi-web-server-apache)
10. [Konfigurasi Web Server Nginx (alternatif)](#10-konfigurasi-web-server-nginx-alternatif)
11. [Pertama Kali Login](#11-pertama-kali-login)
12. [Ganti Password Default](#12-ganti-password-default)
13. [Troubleshooting / Solusi Masalah Umum](#13-troubleshooting--solusi-masalah-umum)

---

## 1. Kebutuhan Server

Pastikan server Anda memiliki:

| Kebutuhan | Versi Minimal | Cek dengan perintah |
|-----------|--------------|---------------------|
| **PHP** | 8.1 atau lebih baru (disarankan 8.3) | `php -v` |
| **MySQL** | 5.7 atau 8.x | `mysql --version` |
| **Apache** atau **Nginx** | Versi terbaru | `apache2 -v` atau `nginx -v` |
| **Composer** | Versi 2 | `composer --version` |

**PHP Extensions yang dibutuhkan** (biasanya sudah aktif):
- `intl`
- `mbstring`
- `json`
- `xml`
- `curl`
- `sqlite3` (opsional, untuk dev)
- `pdo_mysql`
- `mysqli`

Untuk cek extension PHP yang aktif: `php -m`

---

## 2. Cara Install PHP & MySQL (jika belum)

### Di Ubuntu/Debian:

```bash
# Update paket
sudo apt update

# Install PHP 8.3 dan extension yang dibutuhkan
sudo apt install php8.3 php8.3-cli php8.3-fpm php8.3-mysql php8.3-intl \
  php8.3-mbstring php8.3-xml php8.3-curl php8.3-zip php8.3-gd -y

# Install MySQL
sudo apt install mysql-server -y

# Aktifkan dan jalankan MySQL
sudo systemctl enable mysql
sudo systemctl start mysql
```

### Di CentOS/RHEL:

```bash
sudo yum install php php-mysqlnd php-intl php-mbstring php-xml php-curl php-zip -y
sudo yum install mysql-server -y
sudo systemctl enable mysqld
sudo systemctl start mysqld
```

---

## 3. Cara Install Composer

Composer adalah tools untuk mengelola dependensi PHP.

```bash
# Download installer Composer
curl -sS https://getcomposer.org/installer | php

# Pindahkan ke folder global
sudo mv composer.phar /usr/local/bin/composer

# Cek apakah berhasil
composer --version
```

---

## 4. Copy File Aplikasi ke Server

Ada dua cara: **via FTP/SFTP** atau **via Git**.

### Cara A: Upload Manual (FTP/SFTP)

1. Download folder `artifacts/sispeje/` dari Replit (klik kanan → Download)
2. Upload seluruh isi folder ke server menggunakan FileZilla atau WinSCP
3. Letakkan di: `/var/www/html/sispeje/` (untuk Apache)

### Cara B: Via SSH (dari Replit ke Server)

```bash
# Di terminal Replit atau terminal Anda
scp -r artifacts/sispeje/ user@IP_SERVER:/var/www/html/sispeje/
```

### Cara C: Clone dari Git (jika sudah di GitHub)

```bash
# Di server
cd /var/www/html/
git clone https://github.com/AKUN_ANDA/sispeje.git sispeje
```

Setelah upload, pastikan struktur folder di server:

```
/var/www/html/sispeje/
├── app/
├── public/          ← Ini yang diakses web browser
├── vendor/          ← Ini akan diisi oleh Composer nanti
├── writable/
├── .env
├── composer.json
└── ...
```

**Penting**: Folder `public/` adalah pintu masuk aplikasi. Web server harus diarahkan ke folder ini.

---

## 5. Buat Database MySQL

### Masuk ke MySQL:

```bash
mysql -u root -p
```
(Masukkan password root MySQL Anda)

### Buat database dan user baru:

```sql
-- Buat database
CREATE DATABASE sispeje CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Buat user khusus untuk aplikasi (GANTI password sesuai keinginan Anda)
CREATE USER 'sispeje_user'@'localhost' IDENTIFIED BY 'PasswordKuat123!';

-- Berikan akses ke database
GRANT ALL PRIVILEGES ON sispeje.* TO 'sispeje_user'@'localhost';

-- Terapkan perubahan
FLUSH PRIVILEGES;

-- Keluar dari MySQL
EXIT;
```

> **Catat** username, password, dan nama database yang Anda buat. Akan digunakan di langkah berikutnya.

---

## 6. Konfigurasi File .env

File `.env` berisi pengaturan utama aplikasi. Buka file ini di server:

```bash
nano /var/www/html/sispeje/.env
```

Cari dan ubah baris-baris berikut:

### 6.1 — Ubah Environment ke Production

```
CI_ENVIRONMENT = production
```

### 6.2 — Nonaktifkan index.php di URL (wajib)

Tambahkan atau pastikan baris ini ada di `.env`:
```
app.indexPage = ''
```

### 6.3 — Ubah baseURL sesuai domain/IP server Anda

Jika aplikasi diakses di root domain:
```
app.baseURL = 'http://DOMAIN_ATAU_IP_SERVER/'
```

Jika aplikasi diakses di subfolder (misal: `/sispeje/`):
```
app.baseURL = 'http://DOMAIN_ATAU_IP_SERVER/sispeje/'
```

Contoh nyata:
```
app.baseURL = 'http://192.168.1.100/sispeje/'
app.baseURL = 'http://bkpsdm-pamekasan.go.id/sispeje/'
```

### 6.4 — Konfigurasi Database MySQL

Cari bagian database (ada yang dikomentari dengan `#`), ubah menjadi:

```
database.default.hostname = localhost
database.default.database = sispeje
database.default.username = sispeje_user
database.default.password = PasswordKuat123!
database.default.DBDriver = MySQLi
database.default.DBPrefix =
database.default.port = 3306
```

### 6.5 — Nonaktifkan SQLite (Database Dev)

Cari baris yang ada `SQLite3` dan tambahkan `#` di depannya untuk menonaktifkan:

```
# database.default.DBDriver = SQLite3
# database.default.database = writable/sispeje.db
```

### 6.6 — Simpan file

Tekan `Ctrl+X`, lalu `Y`, lalu `Enter` untuk menyimpan.

---

## 7. Install Dependensi PHP

Masuk ke folder aplikasi dan jalankan Composer:

```bash
cd /var/www/html/sispeje/

# Install semua dependensi (tanpa tools pengembangan)
composer install --no-dev --optimize-autoloader
```

Tunggu hingga selesai. Ini akan membuat folder `vendor/` berisi library yang dibutuhkan.

---

## 8. Jalankan Migrasi & Seeder

Migrasi akan membuat tabel-tabel di database MySQL. Seeder akan mengisi data awal (user admin dan operator).

```bash
cd /var/www/html/sispeje/

# Buat tabel di database
php spark migrate

# Isi data awal (admin dan operator default)
php spark db:seed InitialSeeder
```

Jika berhasil, Anda akan melihat output seperti:
```
Running: CreateUsersTable
Running: CreateFiscalYearsTable
Running: CreateSubKegiatanTable
...
Seeded: InitialSeeder
```

---

## 9. Konfigurasi Web Server Apache

### 9.1 — Aktifkan mod_rewrite (wajib)

```bash
sudo a2enmod rewrite
sudo systemctl restart apache2
```

### 9.2 — Buat Virtual Host

```bash
sudo nano /etc/apache2/sites-available/sispeje.conf
```

Isi dengan konfigurasi berikut. **Ganti** `DOMAIN_ANDA` sesuai nama domain atau IP server:

```apache
<VirtualHost *:80>
    ServerName DOMAIN_ANDA
    DocumentRoot /var/www/html/sispeje/public

    <Directory /var/www/html/sispeje/public>
        Options Indexes FollowSymLinks
        AllowOverride All
        Require all granted
    </Directory>

    ErrorLog ${APACHE_LOG_DIR}/sispeje_error.log
    CustomLog ${APACHE_LOG_DIR}/sispeje_access.log combined
</VirtualHost>
```

> Jika aplikasi diakses di subfolder (bukan root domain), gunakan konfigurasi di bawah ini:

```apache
Alias /sispeje /var/www/html/sispeje/public

<Directory /var/www/html/sispeje/public>
    Options Indexes FollowSymLinks
    AllowOverride All
    Require all granted
</Directory>
```

### 9.3 — Aktifkan konfigurasi dan restart Apache

```bash
# Aktifkan site
sudo a2ensite sispeje.conf

# Nonaktifkan default site (opsional)
sudo a2dissite 000-default.conf

# Restart Apache
sudo systemctl restart apache2
```

### 9.4 — Atur permission folder

```bash
# Berikan hak akses folder writable ke web server
sudo chown -R www-data:www-data /var/www/html/sispeje/writable/
sudo chmod -R 775 /var/www/html/sispeje/writable/
```

---

## 10. Konfigurasi Web Server Nginx (alternatif)

Jika menggunakan Nginx:

```bash
sudo nano /etc/nginx/sites-available/sispeje
```

Isi dengan:

```nginx
server {
    listen 80;
    server_name DOMAIN_ANDA;
    root /var/www/html/sispeje/public;

    index index.php index.html;

    location / {
        try_files $uri $uri/ /index.php?$query_string;
    }

    location ~ \.php$ {
        include snippets/fastcgi-php.conf;
        fastcgi_pass unix:/var/run/php/php8.3-fpm.sock;
        fastcgi_param SCRIPT_FILENAME $realpath_root$fastcgi_script_name;
        include fastcgi_params;
    }

    location ~ /\.ht {
        deny all;
    }

    error_log /var/log/nginx/sispeje_error.log;
    access_log /var/log/nginx/sispeje_access.log;
}
```

```bash
# Aktifkan konfigurasi
sudo ln -s /etc/nginx/sites-available/sispeje /etc/nginx/sites-enabled/

# Test konfigurasi
sudo nginx -t

# Restart Nginx
sudo systemctl restart nginx
```

---

## 11. Pertama Kali Login

Buka browser dan akses:

```
http://DOMAIN_ATAU_IP_SERVER/
atau
http://DOMAIN_ATAU_IP_SERVER/sispeje/
```

Gunakan akun default berikut:

| Role | Username | Password |
|------|----------|----------|
| **Admin** | `admin` | `admin123` |
| **Operator** | `operator` | `operator123` |

> **SANGAT PENTING**: Segera ganti password setelah login pertama!

---

## 12. Ganti Password Default

Setelah login sebagai Admin:

1. Klik menu **Admin → Pengguna** di sidebar kiri
2. Klik tombol **Edit** di samping user `admin`
3. Masukkan password baru yang kuat (minimal 8 karakter, kombinasi huruf dan angka)
4. Klik **Simpan**
5. Ulangi untuk user `operator`

---

## 13. Troubleshooting / Solusi Masalah Umum

### ❌ Halaman 403 Forbidden

**Penyebab**: Apache tidak punya izin membaca folder aplikasi  
**Solusi**:
```bash
sudo chown -R www-data:www-data /var/www/html/sispeje/
sudo chmod -R 755 /var/www/html/sispeje/
sudo chmod -R 775 /var/www/html/sispeje/writable/
```

---

### ❌ Halaman 404 Not Found / URL tidak ditemukan

**Penyebab**: mod_rewrite Apache belum aktif, atau `.htaccess` tidak terbaca  
**Solusi**:
```bash
# Aktifkan mod_rewrite
sudo a2enmod rewrite
sudo systemctl restart apache2

# Pastikan AllowOverride All ada di konfigurasi Apache
# (lihat langkah 9.2)
```

---

### ❌ Error "CI_ENVIRONMENT is not defined"

**Penyebab**: File `.env` tidak terbaca  
**Solusi**: Pastikan file `.env` ada di root folder aplikasi (bukan di dalam `public/`)  
```bash
ls -la /var/www/html/sispeje/.env
```

---

### ❌ Error koneksi database

**Penyebab**: Konfigurasi database salah di `.env`  
**Solusi**:
1. Cek lagi username, password, dan nama database di `.env`
2. Test koneksi:
```bash
mysql -u sispeje_user -p sispeje
```
Jika bisa masuk, berarti konfigurasi sudah benar.

---

### ❌ Gambar logo tidak muncul

**Penyebab**: File `logo.jpg` tidak ada di folder `public/`  
**Solusi**: Pastikan file `logo.jpg` ada di `/var/www/html/sispeje/public/logo.jpg`

---

### ❌ Upload file SPJ gagal

**Penyebab**: Ukuran file melebihi batas (default: 1MB) atau folder upload tidak bisa ditulis  
**Solusi**:
```bash
# Berikan izin writable
sudo chown -R www-data:www-data /var/www/html/sispeje/writable/
sudo chmod -R 775 /var/www/html/sispeje/writable/
```

Untuk menaikkan batas upload, edit `/etc/php/8.3/apache2/php.ini`:
```ini
upload_max_filesize = 5M
post_max_size = 6M
```

---

### ❌ Halaman putih / blank setelah login

**Penyebab**: Error PHP tersembunyi  
**Solusi**: Aktifkan tampilan error sementara di `.env`:
```
CI_ENVIRONMENT = development
```
Setelah masalah teridentifikasi, kembalikan ke `production`.

---

### ❌ Session/Login selalu keluar sendiri

**Penyebab**: Folder session tidak bisa ditulis  
**Solusi**:
```bash
sudo chown -R www-data:www-data /var/www/html/sispeje/writable/session/
sudo chmod -R 775 /var/www/html/sispeje/writable/session/
```

---

## Ringkasan Perintah Penting

```bash
# Masuk ke folder aplikasi
cd /var/www/html/sispeje/

# Install dependensi
composer install --no-dev --optimize-autoloader

# Jalankan migrasi
php spark migrate

# Isi data awal
php spark db:seed InitialSeeder

# Rollback migrasi (jika perlu ulang)
php spark migrate:rollback

# Cek status migrasi
php spark migrate:status

# Cache route (percepat di production)
php spark optimize

# Restart Apache
sudo systemctl restart apache2

# Lihat log error Apache
sudo tail -f /var/log/apache2/sispeje_error.log

# Lihat log error CI4
tail -f /var/www/html/sispeje/writable/logs/log-$(date +%Y-%m-%d).log
```

---

## Kontak & Dukungan

Jika masih ada masalah, cek:
- **Log CI4**: `/var/www/html/sispeje/writable/logs/`
- **Log Apache**: `/var/log/apache2/sispeje_error.log`
- **Log MySQL**: `/var/log/mysql/error.log`

---

*Panduan ini dibuat untuk SISPEJE — Sistem Pengolahan Data SPJ*  
*Bidang Pengembangan Aparatur — BKPSDM Pamekasan*
