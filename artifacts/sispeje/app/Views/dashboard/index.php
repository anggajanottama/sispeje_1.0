<?= $this->extend('layouts/main') ?>
<?= $this->section('content') ?>

<?php
function rupiah($n) { return 'Rp ' . number_format((float)$n, 0, ',', '.'); }
$pagu = (float)($stats['total_pagu'] ?? 0);
$real = (float)($stats['total_belanja'] ?? 0);
$pct  = $pagu > 0 ? min(100, round($real / $pagu * 100, 1)) : 0;
?>

<!-- Stat Cards -->
<div class="row g-3 mb-4">
    <div class="col-6 col-md-3">
        <div class="card stat-card h-100">
            <div class="stat-icon bg-primary bg-opacity-10 text-primary">
                <i class="bi bi-calendar3"></i>
            </div>
            <div class="stat-value text-primary"><?= esc($activeFY['label'] ?? '-') ?></div>
            <div class="stat-label">Tahun Anggaran Aktif</div>
        </div>
    </div>
    <div class="col-6 col-md-3">
        <div class="card stat-card h-100">
            <div class="stat-icon bg-success bg-opacity-10 text-success">
                <i class="bi bi-currency-dollar"></i>
            </div>
            <div class="stat-value text-success" style="font-size:1.1rem"><?= rupiah($stats['total_pagu']) ?></div>
            <div class="stat-label">Total Pagu Anggaran</div>
        </div>
    </div>
    <div class="col-6 col-md-3">
        <div class="card stat-card h-100">
            <div class="stat-icon bg-warning bg-opacity-10 text-warning">
                <i class="bi bi-graph-up-arrow"></i>
            </div>
            <div class="stat-value text-warning" style="font-size:1.1rem"><?= rupiah($stats['total_belanja']) ?></div>
            <div class="stat-label">Total Realisasi</div>
        </div>
    </div>
    <div class="col-6 col-md-3">
        <div class="card stat-card h-100">
            <div class="stat-icon bg-info bg-opacity-10 text-info">
                <i class="bi bi-receipt-cutoff"></i>
            </div>
            <div class="stat-value text-info"><?= $stats['total_transaksi'] ?></div>
            <div class="stat-label">Total Transaksi</div>
        </div>
    </div>
</div>

<!-- Absorption Bar -->
<?php if ($activeFY): ?>
<div class="card mb-4">
    <div class="card-body p-3">
        <div class="d-flex justify-content-between align-items-center mb-2">
            <span class="fw-semibold" style="font-size:.9rem">Serapan Anggaran <?= esc($activeFY['label']) ?></span>
            <span class="badge bg-primary"><?= $pct ?>%</span>
        </div>
        <div class="progress">
            <div class="progress-bar bg-primary" style="width:<?= $pct ?>%"></div>
        </div>
        <div class="d-flex justify-content-between mt-2" style="font-size:.78rem; color:#64748b">
            <span>Realisasi: <?= rupiah($real) ?></span>
            <span>Pagu: <?= rupiah($pagu) ?></span>
        </div>
    </div>
</div>
<?php endif; ?>

<div class="row g-3">
    <!-- Sub Kegiatan -->
    <div class="col-lg-7">
        <div class="card">
            <div class="card-header d-flex justify-content-between align-items-center">
                <span class="fw-semibold">Sub Kegiatan</span>
                <a href="<?= site_url('sub-kegiatan') ?>" class="btn btn-sm btn-outline-primary">Lihat Semua</a>
            </div>
            <div class="table-responsive">
                <table class="table table-hover mb-0">
                    <thead class="table-light">
                        <tr>
                            <th>Kode</th>
                            <th>Nama Sub Kegiatan</th>
                            <th class="text-end">Pagu</th>
                            <th class="text-end">Realisasi</th>
                            <th>Serapan</th>
                        </tr>
                    </thead>
                    <tbody>
                        <?php if (empty($subKegiatanList)): ?>
                        <tr><td colspan="5" class="text-center text-muted py-4">Belum ada data sub kegiatan</td></tr>
                        <?php else: ?>
                        <?php foreach ($subKegiatanList as $sk):
                            $skPagu = (float)$sk['pagu'];
                            $skReal = (float)$sk['realisasi'];
                            $skPct  = $skPagu > 0 ? min(100, round($skReal / $skPagu * 100)) : 0;
                        ?>
                        <tr>
                            <td><span class="badge bg-light text-dark border"><?= esc($sk['code']) ?></span></td>
                            <td style="max-width:180px"><span class="text-truncate d-block" title="<?= esc($sk['name']) ?>"><?= esc($sk['name']) ?></span></td>
                            <td class="text-end rupiah" style="font-size:.8rem"><?= rupiah($sk['pagu']) ?></td>
                            <td class="text-end rupiah" style="font-size:.8rem"><?= rupiah($sk['realisasi']) ?></td>
                            <td>
                                <div class="d-flex align-items-center gap-2">
                                    <div class="progress flex-grow-1" style="height:6px">
                                        <div class="progress-bar <?= $skPct >= 90 ? 'bg-danger' : ($skPct >= 70 ? 'bg-warning' : 'bg-success') ?>" style="width:<?= $skPct ?>%"></div>
                                    </div>
                                    <small class="text-muted"><?= $skPct ?>%</small>
                                </div>
                            </td>
                        </tr>
                        <?php endforeach; ?>
                        <?php endif; ?>
                    </tbody>
                </table>
            </div>
        </div>
    </div>

    <!-- Recent Transactions -->
    <div class="col-lg-5">
        <div class="card">
            <div class="card-header d-flex justify-content-between align-items-center">
                <span class="fw-semibold">Transaksi Terbaru</span>
                <a href="<?= site_url('transaksi') ?>" class="btn btn-sm btn-outline-primary">Lihat Semua</a>
            </div>
            <div class="list-group list-group-flush rounded-bottom">
                <?php if (empty($recentTx)): ?>
                <div class="list-group-item text-center text-muted py-4">Belum ada transaksi</div>
                <?php else: ?>
                <?php foreach ($recentTx as $tx): ?>
                <div class="list-group-item px-3 py-3">
                    <div class="d-flex justify-content-between align-items-start">
                        <div>
                            <div style="font-size:.85rem; font-weight:500"><?= esc($tx['item_name']) ?></div>
                            <div class="text-muted" style="font-size:.75rem"><?= esc($tx['sk_name']) ?></div>
                        </div>
                        <div class="text-end">
                            <div class="fw-semibold text-primary rupiah" style="font-size:.85rem"><?= rupiah($tx['amount']) ?></div>
                            <div class="text-muted" style="font-size:.72rem"><?= date('d/m/Y', strtotime($tx['transaction_date'])) ?></div>
                        </div>
                    </div>
                </div>
                <?php endforeach; ?>
                <?php endif; ?>
            </div>
        </div>
    </div>
</div>

<?= $this->endSection() ?>
