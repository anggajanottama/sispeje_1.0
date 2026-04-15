<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>SISPEJE - Pengembangan Aparatur</title>
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet">
    <link href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.min.css" rel="stylesheet">
    <style>
        body { background: #f1f5f9; font-family: 'Segoe UI', system-ui, sans-serif; min-height: 100vh;
            display: flex; align-items: center; justify-content: center; }
        .login-card { background: #fff; border-radius: 16px; padding: 40px 36px;
            box-shadow: 0 4px 24px rgba(0,0,0,0.09); width: 100%; max-width: 400px; }
        .brand-logo { width: 64px; height: 64px; object-fit: contain; }
        .btn-primary { background: #0066FF; border-color: #0066FF; }
        .btn-primary:hover { background: #0052cc; border-color: #0052cc; }
        .form-control { border-radius: 8px; }
        .form-label { font-weight: 500; font-size: .875rem; }
    </style>
</head>
<body>
    <div class="text-center px-3" style="width:100%;max-width:440px">
        <img src="<?= base_url('logo.jpg') ?>" alt="BKPSDM" class="brand-logo mb-3" onerror="this.style.display='none'">
        <h4 class="fw-bold mb-0">SISPEJE</h4>
        <p class="text-muted mb-1" style="font-size:.85rem">Sistem Pengolahan Data SPJ</p>
        <p class="text-muted mb-4" style="font-size:.78rem">Bidang Pengembangan Aparatur — BKPSDM Pamekasan</p>

        <div class="login-card">
            <h5 class="fw-semibold mb-4 text-start">Masuk ke Sistem</h5>

            <?php if ($error ?? null): ?>
                <div class="alert alert-danger py-2" style="font-size:.875rem">
                    <i class="bi bi-exclamation-triangle me-1"></i><?= esc($error) ?>
                </div>
            <?php endif; ?>
            <?php if ($success ?? null): ?>
                <div class="alert alert-success py-2" style="font-size:.875rem">
                    <i class="bi bi-check-circle me-1"></i><?= esc($success) ?>
                </div>
            <?php endif; ?>

            <form method="post" action="<?= site_url('login') ?>">
                <?= csrf_field() ?>
                <div class="mb-3">
                    <label class="form-label">Username</label>
                    <input type="text" name="username" class="form-control" placeholder="Masukkan username" required autofocus>
                </div>
                <div class="mb-4">
                    <label class="form-label">Password</label>
                    <input type="password" name="password" class="form-control" placeholder="Masukkan password" required>
                </div>
                <button type="submit" class="btn btn-primary w-100 py-2 fw-semibold">
                    <i class="bi bi-box-arrow-in-right me-1"></i> Masuk
                </button>
            </form>
        </div>
        <p class="text-muted mt-3" style="font-size:.78rem">Hubungi administrator jika mengalami masalah login</p>
    </div>
    <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js"></script>
</body>
</html>
