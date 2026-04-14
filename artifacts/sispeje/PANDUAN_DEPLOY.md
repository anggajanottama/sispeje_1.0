# PANDUAN DEPLOY SISPEJE KE SERVER PRIBADI
## Sistem Pengolahan Data SPJ — Bidang Pengembangan Aparatur BKPSDM Pamekasan
### (Panduan Lengkap untuk Pemula)

---

## DAFTAR ISI

1. [Persiapan — Kebutuhan Server](#1-persiapan--kebutuhan-server)
2. [Install PHP 8.3](#2-install-php-83)
3. [Install MySQL 8](#3-install-mysql-8)
4. [Install Composer](#4-install-composer)
5. [Copy File Aplikasi ke Server](#5-copy-file-aplikasi-ke-server)
6. [Buat Database MySQL](#6-buat-database-mysql)
7. [Konfigurasi File .env](#7-konfigurasi-file-env)
8. [Install Dependensi PHP (Composer)](#8-install-dependensi-php-composer)
9. [Jalankan Migrasi & Data Awal](#9-jalankan-migrasi--data-awal)
10. [Konfigurasi Apache (Web Server)](#10-konfigurasi-apache-web-server)
11. [Konfigurasi Nginx (alternatif Apache)](#11-konfigurasi-nginx-alternatif-apache)
12. [Atur Hak Akses Folder](#12-atur-hak-akses-folder)
13. [Pertama Kali Login & Ganti Password](#13-pertama-kali-login--ganti-password)
14. [Troubleshooting — Solusi Masalah Umum](#14-troubleshooting--solusi-masalah-umum)
15. [Ringkasan Perintah Penting](#15-ringkasan-perintah-penting)

---

## 1. Persiapan — Kebutuhan Server

Sebelum mulai, pastikan server Anda memenuhi persyaratan berikut:

| Komponen | Versi Minimal | Cara Cek |
|----------|--------------|----------|
| **PHP** | 8.1+ (disarankan 8.3) | `php -v` |
| **MySQL** | 5.7+ atau 8.x | `mysql --version` |
| **Apache** atau **Nginx** | Terbaru | `apache2 -v` atau `nginx -v` |
| **Composer** | 2.x | `composer --version` |

**PHP Extensions yang wajib aktif:**

```bash
# Cek semua extension yang aktif
php -m

# Yang harus ada dalam daftar:
# intl, mbstring, json, xml, curl, zip, gd, fileinfo, pdo_mysql, mysqli
```

Jika ada yang kurang, install dengan:
```bash
sudo apt install php8.3-intl php8.3-mbstring php8.3-xml php8.3-curl \
  php8.3-zip php8.3-gd php8.3-fileinfo php8.3-mysql -y
```

---

## 2. Install PHP 8.3

### Ubuntu / Debian:

```bash
# Update sistem
sudo apt update && sudo apt upgrade -y

# Tambah repository PHP (jika PHP 8.3 belum tersedia)
sudo apt install software-properties-common -y
sudo add-apt-repository ppa:ondrej/php -y
sudo apt update

# Install PHP 8.3 beserta semua extension yang dibutuhkan
sudo apt install php8.3 php8.3-cli php8.3-fpm php8.3-mysql \
  php8.3-intl php8.3-mbstring php8.3-xml php8.3-curl \
  php8.3-zip php8.3-gd php8.3-fileinfo -y

# Cek versi PHP
php -v
```

Output yang diharapkan: `PHP 8.3.x ...`

### CentOS / Rocky Linux / RHEL:

```bash
sudo dnf install epel-release -y
sudo dnf install https://rpms.remirepo.net/enterprise/remi-release-9.rpm -y
sudo dnf module enable php:remi-8.3 -y
sudo dnf install php php-cli php-fpm php-mysqlnd php-intl \
  php-mbstring php-xml php-curl php-zip php-gd php-fileinfo -y
```

---

## 3. Install MySQL 8

### Ubuntu / Debian:

```bash
# Install MySQL Server
sudo apt install mysql-server -y

# Aktifkan dan jalankan
sudo systemctl enable mysql
sudo systemctl start mysql

# Cek status
sudo systemctl status mysql

# Amankan instalasi MySQL (ikuti panduan yang muncul)
sudo mysql_secure_installation
```

Saat `mysql_secure_installation` berjalan:
- **Remove anonymous users?** → Y
- **Disallow root login remotely?** → Y
- **Remove test database?** → Y
- **Reload privilege tables?** → Y

### CentOS / Rocky Linux:

```bash
sudo dnf install mysql-server -y
sudo systemctl enable mysqld
sudo systemctl start mysqld

# Lihat password root sementara
sudo grep 'temporary password' /var/log/mysqld.log

# Ubah password root
mysql_secure_installation
```

---

## 4. Install Composer

Composer adalah tools untuk mengelola library PHP (seperti PhpSpreadsheet yang dipakai untuk export Excel).

```bash
# Download installer
curl -sS https://getcomposer.org/installer -o composer-setup.php

# Install secara global
sudo php composer-setup.php --install-dir=/usr/local/bin --filename=composer

# Hapus file installer
rm composer-setup.php

# Cek versi
composer --version
```

Output yang diharapkan: `Composer version 2.x.x ...`

---

## 5. Copy File Aplikasi ke Server

Pilih salah satu cara di bawah ini:

### Cara A — Upload via FTP/SFTP (Paling Mudah)

1. **Download** folder `artifacts/sispeje/` dari Replit:
   - Di Replit, klik kanan folder `artifacts/sispeje` di panel kiri
   - Pilih **Download**
   - Ekstrak file zip yang terunduh

2. **Upload** ke server menggunakan **FileZilla** (gratis):
   - Buka FileZilla
   - Masukkan: Host = IP server, Username, Password, Port = 22
   - Drag-drop folder ke `/var/www/html/sispeje/`

### Cara B — Upload via Terminal (SCP)

```bash
# Jalankan perintah ini di komputer lokal Anda (bukan di server)
scp -r /path/ke/folder/sispeje/ user@IP_SERVER:/var/www/html/

# Contoh:
scp -r ./sispeje/ admin@192.168.1.100:/var/www/html/
```

### Cara C — Git Clone (jika sudah push ke GitHub)

```bash
# Di server, masuk ke folder web
cd /var/www/html/

# Clone repository
git clone https://github.com/USERNAME_ANDA/sispeje.git sispeje
```

### Hasil Akhir

Setelah upload, struktur folder di server harus seperti ini:

```
/var/www/html/sispeje/
├── app/                 ← Kode aplikasi (Controller, Model, Views)
│   ├── Config/
│   ├── Controllers/
│   ├── Database/
│   │   ├── Migrations/
│   │   └── Seeds/
│   ├── Filters/
│   ├── Models/
│   └── Views/
├── public/              ← ★ INI yang ditunjuk web server (document root)
│   ├── index.php
│   ├── logo.jpg
│   └── .htaccess
├── vendor/              ← Akan dibuat oleh Composer (langkah 8)
├── writable/            ← Log, session, cache (harus bisa ditulis)
├── .env                 ← ★ File konfigurasi utama (WAJIB diedit)
├── composer.json
└── spark               ← CLI tool untuk migrasi
```

> **PENTING**: Folder `public/` adalah pintu masuk aplikasi. Web server harus mengarah ke sini, bukan ke folder `sispeje/` utama.

---

## 6. Buat Database MySQL

### Masuk ke MySQL sebagai root:

```bash
sudo mysql -u root -p
```

> Jika MySQL baru diinstall dan belum ada password root: `sudo mysql`

### Buat database dan user:

```sql
-- Buat database baru
CREATE DATABASE sispeje
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

-- Buat user khusus untuk aplikasi
-- GANTI 'PasswordKuat123!' dengan password yang Anda inginkan
CREATE USER 'sispeje_user'@'localhost' IDENTIFIED BY 'PasswordKuat123!';

-- Berikan akses penuh ke database sispeje
GRANT ALL PRIVILEGES ON sispeje.* TO 'sispeje_user'@'localhost';

-- Simpan perubahan
FLUSH PRIVILEGES;

-- Cek hasilnya
SHOW DATABASES;

-- Keluar dari MySQL
EXIT;
```

> **Catat baik-baik:**
> - Nama database: `sispeje`
> - Username: `sispeje_user`
> - Password: *(password yang Anda tentukan)*

---

## 7. Konfigurasi File .env

File `.env` adalah file konfigurasi utama. Ini yang paling penting untuk diedit dengan benar.

```bash
# Buka file .env dengan editor nano
nano /var/www/html/sispeje/.env
```

### Isi lengkap file .env untuk production:

Hapus semua isi lama dan ganti dengan template berikut. Sesuaikan bagian yang ditandai `<GANTI_INI>`:

```
#--------------------------------------------------------------------
# ENVIRONMENT
#--------------------------------------------------------------------
CI_ENVIRONMENT = production

#--------------------------------------------------------------------
# APP SETTINGS
#--------------------------------------------------------------------
# WAJIB: Ganti sesuai URL akses aplikasi Anda
# Contoh jika di root domain:   http://192.168.1.100/
# Contoh jika di subfolder:     http://192.168.1.100/sispeje/
# Contoh dengan domain:         http://bkpsdm.pamekasan.go.id/sispeje/
app.baseURL = 'http://<DOMAIN_ATAU_IP>/<SUBFOLDER_JIKA_ADA>/'

# WAJIB: Jangan diubah, biarkan kosong agar URL bersih tanpa index.php
app.indexPage = ''

#--------------------------------------------------------------------
# DATABASE — MySQL Production
#--------------------------------------------------------------------
database.default.DBDriver   = MySQLi
database.default.hostname   = localhost
database.default.database   = sispeje
database.default.username   = sispeje_user
database.default.password   = PasswordKuat123!
database.default.DBPrefix   =
database.default.port       = 3306
database.default.charset    = utf8mb4
database.default.DBCollat   = utf8mb4_unicode_ci
```

### Contoh nyata untuk berbagai skenario:

**Skenario A — Akses lewat IP langsung di root:**
```
app.baseURL = 'http://192.168.1.100/'
```

**Skenario B — Akses lewat IP di subfolder /sispeje:**
```
app.baseURL = 'http://192.168.1.100/sispeje/'
```

**Skenario C — Akses lewat domain di subfolder:**
```
app.baseURL = 'http://bkpsdm.pamekasan.go.id/sispeje/'
```

**Skenario D — Akses lewat domain di root (domain khusus):**
```
app.baseURL = 'http://sispeje.pamekasan.go.id/'
```

### Simpan file:

Tekan `Ctrl+X` → ketik `Y` → tekan `Enter`

---

## 8. Install Dependensi PHP (Composer)

Langkah ini menginstall semua library PHP yang dibutuhkan, termasuk PhpSpreadsheet (untuk export Excel ke laporan).

```bash
# Masuk ke folder aplikasi
cd /var/www/html/sispeje/

# Install dependensi (mode production, tanpa dev tools)
composer install --no-dev --optimize-autoloader
```

Proses ini membutuhkan koneksi internet dan mungkin memakan waktu 1-3 menit. Tunggu sampai muncul:

```
Generating optimized autoload files
Generated optimized autoload files successfully
```

Jika muncul error memori:
```bash
php -d memory_limit=512M /usr/local/bin/composer install --no-dev --optimize-autoloader
```

---

## 9. Jalankan Migrasi & Data Awal

Migrasi akan membuat semua tabel di database MySQL. Seeder mengisi data awal (user admin dan operator).

```bash
cd /var/www/html/sispeje/

# Buat semua tabel di database
php spark migrate

# Isi data awal (user default)
php spark db:seed InitialSeeder
```

### Output yang diharapkan untuk migrasi:

```
Running: 2024-01-01-000001_CreateUsersTable
Running: 2024-01-01-000002_CreateFiscalYearsTable
Running: 2024-01-01-000003_CreateSubKegiatanTable
Running: 2024-01-01-000004_CreatePredefinedItemsTable
Running: 2024-01-01-000005_CreateSubKegiatanBudgetsTable
Running: 2024-01-01-000006_CreateTransactionsTable
```

### Output yang diharapkan untuk seeder:

```
Seeded: InitialSeeder
```

### Verifikasi tabel berhasil dibuat:

```bash
mysql -u sispeje_user -p sispeje -e "SHOW TABLES;"
```

Harus muncul daftar tabel: `fiscal_years`, `predefined_items`, `sub_kegiatan`, `sub_kegiatan_budgets`, `transactions`, `users`

---

## 10. Konfigurasi Apache (Web Server)

### 10.1 — Aktifkan mod_rewrite (wajib untuk CI4)

```bash
sudo a2enmod rewrite
sudo systemctl restart apache2
```

### 10.2A — Konfigurasi Virtual Host (jika aplikasi di root domain)

Gunakan ini jika aplikasi diakses di root domain, contoh: `http://sispeje.server.com/`

```bash
sudo nano /etc/apache2/sites-available/sispeje.conf
```

Isi dengan:

```apache
<VirtualHost *:80>
    ServerName GANTI_DOMAIN_ATAU_IP_ANDA
    DocumentRoot /var/www/html/sispeje/public

    <Directory /var/www/html/sispeje/public>
        Options Indexes FollowSymLinks MultiViews
        AllowOverride All
        Require all granted
    </Directory>

    ErrorLog  ${APACHE_LOG_DIR}/sispeje_error.log
    CustomLog ${APACHE_LOG_DIR}/sispeje_access.log combined
</VirtualHost>
```

Aktifkan:
```bash
sudo a2ensite sispeje.conf
sudo a2dissite 000-default.conf   # nonaktifkan default (opsional)
sudo systemctl reload apache2
```

### 10.2B — Konfigurasi Alias (jika aplikasi di subfolder /sispeje)

Gunakan ini jika aplikasi diakses di subfolder, contoh: `http://SERVER/sispeje/`

Tambahkan ke file konfigurasi Apache utama atau buat file baru:

```bash
sudo nano /etc/apache2/conf-available/sispeje.conf
```

Isi dengan:

```apache
Alias /sispeje /var/www/html/sispeje/public

<Directory /var/www/html/sispeje/public>
    Options Indexes FollowSymLinks MultiViews
    AllowOverride All
    Require all granted
</Directory>
```

Aktifkan:
```bash
sudo a2enconf sispeje
sudo systemctl reload apache2
```

### 10.3 — Verifikasi .htaccess berfungsi

File `public/.htaccess` sudah ada di dalam aplikasi. Isinya mengarahkan semua request ke `index.php`.

```bash
# Cek apakah .htaccess ada
ls -la /var/www/html/sispeje/public/.htaccess
```

Jika tidak ada, buat dengan isi berikut:

```bash
cat > /var/www/html/sispeje/public/.htaccess << 'EOF'
<IfModule mod_rewrite.c>
    RewriteEngine On
    RewriteBase /

    RewriteCond %{REQUEST_FILENAME} !-f
    RewriteCond %{REQUEST_FILENAME} !-d
    RewriteRule ^(.*)$ index.php/$1 [L]
</IfModule>
EOF
```

> **Jika menggunakan subfolder** `/sispeje/`, ubah `RewriteBase /` menjadi `RewriteBase /sispeje/`

---

## 11. Konfigurasi Nginx (alternatif Apache)

Lewati bagian ini jika sudah menggunakan Apache di langkah 10.

```bash
sudo nano /etc/nginx/sites-available/sispeje
```

### Untuk aplikasi di root domain:

```nginx
server {
    listen 80;
    server_name GANTI_DOMAIN_ATAU_IP_ANDA;
    root /var/www/html/sispeje/public;

    index index.php index.html;
    charset utf-8;

    location / {
        try_files $uri $uri/ /index.php?$query_string;
    }

    location ~ \.php$ {
        fastcgi_pass unix:/var/run/php/php8.3-fpm.sock;
        fastcgi_index index.php;
        fastcgi_param SCRIPT_FILENAME $realpath_root$fastcgi_script_name;
        include fastcgi_params;
    }

    location ~ /\.(ht|env) {
        deny all;
    }

    # Batas ukuran upload file (sesuaikan jika perlu)
    client_max_body_size 10M;

    error_log  /var/log/nginx/sispeje_error.log;
    access_log /var/log/nginx/sispeje_access.log;
}
```

### Untuk aplikasi di subfolder /sispeje:

```nginx
server {
    listen 80;
    server_name GANTI_DOMAIN_ATAU_IP_ANDA;
    root /var/www/html;

    location /sispeje/ {
        alias /var/www/html/sispeje/public/;
        try_files $uri $uri/ /sispeje/index.php?$query_string;

        location ~ \.php$ {
            fastcgi_pass unix:/var/run/php/php8.3-fpm.sock;
            fastcgi_index index.php;
            fastcgi_param SCRIPT_FILENAME /var/www/html/sispeje/public$fastcgi_script_name;
            include fastcgi_params;
        }
    }
}
```

### Aktifkan dan restart Nginx:

```bash
# Buat symlink untuk mengaktifkan konfigurasi
sudo ln -s /etc/nginx/sites-available/sispeje /etc/nginx/sites-enabled/

# Test konfigurasi (pastikan tidak ada error)
sudo nginx -t

# Restart Nginx
sudo systemctl restart nginx
```

---

## 12. Atur Hak Akses Folder

Langkah ini wajib dilakukan agar PHP bisa menulis log, session, dan cache.

```bash
# Berikan kepemilikan ke user web server (www-data untuk Apache/Nginx di Ubuntu)
sudo chown -R www-data:www-data /var/www/html/sispeje/writable/

# Atur permission
sudo chmod -R 775 /var/www/html/sispeje/writable/

# Pastikan folder writable ada
ls -la /var/www/html/sispeje/writable/
```

Anda harus melihat folder: `cache/`, `debugbar/`, `logs/`, `session/`, `uploads/`

```bash
# Jika folder session atau cache belum ada, buat manual:
sudo mkdir -p /var/www/html/sispeje/writable/{cache,logs,session,uploads}
sudo chown -R www-data:www-data /var/www/html/sispeje/writable/
sudo chmod -R 775 /var/www/html/sispeje/writable/
```

---

## 13. Pertama Kali Login & Ganti Password

### Buka browser dan akses aplikasi:

- Jika di root domain: `http://IP_ATAU_DOMAIN/`
- Jika di subfolder: `http://IP_ATAU_DOMAIN/sispeje/`

Anda akan langsung diarahkan ke halaman login.

### Akun bawaan (default):

| Role | Username | Password | Akses |
|------|----------|----------|-------|
| **Admin** | `admin` | `admin123` | Semua fitur termasuk manajemen user |
| **Operator** | `operator` | `operator123` | Input transaksi, lihat laporan |

> ⚠️ **WAJIB**: Ganti kedua password ini segera setelah login pertama!

### Cara ganti password:

1. Login sebagai **admin**
2. Klik menu **Admin → Pengguna** di sidebar kiri
3. Klik tombol **Edit** di samping user `admin`
4. Isi field **Password Baru** dengan password kuat (min. 8 karakter, kombinasi huruf + angka + simbol)
5. Klik **Simpan**
6. Ulangi untuk user `operator`

### Cara ganti password operator (login sebagai admin):

Operator tidak bisa ganti password sendiri — hanya admin yang bisa mengubahnya melalui menu Pengguna.

---

## 14. Troubleshooting — Solusi Masalah Umum

### ❌ Halaman 403 Forbidden

**Penyebab**: Web server tidak punya izin membaca folder aplikasi.

```bash
# Perbaiki kepemilikan file
sudo chown -R www-data:www-data /var/www/html/sispeje/

# Perbaiki permission
sudo find /var/www/html/sispeje/ -type d -exec chmod 755 {} \;
sudo find /var/www/html/sispeje/ -type f -exec chmod 644 {} \;
sudo chmod -R 775 /var/www/html/sispeje/writable/
```

---

### ❌ Halaman 404 Not Found (semua URL selain halaman utama)

**Penyebab**: `mod_rewrite` Apache belum aktif, atau `.htaccess` tidak dibaca.

```bash
# 1. Aktifkan mod_rewrite
sudo a2enmod rewrite
sudo systemctl restart apache2

# 2. Pastikan AllowOverride All ada di konfigurasi Apache (lihat langkah 10)

# 3. Cek apakah .htaccess ada
ls -la /var/www/html/sispeje/public/.htaccess
```

Untuk Nginx: pastikan konfigurasi `try_files` sudah benar (lihat langkah 11).

---

### ❌ URL mengandung /index.php/ (contoh: /index.php/dashboard)

**Penyebab**: Setting `app.indexPage` di file `.env` belum diset kosong.

**Solusi**: Buka `.env` dan pastikan ada baris ini:
```
app.indexPage = ''
```

---

### ❌ Setelah login langsung keluar / redirect ke login lagi

**Penyebab**: Salah satu dari:
1. `app.baseURL` di `.env` tidak sesuai dengan URL yang diakses di browser
2. Folder `writable/session/` tidak bisa ditulis

**Solusi**:
```bash
# Perbaiki folder session
sudo chown -R www-data:www-data /var/www/html/sispeje/writable/session/
sudo chmod -R 775 /var/www/html/sispeje/writable/session/
```

Pastikan baseURL di `.env` **persis sama** dengan URL yang Anda ketik di browser:
- Jika akses via `http://192.168.1.100/sispeje/` → baseURL harus `http://192.168.1.100/sispeje/`
- Jika akses via `http://sispeje.server.local/` → baseURL harus `http://sispeje.server.local/`

---

### ❌ Login selalu gagal (username/password salah padahal sudah benar)

**Penyebab**: Data seeder belum dijalankan, atau database belum terhubung.

```bash
cd /var/www/html/sispeje/

# Cek apakah tabel users ada dan berisi data
mysql -u sispeje_user -p sispeje -e "SELECT id, username, role FROM users;"
```

Jika tabel kosong atau tidak ada:
```bash
php spark migrate
php spark db:seed InitialSeeder
```

---

### ❌ Error koneksi database

**Penyebab**: Konfigurasi database di `.env` salah.

```bash
# Test koneksi MySQL secara langsung
mysql -u sispeje_user -p -h localhost sispeje

# Jika berhasil masuk, konfigurasi database sudah benar
```

Cek `.env` — pastikan tidak ada spasi di sekitar tanda `=`:
```
# BENAR:
database.default.password = PasswordKuat123!

# SALAH (jangan ada tanda kutip):
database.default.password = "PasswordKuat123!"
```

---

### ❌ Export Excel tidak berfungsi

**Penyebab**: Library PhpSpreadsheet belum terinstall.

```bash
cd /var/www/html/sispeje/

# Pastikan vendor ada
ls vendor/phpoffice/

# Jika tidak ada, jalankan ulang:
composer install --no-dev --optimize-autoloader
```

---

### ❌ Upload file SPJ gagal / ukuran file terlalu besar

**Penyebab**: Batas upload PHP terlalu kecil.

```bash
# Temukan file php.ini yang aktif
php --ini | grep "Loaded Configuration"

# Edit file php.ini
sudo nano /etc/php/8.3/apache2/php.ini
```

Cari dan ubah nilai berikut:
```ini
upload_max_filesize = 10M
post_max_size = 12M
max_execution_time = 60
memory_limit = 256M
```

Restart Apache:
```bash
sudo systemctl restart apache2
```

---

### ❌ Gambar logo tidak muncul

**Penyebab**: File `logo.jpg` tidak ada di folder `public/`.

```bash
# Cek keberadaan logo
ls -la /var/www/html/sispeje/public/logo.jpg

# Jika tidak ada, copy dari tempat lain atau upload manual
```

---

### ❌ Halaman putih / blank sama sekali

**Penyebab**: Error PHP tersembunyi di mode production.

**Solusi sementara** — aktifkan mode development untuk melihat error:
```bash
nano /var/www/html/sispeje/.env
```

Ubah:
```
CI_ENVIRONMENT = development
```

Refresh browser, catat error yang muncul, lalu kembalikan ke `production` setelah masalah terselesaikan.

---

### ❌ Cek log error aplikasi

```bash
# Log CI4 (CodeIgniter)
tail -50 /var/www/html/sispeje/writable/logs/log-$(date +%Y-%m-%d).log

# Log Apache
sudo tail -50 /var/log/apache2/sispeje_error.log

# Log Nginx
sudo tail -50 /var/log/nginx/sispeje_error.log

# Log MySQL
sudo tail -50 /var/log/mysql/error.log
```

---

## 15. Ringkasan Perintah Penting

```bash
#=============================================================
# SETUP AWAL (jalankan sekali saat pertama deploy)
#=============================================================

cd /var/www/html/sispeje/

# 1. Install dependensi PHP
composer install --no-dev --optimize-autoloader

# 2. Buat tabel database
php spark migrate

# 3. Isi data awal (user admin + operator)
php spark db:seed InitialSeeder

# 4. Atur permission folder
sudo chown -R www-data:www-data writable/
sudo chmod -R 775 writable/


#=============================================================
# PEMELIHARAAN RUTIN
#=============================================================

# Cek status migrasi
php spark migrate:status

# Rollback migrasi terakhir (hati-hati: data bisa hilang)
php spark migrate:rollback

# Optimasi cache untuk production
php spark optimize

# Bersihkan cache
php spark cache:clear


#=============================================================
# RESTART WEB SERVER
#=============================================================

# Apache
sudo systemctl restart apache2

# Nginx
sudo systemctl restart nginx

# PHP-FPM
sudo systemctl restart php8.3-fpm


#=============================================================
# MONITORING LOG
#=============================================================

# Log real-time CI4
tail -f /var/www/html/sispeje/writable/logs/log-$(date +%Y-%m-%d).log

# Log Apache
sudo tail -f /var/log/apache2/sispeje_error.log

# Log Nginx
sudo tail -f /var/log/nginx/sispeje_error.log


#=============================================================
# UPDATE APLIKASI (jika ada versi baru)
#=============================================================

cd /var/www/html/sispeje/

# 1. Backup database dulu!
mysqldump -u sispeje_user -p sispeje > backup_sispeje_$(date +%Y%m%d).sql

# 2. Copy file baru
# (upload file baru via FTP/SCP)

# 3. Update dependensi
composer install --no-dev --optimize-autoloader

# 4. Jalankan migrasi baru (jika ada)
php spark migrate

# 5. Bersihkan cache
php spark cache:clear
```

---

## Checklist Deploy (Centang Satu per Satu)

```
[ ] PHP 8.1+ terinstall (cek: php -v)
[ ] MySQL terinstall dan berjalan (cek: systemctl status mysql)
[ ] Composer terinstall (cek: composer --version)
[ ] File aplikasi sudah dicopy ke /var/www/html/sispeje/
[ ] Database 'sispeje' sudah dibuat di MySQL
[ ] File .env sudah diedit:
    [ ] CI_ENVIRONMENT = production
    [ ] app.baseURL = sesuai URL server
    [ ] app.indexPage = ''   ← JANGAN SAMPAI LUPA!
    [ ] Database credentials sudah diisi
[ ] composer install sudah dijalankan (folder vendor/ ada)
[ ] php spark migrate sudah dijalankan (tabel database terbuat)
[ ] php spark db:seed InitialSeeder sudah dijalankan (user terbuat)
[ ] Apache/Nginx sudah dikonfigurasi dengan benar
[ ] mod_rewrite Apache sudah aktif (a2enmod rewrite)
[ ] Permission folder writable/ sudah diatur (www-data)
[ ] Bisa login dengan admin / admin123
[ ] Bisa login dengan operator / operator123
[ ] Password sudah diganti dari default
```

---

*SISPEJE — Sistem Pengolahan Data SPJ*  
*Bidang Pengembangan Aparatur — BKPSDM Pamekasan*  
*Dibuat dengan CodeIgniter 4 + PHP 8.3 + MySQL 8 + Bootstrap 5*
