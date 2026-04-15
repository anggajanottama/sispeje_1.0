<?php
// Ambil semua tahun anggaran untuk selector
$_fyModel   = new \App\Models\FiscalYearModel();
$_allYears  = $_fyModel->orderBy('year', 'DESC')->findAll();
$_activeFY  = $_fyModel->getActive();

// Tahun yang sedang dipilih (dari session, atau fallback ke tahun aktif)
$_selFyId   = session()->get('selected_fy_id') ?? ($_activeFY['id'] ?? 0);
$_selFyObj  = $_fyModel->find($_selFyId);
if (!$_selFyObj && $_activeFY) {
    $_selFyId  = $_activeFY['id'];
    $_selFyObj = $_activeFY;
}
$_selFyLabel = $_selFyObj['label'] ?? 'Pilih Tahun';
?>
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>SISPEJE - Pengembangan Aparatur</title>
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet">
    <link href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.min.css" rel="stylesheet">
    <style>
        :root {
            --sidebar-width: 260px;
            --primary: #0066FF;
            --primary-dark: #0052cc;
            --sidebar-bg: #0f172a;
            --sidebar-text: #cbd5e1;
            --sidebar-hover: rgba(255,255,255,0.08);
            --sidebar-active: rgba(0,102,255,0.25);
        }
        body { background: #f1f5f9; font-family: 'Segoe UI', system-ui, sans-serif; min-height: 100vh; }
        /* Sidebar */
        .sidebar {
            position: fixed; top: 0; left: 0; height: 100vh;
            width: var(--sidebar-width); background: var(--sidebar-bg);
            display: flex; flex-direction: column; z-index: 1000; overflow-y: auto;
        }
        .sidebar-brand {
            display: flex; align-items: center; gap: 12px;
            padding: 20px 20px 16px; border-bottom: 1px solid rgba(255,255,255,0.08);
        }
        .sidebar-brand img { width: 42px; height: 42px; object-fit: contain; }
        .sidebar-brand-text { line-height: 1.2; }
        .sidebar-brand-text .name { font-size: 1rem; font-weight: 700; color: #fff; letter-spacing: .3px; }
        .sidebar-brand-text .sub  { font-size: 0.65rem; color: #94a3b8; }
        .sidebar-nav { padding: 12px 0; flex: 1; }
        .nav-section { font-size: 0.65rem; font-weight: 600; letter-spacing: .08em;
            color: #475569; padding: 10px 20px 4px; text-transform: uppercase; }
        .nav-item a {
            display: flex; align-items: center; gap: 10px;
            padding: 9px 20px; color: var(--sidebar-text); text-decoration: none;
            font-size: 0.875rem; border-radius: 0; transition: all .15s;
        }
        .nav-item a:hover { background: var(--sidebar-hover); color: #fff; }
        .nav-item a.active { background: var(--sidebar-active); color: #60a5fa; font-weight: 600; }
        .nav-item a i { font-size: 1rem; width: 20px; text-align: center; }
        .sidebar-footer {
            padding: 14px 20px; border-top: 1px solid rgba(255,255,255,0.08);
            font-size: 0.8rem; color: #64748b;
        }
        /* Main content */
        .main-wrapper { margin-left: var(--sidebar-width); min-height: 100vh; }
        .topbar {
            background: #fff; border-bottom: 1px solid #e2e8f0;
            padding: 12px 28px; display: flex; align-items: center; justify-content: space-between;
            position: sticky; top: 0; z-index: 900;
        }
        .topbar-title { font-size: 1.1rem; font-weight: 600; color: #0f172a; }
        .topbar-user { display: flex; align-items: center; gap: 10px; }
        .topbar-user .badge-role { font-size: 0.7rem; }
        .page-content { padding: 24px 28px; }
        /* Cards */
        .card { border: 1px solid #e2e8f0; border-radius: 12px; box-shadow: 0 1px 3px rgba(0,0,0,.06); }
        .card-header { background: #fff; border-bottom: 1px solid #e2e8f0; border-radius: 12px 12px 0 0 !important; padding: 16px 20px; }
        /* Stat cards */
        .stat-card { border-radius: 12px; padding: 20px; }
        .stat-card .stat-icon { width: 44px; height: 44px; border-radius: 10px;
            display: flex; align-items: center; justify-content: center; font-size: 1.3rem; }
        .stat-card .stat-value { font-size: 1.5rem; font-weight: 700; line-height: 1; margin-top: 12px; }
        .stat-card .stat-label { font-size: 0.78rem; color: #64748b; margin-top: 4px; }
        /* Alerts */
        .alert { border-radius: 10px; }
        /* Tables */
        .table th { font-size: 0.8rem; font-weight: 600; color: #64748b; text-transform: uppercase; letter-spacing: .04em; border-top: none; }
        .table td { vertical-align: middle; font-size: 0.875rem; }
        /* Buttons */
        .btn-primary { background: var(--primary); border-color: var(--primary); }
        .btn-primary:hover { background: var(--primary-dark); border-color: var(--primary-dark); }
        /* Rupiah formatting */
        .rupiah { font-variant-numeric: tabular-nums; }
        /* Progress bar */
        .progress { border-radius: 100px; height: 8px; }
        /* Responsive */
        @media (max-width: 768px) {
            .sidebar { transform: translateX(-100%); }
            .main-wrapper { margin-left: 0; }
        }
    </style>
</head>
<body>
    <!-- Sidebar -->
    <nav class="sidebar">
        <div class="sidebar-brand">
            <img src="<?= base_url('logo.jpg') ?>" alt="BKPSDM Pamekasan" onerror="this.style.display='none'">
            <div class="sidebar-brand-text">
                <div class="name">SISPEJE</div>
                <div class="sub">BKPSDM Pamekasan</div>
            </div>
        </div>
        <div class="sidebar-nav">
            <div class="nav-item">
                <a href="<?= site_url('dashboard') ?>" class="<?= str_contains(current_url(), '/dashboard') || current_url() === base_url('/') ? 'active' : '' ?>">
                    <i class="bi bi-grid-1x2-fill"></i> Dashboard
                </a>
            </div>
            <div class="nav-section">Anggaran</div>
            <div class="nav-item">
                <a href="<?= site_url('sub-kegiatan') ?>" class="<?= str_contains(current_url(), '/sub-kegiatan') ? 'active' : '' ?>">
                    <i class="bi bi-diagram-3-fill"></i> Sub Kegiatan
                </a>
            </div>
            <div class="nav-item">
                <a href="<?= site_url('transaksi') ?>" class="<?= str_contains(current_url(), '/transaksi') ? 'active' : '' ?>">
                    <i class="bi bi-receipt-cutoff"></i> Transaksi
                </a>
            </div>
            <div class="nav-item">
                <a href="<?= site_url('laporan') ?>" class="<?= str_contains(current_url(), '/laporan') ? 'active' : '' ?>">
                    <i class="bi bi-file-earmark-bar-graph-fill"></i> Laporan
                </a>
            </div>
            <?php if (session()->get('role') === 'admin'): ?>
            <div class="nav-section">Admin</div>
            <div class="nav-item">
                <a href="<?= site_url('tahun-anggaran') ?>" class="<?= str_contains(current_url(), '/tahun-anggaran') ? 'active' : '' ?>">
                    <i class="bi bi-calendar3"></i> Tahun Anggaran
                </a>
            </div>
            <div class="nav-item">
                <a href="<?= site_url('jenis-belanja') ?>" class="<?= str_contains(current_url(), '/jenis-belanja') ? 'active' : '' ?>">
                    <i class="bi bi-tags-fill"></i> Jenis Belanja
                </a>
            </div>
            <div class="nav-item">
                <a href="<?= site_url('admin/pengguna') ?>" class="<?= str_contains(current_url(), '/admin/pengguna') ? 'active' : '' ?>">
                    <i class="bi bi-people-fill"></i> Pengguna
                </a>
            </div>
            <?php endif; ?>
        </div>
        <div class="sidebar-footer">
            Sistem Pengolahan Data SPJ<br>Bidang Pengembangan Aparatur
        </div>
    </nav>

    <!-- Main -->
    <div class="main-wrapper">
        <div class="topbar">
            <div class="topbar-title"><?= esc($title ?? 'SISPEJE') ?></div>
            <div class="topbar-user">
                <!-- Selector Tahun Anggaran -->
                <?php if (!empty($_allYears)): ?>
                <div class="dropdown me-1">
                    <button class="btn btn-sm btn-outline-primary dropdown-toggle" type="button" data-bs-toggle="dropdown">
                        <i class="bi bi-calendar3"></i> <?= esc($_selFyLabel) ?>
                    </button>
                    <ul class="dropdown-menu dropdown-menu-end">
                        <li><span class="dropdown-header" style="font-size:.7rem">Pilih Tahun Anggaran</span></li>
                        <?php foreach ($_allYears as $_fy): ?>
                        <li>
                            <form method="post" action="<?= site_url('switch-fy') ?>">
                                <?= csrf_field() ?>
                                <input type="hidden" name="fy_id" value="<?= $_fy['id'] ?>">
                                <input type="hidden" name="back_url" value="dashboard">
                                <button type="submit" class="dropdown-item <?= $_fy['id'] == $_selFyId ? 'active' : '' ?>">
                                    <?= esc($_fy['label']) ?>
                                    <?php if ($_fy['is_active']): ?>
                                    <span class="badge bg-success ms-1" style="font-size:.6rem">Aktif</span>
                                    <?php endif; ?>
                                </button>
                            </form>
                        </li>
                        <?php endforeach; ?>
                    </ul>
                </div>
                <?php endif; ?>
                <span class="badge bg-<?= session()->get('role') === 'admin' ? 'primary' : 'secondary' ?> badge-role">
                    <?= ucfirst(session()->get('role')) ?>
                </span>
                <span class="text-muted" style="font-size:.85rem;"><?= esc(session()->get('full_name')) ?></span>
                <a href="<?= site_url('logout') ?>" class="btn btn-sm btn-outline-secondary">
                    <i class="bi bi-box-arrow-right"></i> Keluar
                </a>
            </div>
        </div>
        <div class="page-content">
            <?php if (session()->getFlashdata('success')): ?>
                <div class="alert alert-success alert-dismissible fade show" role="alert">
                    <i class="bi bi-check-circle me-2"></i><?= esc(session()->getFlashdata('success')) ?>
                    <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
                </div>
            <?php endif; ?>
            <?php if (session()->getFlashdata('error')): ?>
                <div class="alert alert-danger alert-dismissible fade show" role="alert">
                    <i class="bi bi-exclamation-triangle me-2"></i><?= esc(session()->getFlashdata('error')) ?>
                    <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
                </div>
            <?php endif; ?>
            <?= $this->renderSection('content') ?>
        </div>
    </div>

    <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js"></script>
    <script>
        function formatRupiah(num) {
            return 'Rp ' + Math.round(num).toLocaleString('id-ID');
        }
    </script>
    <?= $this->renderSection('scripts') ?>
</body>
</html>
