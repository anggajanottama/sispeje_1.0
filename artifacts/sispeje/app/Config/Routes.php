<?php

use CodeIgniter\Router\RouteCollection;

/** @var RouteCollection $routes */

$routes->get('/', 'DashboardController::index', ['filter' => 'auth']);
$routes->get('dashboard', 'DashboardController::index', ['filter' => 'auth']);

// Auth
$routes->get('login', 'AuthController::login');
$routes->post('login', 'AuthController::doLogin');
$routes->get('logout', 'AuthController::logout');

// Tahun Anggaran
$routes->group('tahun-anggaran', ['filter' => 'auth'], function ($routes) {
    $routes->get('/', 'FiscalYearController::index');
    $routes->post('/', 'FiscalYearController::store', ['filter' => 'admin']);
    $routes->post('(:num)/edit', 'FiscalYearController::update/$1', ['filter' => 'admin']);
    $routes->post('(:num)/hapus', 'FiscalYearController::delete/$1', ['filter' => 'admin']);
    $routes->post('(:num)/aktifkan', 'FiscalYearController::activate/$1', ['filter' => 'admin']);
});

// Sub Kegiatan
$routes->group('sub-kegiatan', ['filter' => 'auth'], function ($routes) {
    $routes->get('/', 'SubKegiatanController::index');
    $routes->post('/', 'SubKegiatanController::store', ['filter' => 'admin']);
    $routes->get('(:num)', 'SubKegiatanController::show/$1');
    $routes->post('(:num)/edit', 'SubKegiatanController::update/$1', ['filter' => 'admin']);
    $routes->post('(:num)/hapus', 'SubKegiatanController::delete/$1', ['filter' => 'admin']);
    $routes->post('(:num)/anggaran', 'SubKegiatanController::saveBudgets/$1', ['filter' => 'admin']);
});

// Jenis Belanja / Predefined Items
$routes->group('jenis-belanja', ['filter' => 'auth'], function ($routes) {
    $routes->get('/', 'PredefinedItemController::index');
    $routes->post('/', 'PredefinedItemController::store', ['filter' => 'admin']);
    $routes->post('(:num)/edit', 'PredefinedItemController::update/$1', ['filter' => 'admin']);
    $routes->post('(:num)/hapus', 'PredefinedItemController::delete/$1', ['filter' => 'admin']);
});

// Transaksi
$routes->group('transaksi', ['filter' => 'auth'], function ($routes) {
    $routes->get('/', 'TransactionController::index');
    $routes->get('baru', 'TransactionController::create');
    $routes->post('baru', 'TransactionController::store');
    $routes->get('(:num)/edit', 'TransactionController::edit/$1');
    $routes->post('(:num)/edit', 'TransactionController::update/$1');
    $routes->post('(:num)/hapus', 'TransactionController::delete/$1');
    $routes->get('(:num)/arsip', 'TransactionController::downloadArchive/$1');
});

// Laporan
$routes->group('laporan', ['filter' => 'auth'], function ($routes) {
    $routes->get('/', 'ReportController::index');
    $routes->get('export-laporan', 'ReportController::exportLaporan');
    $routes->get('export-transaksi', 'ReportController::exportTransaksi');
});

// Ganti Tahun Anggaran Aktif (session)
$routes->post('switch-fy', 'FiscalYearController::switchSession', ['filter' => 'auth']);

// Admin - Manajemen Pengguna
$routes->group('admin/pengguna', ['filter' => 'admin'], function ($routes) {
    $routes->get('/', 'AdminController::users');
    $routes->post('/', 'AdminController::storeUser');
    $routes->post('(:num)/edit', 'AdminController::updateUser/$1');
    $routes->post('(:num)/hapus', 'AdminController::deleteUser/$1');
});
